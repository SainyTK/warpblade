const noop = (): void => {};

const element = (): unknown =>
  new Proxy(function shim() {}, {
    get: (_, key) => (key === Symbol.toPrimitive ? () => "" : key === "length" ? 0 : element()),
    set: () => true,
    apply: () => element(),
    construct: () => element() as object,
  });

/** the few browser globals the game's modules read while they load; nothing is ever drawn or played */
export function installShims(query: string): void {
  const store = new Map<string, string>([["warpblade-playtest", "1"]]);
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
  };
  for (const [key, value] of Object.entries(shims)) {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  }
}
