import {
  CustomBlending,
  DoubleSide,
  GLSL3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  type Scene,
  ShaderMaterial,
} from "three";
import type { SparksCue, VfxRamp, ViewLayer } from "../../types/stageView";
import { CROWD, LAYER_ORDER, LIFE, ORDER, PASS, SPARKS, VIEW } from "../constants";
import { unitQuad } from "../gpu/quad";
import type { Projection } from "../projection";

const VERTEX = /* glsl */ `
in vec2 iHead;
in vec2 iTail;
in vec3 iColor;
in float iWidth;
out vec3 vColor;
void main() {
  vColor = iColor;
  vec2 d = iHead - iTail;
  float l = max(length(d), 0.001);
  vec2 n = vec2(-d.y, d.x) / l;
  vec2 p = mix(iTail, iHead, position.x) + n * (position.y - 0.5) * iWidth;
  gl_Position = projectionMatrix * vec4(p, 0.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
layout(location = 0) out highp vec4 outColor;
in vec3 vColor;
void main() {
  outColor = vec4(vColor, 1.0);
}
`;

const DEG = Math.PI / 180;
const LAYERS: readonly ViewLayer[] = ["back", "body", "front"];
const AGE_BANDS = [0.18, 0.42, 0.72] as const;
const THIN_AFTER = 0.4;

interface LayerMesh {
  mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  head: Float32Array;
  tail: Float32Array;
  color: Float32Array;
  width: Float32Array;
}

function layerMesh(scene: Scene, layer: ViewLayer): LayerMesh {
  const quad = unitQuad();
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", quad.getAttribute("position"));
  geometry.setIndex(quad.getIndex());
  const head = new Float32Array(SPARKS.most * 2);
  const tail = new Float32Array(SPARKS.most * 2);
  const color = new Float32Array(SPARKS.most * 3);
  const width = new Float32Array(SPARKS.most);
  geometry.setAttribute("iHead", new InstancedBufferAttribute(head, 2));
  geometry.setAttribute("iTail", new InstancedBufferAttribute(tail, 2));
  geometry.setAttribute("iColor", new InstancedBufferAttribute(color, 3));
  geometry.setAttribute("iWidth", new InstancedBufferAttribute(width, 1));
  geometry.instanceCount = 0;
  const material = new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: DoubleSide,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  mesh.layers.set(PASS.effect);
  mesh.renderOrder = LAYER_ORDER[layer] * ORDER.layerStep + ORDER.effect + ORDER.layerStep / 2 - 1;
  scene.add(mesh);
  return { mesh, head, tail, color, width };
}

export interface Sparks {
  spawn(cue: SparksCue, thin: boolean): void;
  update(dt: number, view: Projection): void;
  clear(): void;
  readonly alive: number;
}

export function sparks(scene: Scene): Sparks {
  const n = SPARKS.most;
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  const vx = new Float32Array(n);
  const vy = new Float32Array(n);
  const gravity = new Float32Array(n);
  const age = new Float32Array(n);
  const life = new Float32Array(n);
  const length = new Float32Array(n);
  const layer = new Uint8Array(n);
  const ramps: VfxRamp[] = new Array(n);
  const meshes = LAYERS.map((l) => layerMesh(scene, l));
  let next = 0;
  let alive = 0;

  const write = (m: LayerMesh, k: number, i: number, view: Projection) => {
    const hx = view.x(x[i]);
    const hy = view.y(y[i]);
    const speed = Math.hypot(vx[i], vy[i]) || 1;
    const reach = Math.max(SPARKS.minLength, speed * SPARKS.lengthPerSpeed * length[i]) * VIEW.res;
    m.head[k * 2] = hx;
    m.head[k * 2 + 1] = hy;
    m.tail[k * 2] = hx - (vx[i] / speed) * reach;
    m.tail[k * 2 + 1] = hy - (vy[i] / speed) * reach;
    const f = age[i] / life[i];
    const band = f < AGE_BANDS[0] ? 0 : f < AGE_BANDS[1] ? 1 : f < AGE_BANDS[2] ? 2 : 3;
    const c = ramps[i][band];
    m.color[k * 3] = ((c >> 16) & 255) / 255;
    m.color[k * 3 + 1] = ((c >> 8) & 255) / 255;
    m.color[k * 3 + 2] = (c & 255) / 255;
    m.width[k] = f < THIN_AFTER ? 2 : 1.2;
  };

  return {
    get alive() {
      return alive;
    },
    spawn(cue, thin) {
      const face = (cue.face ?? 1) < 0 ? -1 : 1;
      const spread = cue.spread ?? SPARKS.spread;
      const lifetime = cue.life ?? LIFE.sparks;
      const count = thin ? Math.ceil(cue.count * CROWD.sparks) : cue.count;
      for (let k = 0; k < count; k++) {
        const i = next;
        next = (next + 1) % n;
        const a = ((cue.angle ?? 0) + (Math.random() - 0.5) * spread) * DEG;
        const speed = cue.speed * (0.45 + 0.55 * Math.random());
        x[i] = cue.x;
        y[i] = cue.y;
        vx[i] = Math.cos(a) * speed * face;
        vy[i] = -Math.sin(a) * speed;
        gravity[i] = cue.gravity ?? 0;
        age[i] = 0;
        life[i] = lifetime * (0.6 + 0.4 * Math.random());
        length[i] = cue.length ?? 1;
        layer[i] = LAYER_ORDER[cue.layer ?? "front"];
        ramps[i] = cue.ramp;
      }
    },
    update(dt, view) {
      const counts = [0, 0, 0];
      alive = 0;
      for (let i = 0; i < n; i++) {
        if (!ramps[i] || age[i] >= life[i]) {
          continue;
        }
        vy[i] += gravity[i] * dt;
        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;
        age[i] += dt;
        if (age[i] >= life[i]) {
          continue;
        }
        alive++;
        const l = layer[i];
        write(meshes[l], counts[l]++, i, view);
      }
      meshes.forEach((m, l) => {
        const g = m.mesh.geometry;
        g.instanceCount = counts[l];
        for (const name of ["iHead", "iTail", "iColor", "iWidth"]) {
          const attribute = g.getAttribute(name) as InstancedBufferAttribute;
          attribute.needsUpdate = true;
          attribute.clearUpdateRanges();
          attribute.addUpdateRange(0, counts[l] * attribute.itemSize);
        }
        m.mesh.visible = counts[l] > 0;
      });
    },
    clear() {
      life.fill(0);
      age.fill(0);
      alive = 0;
      for (const m of meshes) {
        m.mesh.geometry.instanceCount = 0;
        m.mesh.visible = false;
      }
    },
  };
}
