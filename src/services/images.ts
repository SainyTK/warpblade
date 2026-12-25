/** a picture ready to draw. Unlike `Image.decode`, this also finishes in a tab that is not on screen */
export async function loadBitmap(url: string): Promise<ImageBitmap> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Picture not found: ${url}`);
  }
  return createImageBitmap(await response.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
}
