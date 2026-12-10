// 地形：地面、海、道路
import { bake } from '../build/bake.js'
import { box, cone, cyl, grp, lam } from '../build/shapes.js'
import { spills } from '../core/colliders.js'
import { scene } from '../core/stage.js'
import { THREE } from '../core/three.js'
import { TAU, clamp, lerp, pick, rand } from '../core/utils.js'
import { ISLAND, LOOP, SPOKES, roadSamples } from './layout.js'

/* ---- 地形 ---- */
export function valueNoise(x, z) {
  const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return lerp(lerp(h(ix, iz), h(ix + 1, iz), u), lerp(h(ix, iz + 1), h(ix + 1, iz + 1), u), v);
}
export function groundColor(x, z, out) {
  out.set('#e6ecfb');
  const n = valueNoise(x * 0.11, z * 0.11) * 0.7 + valueNoise(x * 0.37, z * 0.37) * 0.3;
  out.lerp(new THREE.Color('#c7d4f5'), clamp((n - 0.45) * 1.5, 0, 0.75));
  for (let i = 0; i < spills.length; i++) {
    const s = spills[i], dx = x - s.x, dz = z - s.z, d2 = dx * dx + dz * dz;
    if (d2 < s.r * s.r) { const k = 1 - Math.sqrt(d2) / s.r; out.lerp(s.color, k * k * s.s); }
  }
  return out;
}
export function buildLandmass(cx, cz, radius, rings, segs) {
  const pos = [], col = [], tmp = new THREE.Color();
  const P = (i, j) => {
    const th = (j / segs) * TAU, r = radius(th) * (i / rings);
    return [cx + Math.cos(th) * r, cz + Math.sin(th) * r];
  };
  const push = (x, y, z, c) => { pos.push(x, y, z); col.push(c.r, c.g, c.b); };
  const vtx = (x, z) => push(x, 0, z, groundColor(x, z, tmp));
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      vtx(a[0], a[1]); vtx(c[0], c[1]); vtx(b[0], b[1]);
      if (i) { vtx(a[0], a[1]); vtx(d[0], d[1]); vtx(c[0], c[1]); }
    }
  }
  const top = new THREE.BufferGeometry();
  top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const nor = new Float32Array(pos.length);
  for (let i = 1; i < nor.length; i += 3) nor[i] = 1;
  top.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const mesh = new THREE.Mesh(top, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.receiveShadow = true;
  scene.add(mesh);
  pos.length = 0; col.length = 0;
  const lip = new THREE.Color('#cdd9f7'), rock = new THREE.Color('#6a79ab'), deep = new THREE.Color('#3b4879');
  const band = (y0, y1, s0, s1, c0, c1, j) => {
    const t0 = (j / segs) * TAU, t1 = ((j + 1) / segs) * TAU;
    const q = (t, s) => [cx + Math.cos(t) * radius(t) * s, cz + Math.sin(t) * radius(t) * s];
    const a = q(t0, s0), b = q(t1, s0), c = q(t1, s1), d = q(t0, s1);
    push(a[0], y0, a[1], c0); push(b[0], y0, b[1], c0); push(c[0], y1, c[1], c1);
    push(a[0], y0, a[1], c0); push(c[0], y1, c[1], c1); push(d[0], y1, d[1], c1);
  };
  for (let j = 0; j < segs; j++) {
    band(0, -0.7, 1, 1.012, lip, lip, j);
    band(-0.7, -2.2, 1.012, 0.994, rock, rock, j);
    band(-2.2, -3.8, 0.994, 0.972, rock, deep, j);
  }
  const side = new THREE.BufferGeometry();
  side.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  side.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  side.computeVertexNormals();
  scene.add(new THREE.Mesh(side, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
}
export function buildSea() {
  const sea = new THREE.Mesh(new THREE.CircleGeometry(590, 64), new THREE.MeshLambertMaterial({ color: '#1b3a68' }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -3.1;
  scene.add(sea);
  const g = grp(scene);
  let made = 0;
  while (made < 46) {
    const a = rand(0, TAU), r = rand(92, 165), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - ISLAND.x, z - ISLAND.z) < 21) continue;
    const s = rand(0.7, 3.2);
    cyl(g, s * 0.85, s, rand(0.25, 0.6), pick(['#dbe7ff', '#c4d6f8', '#eef3ff']), x, -2.95, z, 6).rotation.y = rand(0, TAU);
    made++;
  }
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + rand(-0.1, 0.1), r = rand(250, 370), x = Math.cos(a) * r, z = Math.sin(a) * r;
    const h = rand(22, 58), w = rand(24, 48);
    const turn = rand(0, TAU);   // 山體和雪帽要同一個角度，面才不會互相穿插
    cone(g, w, h, '#53649e', x, h / 2 - 5, z, 6).rotation.y = turn;
    cone(g, w * 0.44, h * 0.42, '#c9d6f6', x, h * 0.79 - 5 + 0.3, z, 6).rotation.y = turn;
  }
  bake(g, { cast: false });
}
export function ribbon(parent, curve, width, color, y, step = 0.9) {
  const len = curve.getLength(), n = Math.max(4, Math.ceil(len / step)), pos = [];
  const pts = curve.getSpacedPoints(n);
  const edge = i => {
    const a = pts[curve.closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const b = pts[curve.closed ? (i + 1) % n : Math.min(n, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z;
    const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const p = pts[i];
    return [[p.x - tz * width / 2, y, p.z + tx * width / 2], [p.x + tz * width / 2, y, p.z - tx * width / 2]];
  };
  for (let i = 0; i < n; i++) {
    const [l0, r0] = edge(i), [l1, r1] = edge(i + 1);
    pos.push(...l0, ...r1, ...r0, ...l0, ...l1, ...r1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const nor = new Float32Array(pos.length);
  for (let i = 1; i < nor.length; i += 3) nor[i] = 1;
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const m = new THREE.Mesh(geo, lam(color));
  m.receiveShadow = true;
  m.userData.keep = true;
  parent.add(m);
  return m;
}
export function buildRoads() {
  const g = grp(scene);
  const all = [[LOOP, 4.4, 0.047]].concat(SPOKES.map((c, i) => [c, i === 0 || i === 6 ? 4.4 : 3.6, 0.043 - i * 0.0007]));
  const dashes = grp(g);
  all.forEach(([curve, w, y], idx) => {
    ribbon(g, curve, w + 1, '#aebbe0', 0.022 - idx * 0.0008);
    ribbon(g, curve, w, '#505b80', y);
    const len = curve.getLength(), n = Math.floor(len / 2.6);
    for (let i = 1; i < n; i++) {
      const u = i / n, p = curve.getPointAt(u), t = curve.getTangentAt(u);
      const m = box(dashes, 0.13, 0.02, 1.0, '#e8cb86', p.x, 0.055, p.z);
      m.rotation.y = Math.atan2(t.x, t.z);
    }
    curve.getSpacedPoints(Math.ceil(len / 1.1)).forEach(p => roadSamples.push({ x: p.x, z: p.z, w }));
  });
  bake(dashes, { cast: false });
}
