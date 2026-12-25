import type { Mesh, Scene } from "three";

export interface MeshPool<M extends Mesh> {
  begin(): void;
  next(): M;
  end(): void;
  clear(): void;
}

export function meshPool<M extends Mesh>(scene: Scene, make: () => M): MeshPool<M> {
  const meshes: M[] = [];
  let used = 0;
  return {
    begin() {
      used = 0;
    },
    next() {
      if (used === meshes.length) {
        const mesh = make();
        mesh.frustumCulled = false;
        mesh.matrixAutoUpdate = false;
        meshes.push(mesh);
        scene.add(mesh);
      }
      const mesh = meshes[used++];
      mesh.visible = true;
      return mesh;
    },
    end() {
      for (let i = used; i < meshes.length; i++) {
        meshes[i].visible = false;
      }
    },
    clear() {
      used = 0;
      for (const mesh of meshes) {
        mesh.visible = false;
      }
    },
  };
}
