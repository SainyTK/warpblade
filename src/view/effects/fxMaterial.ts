import type { IUniform } from "three";
import { rampVectors } from "../gpu/color";
import { placedMaterial, placedUniforms } from "../gpu/placedMaterial";

export const fxMaterial = <U extends Record<string, IUniform>>(fragment: string, uniforms: U) =>
  placedMaterial(fragment, { ...placedUniforms(), uRamp: { value: rampVectors() }, uT: { value: 0 }, ...uniforms });
