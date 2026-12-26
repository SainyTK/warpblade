import type { StageId } from "../../types/campaign";

const PICTURES = import.meta.glob<string>("../../stages/*/preview.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export function showStagePicture(img: HTMLImageElement, id: StageId): void {
  img.src = PICTURES[`../../stages/${id}/preview.webp`] ?? "";
}
