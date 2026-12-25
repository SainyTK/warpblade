import { type DataTexture, type OrthographicCamera, type Texture, Vector3, Vector4, type WebGLRenderer } from "three";
import { BLOOM, IMPACT, RINGS } from "../constants";
import { setColor } from "../gpu/color";
import { fullScreen } from "./fullScreen";
import { POST_FRAGMENT } from "./postShader";
import type { ScreenState } from "./screenState";

export interface PostPass {
  render(renderer: WebGLRenderer, camera: OrthographicCamera, screen: ScreenState): void;
}

export function postPass(scene: Texture, overlay: DataTexture, bloom: Texture): PostPass {
  const pass = fullScreen(POST_FRAGMENT, {
    uScene: { value: scene },
    uOverlay: { value: overlay },
    uBloom: { value: bloom },
    uPunch: { value: new Vector3() },
    uRings: { value: Array.from({ length: RINGS.most }, () => new Vector4()) },
    uRingWidth: { value: new Array<number>(RINGS.most).fill(1) },
    uRingCount: { value: 0 },
    uImpact: { value: 0 },
    uImpactLight: { value: new Vector3() },
    uInk: { value: setColor(new Vector3(), IMPACT.ink) },
    uSpeed: { value: new Vector4() },
    uSpeedColor: { value: new Vector3() },
    uBloomStrength: { value: BLOOM.strength as number },
  });
  const u = pass.uniforms;
  return {
    render(renderer, camera, screen) {
      u.uPunch.value.set(screen.punch.x, screen.punch.y, screen.punch.zoom);
      screen.rings.forEach((ring, i) => {
        u.uRings.value[i].set(ring.x, ring.y, ring.radius, ring.amp);
        u.uRingWidth.value[i] = ring.width;
      });
      u.uRingCount.value = screen.rings.length;
      u.uImpact.value = screen.impact.mode;
      setColor(u.uImpactLight.value, screen.impact.color ?? IMPACT.light);
      u.uSpeed.value.set(screen.speed.x, screen.speed.y, screen.speed.amount, screen.speed.tick);
      setColor(u.uSpeedColor.value, screen.speed.color);
      u.uBloomStrength.value = screen.glow ? BLOOM.strength : 0;
      pass.render(renderer, camera, null);
    },
  };
}
