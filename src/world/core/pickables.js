// 可點擊範圍（看不見的盒子或球）
import { GEO } from '../build/shapes.js'
import { scene } from './stage.js'
import { THREE } from './three.js'

/* 可點擊範圍（看不見的盒子或球） */
export const pickables = { world: [], inside: [], shop: [] };   // 戶外、我的家、店裡
export const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
export function proxyBox(scene, parent, w, h, d, x, y, z, tip, action, o = {}) {
  const m = new THREE.Mesh(GEO.box(), proxyMat);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  if (o.ry) m.rotation.y = o.ry;
  m.userData = { tip, action, xray: !!o.xray, keep: true, reach: o.reach || 0, quiet: !!o.quiet, use: o.use || '' };
  parent.add(m);
  pickables[scene].push(m);
  return m;
}
/* 步行時的互動鈕：o.reach 是走到多近才出現（預設 1.9）；o.use 是按鈕上的字（預設用 tip）；o.quiet 表示只能用滑鼠點、走近時不出現按鈕 */
export function proxyBall(scene, parent, r, x, y, z, tip, action, o = {}) {
  const m = new THREE.Mesh(GEO.low(), proxyMat);
  m.scale.setScalar(r);
  m.position.set(x, y, z);
  m.userData = { tip, action, xray: !!o.xray, keep: true, reach: o.reach || 0, quiet: !!o.quiet, use: o.use || '' };
  parent.add(m);
  pickables[scene].push(m);
  return m;
}
export function removePickable(scene, m) {
  const i = pickables[scene].indexOf(m);
  if (i >= 0) pickables[scene].splice(i, 1);
  if (m.parent) m.parent.remove(m);
}
export function shownInScene(o) {
  while (o) { if (!o.visible) return false; o = o.parent; }
  return true;
}
