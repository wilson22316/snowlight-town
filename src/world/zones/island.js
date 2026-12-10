// 企鵝燈塔島
import { bake } from '../build/bake.js'
import { door } from '../build/props.js'
import { ball, box, cone, cyl, grp, lum, mat, put, ring } from '../build/shapes.js'
import { glowSprite, sign } from '../build/textures.js'
import { makePenguin } from '../characters/animals.js'
import { addCircle, spill } from '../core/colliders.js'
import { proxyBall, proxyBox } from '../core/pickables.js'
import { scene } from '../core/stage.js'
import { THREE } from '../core/three.js'
import { worldUpdaters } from '../core/updaters.js'
import { TAU, angleDiff, clamp, lerp, pick, rand } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { pine } from '../terrain/forest.js'
import { buildLandmass } from '../terrain/ground.js'
import { ISLAND, islandR } from '../terrain/layout.js'
import { toast } from '../ui.js'

/* ===== 10 企鵝燈塔島 ===== */
export const penguins = [];
export function slidePenguins() { penguins.forEach((p, i) => { p.delay = i * 0.12; p.slide = 1.8; }); }
export function buildIsland() {
  const g = grp(scene);
  const lx = 121.5, lz = 50, ix = 113.2, iz = 61.2;
  spill(lx, lz + 1, 7, '#ffd9a0', 0.55);
  spill(ix - 2.6, iz, 4, '#ffcb80', 0.65);

  cyl(g, 2.5, 3.0, 0.9, '#7f8bb6', lx, 0.45, lz, 12);
  for (let i = 0; i < 6; i++) {
    const r0 = lerp(1.95, 1.18, i / 6), r1 = lerp(1.95, 1.18, (i + 1) / 6);
    cyl(g, r1, r0, 1.85, i % 2 ? '#fbf6f2' : '#d7404f', lx, 0.9 + 0.925 + i * 1.85, lz, 18);
  }
  const top = 0.9 + 6 * 1.85;
  cyl(g, 1.75, 1.75, 0.25, '#2b315a', lx, top + 0.12, lz, 18);
  ring(g, 1.62, 0.07, '#2b315a', lx, top + 0.95, lz).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; box(g, 0.08, 0.75, 0.08, '#2b315a', lx + Math.cos(a) * 1.62, top + 0.6, lz + Math.sin(a) * 1.62); }
  cyl(g, 0.95, 0.95, 1.45, lum('#fff0ac'), lx, top + 0.97, lz, 14);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; box(g, 0.1, 1.45, 0.1, '#2b315a', lx + Math.cos(a) * 0.97, top + 0.97, lz + Math.sin(a) * 0.97); }
  cone(g, 1.35, 1.15, '#d7404f', lx, top + 2.27, lz, 18);
  ball(g, 0.22, lum('#ffd54a'), lx, top + 2.98, lz);
  door(g, lx, lz + 2.02, '#3a4a7a');
  box(g, 0.6, 0.8, 0.2, lum('#ffd48a'), lx, 6.4, lz + 1.58);
  box(g, 0.5, 0.7, 0.2, lum('#ffd48a'), lx, 9.7, lz + 1.34);
  addCircle(lx, lz, 2.6, 15);

  const beams = grp(scene, lx, top + 1.0, lz);
  const beamGeo = new THREE.CylinderGeometry(0.2, 2.3, 27, 18, 1, true);
  beamGeo.translate(0, -13.5, 0);
  beamGeo.rotateZ(Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ffedb0', transparent: true, opacity: 0.065, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
  [0, Math.PI].forEach(a => { const m = new THREE.Mesh(beamGeo, beamMat); m.rotation.y = a; beams.add(m); });
  const halo = glowSprite(scene, '#ffe9a0', 7, lx, top + 1.0, lz, 0.65);
  let flash = 0;
  worldUpdaters.push(dt => {
    if (flash > 0) flash -= dt;
    beams.rotation.y += dt * (flash > 0 ? 3.2 : 0.65);
    halo.scale.setScalar(flash > 0 ? 11 : 7);
  });
  proxyBox('world', scene, 4.4, 15, 4.4, lx, 7.5, lz, '點亮燈塔', () => { flash = 3.5; toast('燈塔轉得飛快，正在幫聖誕老人指路。'); });

  const dome = new THREE.SphereGeometry(2.6, 22, 12, 0, TAU, 0, Math.PI / 2);
  put(g, dome, mat('#e4eeff'), ix, 0, iz).userData.smooth = true;
  [0.22, 0.5, 0.8, 1.1].forEach(el => ring(g, 2.6 * Math.cos(el), 0.035, '#a9bde6', ix, 2.6 * Math.sin(el), iz, TAU, 40).rotation.x = Math.PI / 2);
  cyl(g, 1.12, 1.12, 1.7, '#d8e6ff', ix - 2.75, 0.05, iz, 18).rotation.z = Math.PI / 2;
  cyl(g, 0.82, 0.82, 0.08, '#27335f', ix - 3.62, 0.05, iz, 18).rotation.z = Math.PI / 2;
  cyl(g, 0.5, 0.5, 0.08, lum('#ffcd77'), ix - 3.66, 0.05, iz, 14).rotation.z = Math.PI / 2;
  ring(g, 0.98, 0.14, '#f4f8ff', ix - 3.62, 0.05, iz, Math.PI, 20).rotation.y = Math.PI / 2;
  addCircle(ix, iz, 2.8, 3);
  proxyBox('world', scene, 5.6, 2.8, 5, ix - 0.4, 1.4, iz, '冰屋', () => toast('冰屋裡傳出小企鵝打呼的聲音。'));

  box(g, 0.18, 1.2, 0.18, '#7a4e30', 110, 0.6, 50.2);
  const sg = grp(g, 110, 0, 50.2, -0.35);
  sign(sg, '企鵝燈塔島', 0, 1.65, 0.14, 3.7, 0.8, { bg: '#25497a' });
  cyl(g, 0.07, 0.07, 3.2, '#e9eefc', 124.6, 1.6, 62.4, 6);
  box(g, 1.3, 0.75, 0.07, lum('#ff5468'), 125.3, 2.75, 62.4);
  for (let i = 0; i < 7; i++) box(g, 0.52, 0.14, 1.9, i % 2 ? '#8d6038' : '#9c6c40', 104.6 - i * 0.58, -0.05, 55.4);
  [101.8, 103.6].forEach(x => [54.6, 56.2].forEach(z => cyl(g, 0.12, 0.12, 3.2, '#5d3d26', x, -1.6, z, 6)));
  [[126.8, 56.4, 1.1], [123.2, 66.2, 0.85], [108, 66.2, 0.9], [117, 45.2, 0.75], [128.5, 51.5, 0.7]].forEach(([x, z, s]) => { pine(g, x, z, s); addCircle(x, z, 0.55 * s, 4 * s); });
  [[106.5, 62.5, 0.7], [127, 61, 1.1], [111.5, 46.5, 0.8], [119, 68, 0.6]].forEach(([x, z, r]) => ball(g, r, '#dbe8ff', x, 0.05, z, [1.3, 0.55, 1]));
  bake(g);
  buildLandmass(ISLAND.x, ISLAND.z, islandR, 14, 64);

  const homes = [[108.8, 54.2], [111.5, 57.4], [115.8, 55.4], [118.5, 61.6], [122.6, 57], [116.8, 50.8], [121, 64.4]];
  homes.forEach(([hx, hz], i) => {
    const pg = makePenguin();
    const s = i === 2 || i === 5 ? 0.7 : 0.95 + (i % 3) * 0.1;
    pg.root.scale.setScalar(s);
    pg.root.position.set(hx, 0, hz);
    pg.root.rotation.y = rand(-2.6, -0.4);
    scene.add(pg.root);
    const p = { pg, hx, hz, tx: hx, tz: hz, pause: rand(0.5, 3), slide: 0, delay: 0 };
    penguins.push(p);
    proxyBall('world', pg.root, 0.85, 0, 0.7, 0, '讓牠肚子滑行', () => { if (p.slide <= 0) { p.slide = 1.8; say(pg.root, pick(['啾！', '咕嘎！', '咻——']), 1.4, 1.8); } });
  });
  worldUpdaters.push((dt, t) => penguins.forEach((p, i) => {
    const { pg } = p, pos = pg.root.position;
    if (p.delay > 0) { p.delay -= dt; return; }
    if (p.slide > 0) {
      p.slide -= dt;
      const k = clamp(Math.min((1.8 - p.slide) / 0.25, p.slide / 0.4), 0, 1);
      pg.body.rotation.set(k * 1.42, 0, 0);
      pg.body.position.y = k * 0.18;
      const nx = pos.x + Math.sin(pg.root.rotation.y) * dt * 3.4 * k, nz = pos.z + Math.cos(pg.root.rotation.y) * dt * 3.4 * k;
      const d = Math.hypot(nx - ISLAND.x, nz - ISLAND.z);
      if (d < 12 && Math.hypot(nx - lx, nz - lz) > 2.9 && Math.hypot(nx - ix, nz - iz) > 3.6) { pos.x = nx; pos.z = nz; }
      pg.flippers[0].rotation.z = -0.25 - k * 1.1; pg.flippers[1].rotation.z = 0.25 + k * 1.1;
      p.tx = pos.x; p.tz = pos.z; p.pause = 1.2;
      return;
    }
    const dx = p.tx - pos.x, dz = p.tz - pos.z, d = Math.hypot(dx, dz);
    if (d < 0.15) {
      p.pause -= dt;
      pg.body.rotation.set(0, 0, Math.sin(t * 1.4 + i) * 0.04);
      pg.body.position.y = 0;
      pg.flippers[0].rotation.z = -0.25 - Math.max(0, Math.sin(t * 2.3 + i * 2)) * 0.3; pg.flippers[1].rotation.z = -pg.flippers[0].rotation.z;
      if (p.pause <= 0) {
        for (let n = 0; n < 8; n++) {
          const x = p.hx + rand(-2.6, 2.6), z = p.hz + rand(-2.6, 2.6);
          if (Math.hypot(x - ISLAND.x, z - ISLAND.z) < 11.5 && Math.hypot(x - lx, z - lz) > 3.2 && Math.hypot(x - ix, z - iz) > 4) { p.tx = x; p.tz = z; break; }
        }
        p.pause = rand(1, 4);
      }
      return;
    }
    const step = Math.min(d, dt * 0.75);
    pos.x += (dx / d) * step; pos.z += (dz / d) * step;
    pg.root.rotation.y += angleDiff(Math.atan2(dx, dz), pg.root.rotation.y) * Math.min(1, dt * 7);
    pg.body.rotation.set(0.06, 0, Math.sin(t * 9 + i) * 0.19);
    pg.body.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.05;
  }));
}

