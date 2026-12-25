import {
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  DoubleSide,
  GLSL3,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  type Scene,
  ShaderMaterial,
} from "three";
import type { TrailCue, VfxRamp } from "../../types/stageView";
import { LAYER_ORDER, LIFE, ORDER, PASS, TRAIL, VIEW } from "../constants";
import { rampVectors, setRamp } from "../gpu/color";
import { HASH, RAMP } from "../gpu/glsl";
import { type MeshPool, meshPool } from "../gpu/meshPool";
import type { Projection } from "../projection";

const VERTEX = /* glsl */ `
in vec2 aStrip;
out vec2 vStrip;
void main() {
  vStrip = aStrip;
  gl_Position = projectionMatrix * vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
uniform float uSeed;
in vec2 vStrip;
${HASH}
${RAMP}
void main() {
  float f = vStrip.x;
  float v = abs(vStrip.y);
  float torn = noise21(vec2(gl_FragCoord.x * 0.35 + uSeed * 30.0, gl_FragCoord.y * 0.35));
  if (v > 1.0 || f < 0.35 * torn) {
    discard;
  }
  float heat = (1.0 - v) * (0.25 + 0.75 * f);
  int level = heat > 0.7 ? 0 : heat > 0.45 ? 1 : heat > 0.22 ? 2 : 3;
  outColor = rampBand(level, 1.0);
}
`;

interface Point {
  x: number;
  y: number;
  age: number;
}

interface Trail {
  ramp: VfxRamp;
  width: number;
  life: number;
  layer: number;
  seed: number;
  points: Point[];
}

type TrailMesh = Mesh<BufferGeometry, ShaderMaterial>;

function trailMesh(): TrailMesh {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(TRAIL.points * 2 * 3), 3));
  geometry.setAttribute("aStrip", new BufferAttribute(new Float32Array(TRAIL.points * 2 * 2), 2));
  const index: number[] = [];
  for (let i = 0; i < TRAIL.points - 1; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geometry.setIndex(index);
  const material = new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: { uRamp: { value: rampVectors() }, uSeed: { value: 0 } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: DoubleSide,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });
  const mesh = new Mesh(geometry, material);
  mesh.layers.set(PASS.effect);
  return mesh;
}

function shape(mesh: TrailMesh, trail: Trail, view: Projection): void {
  const position = mesh.geometry.getAttribute("position") as BufferAttribute;
  const strip = mesh.geometry.getAttribute("aStrip") as BufferAttribute;
  const pts = trail.points;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const q = pts[Math.min(n - 1, i + 1)];
    const o = pts[Math.max(0, i - 1)];
    const dx = view.x(q.x) - view.x(o.x);
    const dy = view.y(q.y) - view.y(o.y);
    const len = Math.hypot(dx, dy) || 1;
    const f = 1 - p.age / trail.life;
    const half = Math.max(0.5, (trail.width * VIEW.res * f ** 0.9) / 2);
    const x = view.x(p.x);
    const y = view.y(p.y);
    position.setXYZ(i * 2, x - (dy / len) * half, y + (dx / len) * half, 0);
    position.setXYZ(i * 2 + 1, x + (dy / len) * half, y - (dx / len) * half, 0);
    strip.setXY(i * 2, f, -1);
    strip.setXY(i * 2 + 1, f, 1);
  }
  position.needsUpdate = true;
  strip.needsUpdate = true;
  mesh.geometry.setDrawRange(0, (n - 1) * 6);
  setRamp(mesh.material.uniforms.uRamp.value, trail.ramp);
  mesh.material.uniforms.uSeed.value = trail.seed;
  mesh.renderOrder = trail.layer * ORDER.layerStep + ORDER.effect;
}

export interface Trails {
  add(cue: TrailCue): void;
  update(dt: number, view: Projection): number;
  clear(): void;
}

export function trails(scene: Scene): Trails {
  const live = new Map<string, Trail>();
  const pool: MeshPool<TrailMesh> = meshPool(scene, trailMesh);
  let made = 0;
  return {
    add(cue) {
      let trail = live.get(cue.id);
      if (!trail) {
        made++;
        trail = {
          ramp: cue.ramp,
          width: cue.width,
          life: cue.life ?? LIFE.trail,
          layer: 0,
          seed: (made * 0.618) % 1,
          points: [],
        };
        live.set(cue.id, trail);
      }
      trail.ramp = cue.ramp;
      trail.width = cue.width;
      trail.layer = LAYER_ORDER[cue.layer ?? "front"];
      trail.points.push({ x: cue.x, y: cue.y, age: 0 });
      if (trail.points.length > TRAIL.points) {
        trail.points.shift();
      }
    },
    update(dt, view) {
      pool.begin();
      let drawn = 0;
      for (const [id, trail] of live) {
        for (const p of trail.points) {
          p.age += dt;
        }
        trail.points = trail.points.filter((p) => p.age < trail.life);
        if (!trail.points.length) {
          live.delete(id);
          continue;
        }
        if (trail.points.length > 1) {
          shape(pool.next(), trail, view);
          drawn++;
        }
      }
      pool.end();
      return drawn;
    },
    clear() {
      live.clear();
      pool.clear();
    },
  };
}
