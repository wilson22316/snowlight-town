// 鏡頭：鏡頭參數、飛行、限制範圍
import { camera, controls } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { REDUCED, angleDiff, clamp, easeInOut, lerp } from '../core/utils.js'

/* ---- 鏡頭 ---- */
export const viewSize = { w: 1, h: 1 };
export const portraitScale = () => (camera.aspect < 1 ? 1 + (1 - camera.aspect) * 0.55 : 1);
export function applyLens() {
  const { w, h } = viewSize, aspect = w / h;
  camera.aspect = aspect;
  camera.fov = state.mode === 'ride' ? (aspect < 1 ? 76 : 64) : aspect < 1 ? Math.min(68, 45 / Math.sqrt(aspect)) : 45;
  const lift = aspect < 0.9 ? { world: 0.09, drive: 0.07, inside: 0.14, ride: 0 }[state.mode] : state.mode === 'inside' ? 0.09 : 0;
  if (lift) camera.setViewOffset(w, h, 0, Math.round(h * lift), w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
export const spinOn = () => hud.spin;
export function setOutsideLimits(mode) {
  Object.assign(controls, { enabled: true, minDistance: 8, maxDistance: 235, minPolarAngle: 0.15, maxPolarAngle: 1.45, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity, enablePan: mode !== 'drive', autoRotate: mode === 'world' && spinOn() });
}
export function setInsideCamera() {
  const a = viewSize.w / viewSize.h, r = a < 1 ? Math.min(31, 19 + (1 - a) * 17) : 19;
  Object.assign(controls, { enabled: true, minDistance: 8, maxDistance: 34, minPolarAngle: 0.8, maxPolarAngle: 1.48, minAzimuthAngle: -0.65, maxAzimuthAngle: 0.65, enablePan: false, autoRotate: false });
  controls.target.set(0, a < 1 ? 1.9 : 2.2, -1.2);
  camera.position.setFromSphericalCoords(r, 1.2, 0.04).add(controls.target);
  controls.update();
}
export let camMove = null;
export function moveCamera(target, dist, phi, theta, dur = 1.5) {
  const fromT = controls.target.clone(), s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(fromT));
  camMove = { k: 0, dur: REDUCED ? 0.01 : dur, fromT, toT: target.clone(), from: s, r: Math.min(235, dist * portraitScale()), phi, theta: s.theta + angleDiff(theta, s.theta), arc: Math.min(36, fromT.distanceTo(target) * 0.22) };
}
export const clearCameraTween = () => { camMove = null; };
export function stepCameraMove(dt) {
  const m = camMove;
  if (!m) return;
  m.k = Math.min(1, m.k + dt / m.dur);
  const e = easeInOut(m.k);
  controls.target.lerpVectors(m.fromT, m.toT, e);
  camera.position.setFromSphericalCoords(Math.min(235, lerp(m.from.radius, m.r, e) + Math.sin(e * Math.PI) * m.arc), lerp(m.from.phi, m.phi, e), lerp(m.from.theta, m.theta, e)).add(controls.target);
  if (m.k >= 1) camMove = null;
}
export function clampTarget() {
  const t = controls.target;
  const dx = clamp(t.x, -95, 135) - t.x, dy = clamp(t.y, 0, 30) - t.y, dz = clamp(t.z, -95, 95) - t.z;
  if (!dx && !dy && !dz) return;
  t.x += dx; t.y += dy; t.z += dz;
  camera.position.x += dx; camera.position.y += dy; camera.position.z += dz;
}
