// 建模工具：材質快取、基本形狀、屋頂、星星
import { THREE } from '../core/three.js'
import { TAU } from '../core/utils.js'

export const matCache = new Map();
export function lam(color) {
  const key = 'l' + color;
  let m = matCache.get(key);
  if (!m) { m = new THREE.MeshLambertMaterial({ color }); matCache.set(key, m); }
  return m;
}
/* 自發光（窗戶、燈泡、火焰），不受光照影響 */
export function lum(color) {
  const key = 'b' + color;
  let m = matCache.get(key);
  if (!m) { m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); matCache.set(key, m); }
  return m;
}
export const mat = c => (c && c.isMaterial ? c : lam(c));

export const geoCache = new Map();
export function cached(key, make) {
  let g = geoCache.get(key);
  if (!g) { g = make(); geoCache.set(key, g); }
  return g;
}
export const GEO = {
  box: () => cached('box', () => new THREE.BoxGeometry(1, 1, 1)),
  sphere: () => cached('sph', () => new THREE.SphereGeometry(1, 12, 9)),
  low: () => cached('sphlow', () => new THREE.SphereGeometry(1, 7, 5)),
  cyl: (rt, rb, seg) => cached(`c${rt.toFixed(3)}_${rb.toFixed(3)}_${seg}`, () => new THREE.CylinderGeometry(rt, rb, 1, seg)),
  cone: seg => cached(`k${seg}`, () => new THREE.ConeGeometry(1, 1, seg))
};

export function put(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
export function box(p, w, h, d, c, x = 0, y = 0, z = 0) {
  const m = put(p, GEO.box(), mat(c), x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function cyl(p, rt, rb, h, c, x = 0, y = 0, z = 0, seg = 10) {
  const r = Math.max(rt, rb) || 1;
  const m = put(p, GEO.cyl(rt / r, rb / r, seg), mat(c), x, y, z);
  m.scale.set(r, h, r);
  return m;
}
export function cone(p, r, h, c, x = 0, y = 0, z = 0, seg = 8) {
  const m = put(p, GEO.cone(seg), mat(c), x, y, z);
  m.scale.set(r, h, r);
  return m;
}
export function ball(p, r, c, x = 0, y = 0, z = 0, s) {
  const m = put(p, r < 0.16 ? GEO.low() : GEO.sphere(), mat(c), x, y, z);
  if (s) m.scale.set(r * s[0], r * s[1], r * s[2]); else m.scale.setScalar(r);
  m.userData.smooth = true;
  return m;
}
export function ring(p, r, tube, c, x = 0, y = 0, z = 0, arc = TAU, seg = 24) {
  const geo = cached(`t${r}_${tube}_${arc.toFixed(2)}_${seg}`, () => new THREE.TorusGeometry(r, tube, 6, seg, arc));
  const m = put(p, geo, mat(c), x, y, z);
  m.userData.smooth = true;
  return m;
}
export function grp(p, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  if (p) p.add(g);
  return g;
}
/* 三角柱屋頂：寬 w、高 h、深 d，底面在 y=0 */
export function prismGeo(w, h, d) {
  return cached(`pr${w}_${h}_${d}`, () => {
    const a = [-w / 2, 0, d / 2], b = [w / 2, 0, d / 2], c = [0, h, d / 2];
    const e = [-w / 2, 0, -d / 2], f = [w / 2, 0, -d / 2], g = [0, h, -d / 2];
    const tris = [a, b, c, f, e, g, e, a, c, e, c, g, b, f, g, b, g, c, e, f, b, e, b, a];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
    geo.computeVertexNormals();
    return geo;
  });
}
export function prism(p, w, h, d, c, x = 0, y = 0, z = 0) { return put(p, prismGeo(w, h, d), mat(c), x, y, z); }
/* 屋頂＋兩片積雪 */
export function snowRoof(p, w, h, d, c, y, cover = 0.72) {
  prism(p, w, h, d, c, 0, y, 0);
  const half = w / 2, L = Math.hypot(half, h), phi = Math.atan2(h, half), sl = L * cover, t = 0.2;
  [-1, 1].forEach(s => {
    const cx = s * (sl / 2) * Math.cos(phi) + s * Math.sin(phi) * t * 0.45;
    const cy = y + h - (sl / 2) * Math.sin(phi) + Math.cos(phi) * t * 0.45;
    box(p, sl, t, d + 0.14, '#eef3ff', cx, cy, 0).rotation.z = -s * phi;
  });
  const ridge = cyl(p, t * 0.75, t * 0.75, d + 0.2, '#f6f9ff', 0, y + h + 0.06, 0, 8);
  ridge.rotation.x = Math.PI / 2;
}
export function starGeo(outer, inner, depth) {
  return cached(`st${outer}_${inner}_${depth}`, () => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? inner : outer;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i) s.lineTo(x, y); else s.moveTo(x, y);
    }
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
    geo.translate(0, 0, -depth / 2);
    return geo;
  });
}
