import { type IUniform, Mesh, type Scene, type ShaderMaterial } from "three";
import { PASS } from "../constants";
import { type MeshPool, meshPool } from "../gpu/meshPool";
import { unitQuad } from "../gpu/quad";

export function fxPool<M extends ShaderMaterial>(
  scene: Scene,
  material: () => M,
): MeshPool<Mesh<ReturnType<typeof unitQuad>, M>> {
  const geometry = unitQuad();
  return meshPool(scene, () => {
    const mesh = new Mesh(geometry, material());
    mesh.layers.set(PASS.effect);
    return mesh;
  });
}

export type Uniforms<M> = M extends { uniforms: infer U } ? U & Record<string, IUniform> : never;
