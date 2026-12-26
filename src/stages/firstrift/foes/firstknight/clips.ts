const CLIP_OF: Readonly<Record<string, string>> = {
  two1: "second",
  two2: "second",
  two3: "second",
  three2: "third",
  three3: "third",
  throw3: "throw",
  again3: "throw",
  arrive: "warp",
  arrive3: "warp",
  home3: "warp",
};

export function clipName(name: string): string {
  const [id, part] = name.split("/");
  const clip = CLIP_OF[id] ?? id;
  return part ? `${clip}/${part}` : clip;
}
