export function changeGate(): (...values: readonly unknown[]) => boolean {
  let last: string | undefined;
  return (...values) => {
    const key = values.join("|");
    if (key === last) return false;
    last = key;
    return true;
  };
}
