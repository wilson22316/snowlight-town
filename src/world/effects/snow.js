// 下雪：雪花永遠包圍著鏡頭注視的位置
import { radialTex } from '../build/textures.js'
import { scene } from '../core/stage.js'
import { state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { SMALL, TAU, clamp } from '../core/utils.js'

/* 下雪：雪花永遠包圍著鏡頭注視的位置，走到哪下到哪 */
export let snowfall = null;
export function buildSnow() {
  const n = SMALL ? 2600 : 4600;
  const pos = new Float32Array(n * 3), seed = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    pos.set([(Math.random() - 0.5) * 120, Math.random() * 60, (Math.random() - 0.5) * 120], i * 3);
    seed.set([Math.random() * TAU, 0.6 + Math.random() * 0.8], i * 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: '#ffffff', size: 0.4, map: radialTex(), transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false });
  const points = new THREE.Points(geo, m);
  points.frustumCulled = false;
  scene.add(points);
  snowfall = { points, pos, seed, amount: state.snow ? 1 : 0 };
}
export function stepSnow(dt, t, focus, dist) {
  if (!snowfall) return;
  const s = snowfall;
  s.amount = clamp(s.amount + (state.snow ? dt : -dt) * 1.1, 0, 1);
  s.points.visible = s.amount > 0.01;
  if (!s.points.visible) return;
  const W = clamp(dist * 1.5, 56, 230), H = clamp(dist * 0.8, 34, 105);
  s.points.material.size = clamp(dist * 0.0075, 0.26, 0.95);
  s.points.material.opacity = 0.95 * s.amount;
  const p = s.pos, wrap = (v, c) => c + ((((v - c + W / 2) % W) + W) % W) - W / 2;
  for (let i = 0, j = 0; i < p.length; i += 3, j += 2) {
    const ph = s.seed[j], sp = s.seed[j + 1];
    p[i] = wrap(p[i] + (Math.sin(t * 0.9 + ph) * 0.55 + 0.35) * dt, focus.x);
    p[i + 2] = wrap(p[i + 2] + Math.cos(t * 0.7 + ph * 1.7) * 0.5 * dt, focus.z);
    let y = p[i + 1] - sp * 2.5 * dt;
    if (y < 0 || y > H) y = ((y % H) + H) % H;
    p[i + 1] = y;
  }
  s.points.geometry.attributes.position.needsUpdate = true;
}
