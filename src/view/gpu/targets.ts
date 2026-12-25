import { LinearFilter, NearestFilter, UnsignedByteType, WebGLRenderTarget } from "three";

export const pixelTarget = (width: number, height: number): WebGLRenderTarget =>
  new WebGLRenderTarget(width, height, {
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthBuffer: false,
    type: UnsignedByteType,
    generateMipmaps: false,
  });

export const softTarget = (width: number, height: number): WebGLRenderTarget =>
  new WebGLRenderTarget(width, height, {
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
    type: UnsignedByteType,
    generateMipmaps: false,
  });
