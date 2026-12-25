const noop = (): void => {};

const element = (): unknown =>
  new Proxy(function shim() {}, {
    get: (_, key) => (key === Symbol.toPrimitive ? () => "" : key === "length" ? 0 : element()),
    set: () => true,
    apply: () => element(),
    construct: () => element() as object,
  });

let rolled = 1;

function roll(): number {
  rolled = (rolled + 0x6d2b79f5) >>> 0;
  let t = Math.imul(rolled ^ (rolled >>> 15), rolled | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (t ^ (t >>> 14)) >>> 0;
}

/** every stage seed the game draws from now on follows this seed */
export function seedCrypto(seed: number): void {
  rolled = seed >>> 0;
}

function seededCrypto(): Crypto {
  const real = globalThis.crypto;
  return Object.assign(Object.create(real), {
    getRandomValues<T extends ArrayBufferView | null>(array: T): T {
      if (array instanceof Uint32Array) {
        array.forEach((_, i) => {
          array[i] = roll();
        });
      }
      return array;
    },
    randomUUID: () => real.randomUUID(),
  });
}

/** the few browser globals the game's modules read while they load; nothing is ever drawn or played */
export function installShims(query: string): void {
  const store = new Map<string, string>();
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  };
  const shims: Record<string, unknown> = {
    localStorage: storage,
    sessionStorage: storage,
    location: { search: query, hostname: "localhost", href: `http://localhost/${query}`, pathname: "/" },
    matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop }),
    document: element(),
    window: globalThis,
    addEventListener: noop,
    removeEventListener: noop,
    requestAnimationFrame: noop,
    Image: element(),
    HTMLElement: class {},
    ResizeObserver: class {
      observe = noop;
    },
    crypto: seededCrypto(),
  };
  for (const [key, value] of Object.entries(shims)) {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  }
}
