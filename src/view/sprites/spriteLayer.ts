import { Mesh, type Scene, type Texture, Vector2, Vector3, Vector4 } from "three";
import type { Color } from "../../types/color";
import type { SpriteView } from "../../types/stageView";
import { PASS } from "../constants";
import { setColor } from "../gpu/color";
import { meshPool } from "../gpu/meshPool";
import { placeBox } from "../gpu/placeBox";
import { placedMaterial, placedUniforms } from "../gpu/placedMaterial";
import { unitQuad } from "../gpu/quad";
import type { Projection } from "../projection";
import type { Sheets } from "./sheets";
import { SPRITE_FRAGMENT } from "./spriteShader";

export interface SpriteLook {
  alpha: number;
  tint: Color;
  fill: number;
}

export interface SpriteLayer {
  begin(): void;
  add(sprite: SpriteView, order: number, view: Projection, look?: SpriteLook): void;
  end(): void;
  clear(): void;
}

const makeMaterial = () =>
  placedMaterial(SPRITE_FRAGMENT, {
    ...placedUniforms(),
    uSheet: { value: null as Texture | null },
    uFrame: { value: new Vector4() },
    uAlpha: { value: 1 },
    uTint: { value: new Vector3() },
    uTintAmount: { value: 0 },
    uRim: { value: new Vector3() },
    uRimOn: { value: 0 },
    uDissolve: { value: 0 },
    uSeed: { value: 0 },
    uAdd: { value: 0 },
    uFill: { value: 1 },
    uBreath: { value: new Vector2() },
    uBreathRows: { value: new Vector2() },
  });

type SpriteMesh = Mesh<ReturnType<typeof unitQuad>, ReturnType<typeof makeMaterial>>;

const FALLBACK_FRAME = "idle1";
const WAIST_ROW = 0.56;
const NECK_ROW = 0.36;

export function spriteLayer(scene: Scene, sheets: Sheets): SpriteLayer {
  const geometry = unitQuad();
  const pool = meshPool<SpriteMesh>(scene, () => {
    const mesh: SpriteMesh = new Mesh(geometry, makeMaterial());
    mesh.layers.set(PASS.sprite);
    return mesh;
  });
  return {
    begin: pool.begin,
    end: pool.end,
    clear: pool.clear,
    add(sprite, order, view, look) {
      const sheet = sheets.get(sprite.sheet);
      const frame =
        sheet?.frames[sprite.frame] ??
        sheet?.frames[sprite.instead ?? ""] ??
        (sprite.layer === "body" ? sheet?.frames[FALLBACK_FRAME] : undefined);
      if (!sheet || !frame) {
        return;
      }
      const mesh = pool.next();
      mesh.renderOrder = order;
      const u = mesh.material.uniforms;
      u.uSheet.value = sheet.texture;
      u.uFrame.value.set(frame.x, frame.y, frame.w, frame.h);
      u.uAlpha.value = look ? look.alpha : (sprite.alpha ?? 1);
      setColor(u.uTint.value, look ? look.tint : (sprite.tint ?? 0));
      u.uTintAmount.value = look ? 1 : sprite.tint === undefined ? 0 : (sprite.tintAmount ?? 1);
      setColor(u.uRim.value, look ? look.tint : (sprite.rim ?? 0));
      u.uRimOn.value = look || sprite.rim !== undefined ? 1 : 0;
      u.uFill.value = look ? look.fill : 1;
      u.uDissolve.value = sprite.dissolve ?? 0;
      u.uSeed.value = (frame.x * 7 + frame.y * 13) % 97;
      u.uBreath.value.set(sprite.breath?.chest ?? 0, sprite.breath?.head ?? 0);
      u.uBreathRows.value.set(frame.anchorY * WAIST_ROW, frame.anchorY * NECK_ROW);
      u.uAdd.value = !look && sprite.add ? 1 : 0;
      const w = frame.w + 2;
      const h = frame.h + 2;
      placeBox(u, {
        x: Math.round(view.x(sprite.x)),
        y: Math.round(view.y(sprite.y)),
        w: w * (sprite.scaleX ?? 1),
        h: h * (sprite.scaleY ?? 1),
        pivotX: (frame.anchorX + 1) / w,
        pivotY: (frame.anchorY + 1) / h,
        angle: sprite.angle ?? 0,
        face: sprite.face < 0 ? -1 : 1,
      });
    },
  };
}
