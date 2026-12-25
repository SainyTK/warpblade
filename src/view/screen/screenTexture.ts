import { DataTexture, NearestFilter, RGBAFormat, UnsignedByteType } from "three";
import { VIEW } from "../constants";

export interface ScreenTexture {
  texture: DataTexture;
  upload(pixels: Uint8ClampedArray): void;
}

export function screenTexture(): ScreenTexture {
  const texture = new DataTexture(
    new Uint8Array(VIEW.width * VIEW.height * 4),
    VIEW.width,
    VIEW.height,
    RGBAFormat,
    UnsignedByteType,
  );
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;
  texture.flipY = false;
  texture.needsUpdate = true;
  let last: Uint8ClampedArray | null = null;
  return {
    texture,
    upload(pixels) {
      if (pixels !== last) {
        texture.image.data = new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.length);
        last = pixels;
      }
      texture.needsUpdate = true;
    },
  };
}
