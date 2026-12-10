// 聖誕樹農場：可挑選的樹
import { SPECIES } from '../../data/trees.js'
import { bake } from '../build/bake.js'
import { lamp, lightString, rod, wreath } from '../build/props.js'
import { ball, box, cone, cyl, grp, lum, ring, snowRoof } from '../build/shapes.js'
import { sign } from '../build/textures.js'
import { makePerson } from '../characters/person.js'
import { addCircle, addRect, spill } from '../core/colliders.js'
import { proxyBall, proxyBox } from '../core/pickables.js'
import { scene } from '../core/stage.js'
import { save, state } from '../core/state.js'
import { tween } from '../core/tween.js'
import { worldUpdaters } from '../core/updaters.js'
import { V3, easeOut, lerp, linear, pick } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { burst } from '../effects/particles.js'
import { rebuildHomeTree } from '../interior/home.js'
import { FARM } from '../terrain/layout.js'
import { openTreeCard, toast } from '../ui.js'
import { refreshCarRack } from '../vehicles/car.js'

export function treeModel(parent, key, H, snow = true) {
  const sp = SPECIES[key] || SPECIES.nordmann;
  cyl(parent, H * 0.028, H * 0.042, H * 0.2, '#5d3d28', 0, H * 0.1, 0, 8);
  sp.tiers.forEach(([r, h, b], i) => {
    cone(parent, r * H, h * H, i % 2 ? sp.c2 : sp.c, 0, (b + h / 2) * H, 0, 13).rotation.y = i * 0.55;
    if (snow) cone(parent, r * H * 0.48, h * H * 0.45, '#e9f0ff', 0, (b + h * 0.782) * H, 0, 13).rotation.y = i * 0.55;
  });
}
export const speciesTiers = (key, H) => (SPECIES[key] || SPECIES.nordmann).tiers.map(([r, h, b]) => [r * H, h * H, b * H]);

export const FARM_TREE_H = 4.4;
export const farmTrees = [];
export function onTreeChanged() { rebuildHomeTree(); refreshCarRack(); }
export function setTreePicked(tr, picked) {
  tr.picked = picked;
  tr.g.visible = !picked;
  tr.stump.visible = picked;
  tr.proxy.visible = !picked;
  tr.g.rotation.z = 0;
  tr.g.scale.setScalar(1);
}
export async function takeTreeHome(tr) {
  if (tr.picked) return;
  const prev = farmTrees.find(t => t.picked);
  tr.picked = true;
  tr.proxy.visible = false;
  await tween(0.6, (e, k) => { tr.g.rotation.z = Math.sin(k * 40) * 0.05 * (1 - k); }, linear);
  tr.stump.visible = true;
  await tween(0.85, k => { tr.g.rotation.z = k * 1.45; });
  burst(scene, V3(tr.x - 2, 0.5, tr.z), { color: '#ffffff', count: 40, speed: 3.4, size: 0.45 });
  await tween(0.45, k => tr.g.scale.setScalar(Math.max(0.001, 1 - k)), linear);
  setTreePicked(tr, true);
  if (prev) { setTreePicked(prev, false); tween(0.6, k => prev.g.scale.setScalar(Math.max(0.001, k)), easeOut); }
  state.tree = { species: tr.species, scale: tr.scale, fromFarm: true, idx: tr.idx };
  save();
  onTreeChanged();
  toast(`這棵${SPECIES[tr.species].name}送回你家了！回家就能掛吊飾。`);
}
export function applyPickedTree() {
  const tr = state.tree.fromFarm ? farmTrees[state.tree.idx] : null;
  if (tr && tr.species === state.tree.species) setTreePicked(tr, true);
}
export function buildFarm() {
  const g = grp(scene);
  const { x0, x1, z0, z1 } = FARM, wood = '#9a6a42', gate0 = 38, gate1 = 43.5;
  const fence = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2.2));
    for (let i = 0; i <= n; i++) {
      const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n);
      box(g, 0.2, 1.2, 0.2, wood, x, 0.6, z);
      ball(g, 0.15, '#eef3ff', x, 1.23, z, [1, 0.6, 1]);
    }
    [0.48, 0.92].forEach(y => rod(g, ax, y, az, bx, y, bz, 0.07, wood, 5));
    addRect((ax + bx) / 2, (az + bz) / 2, Math.abs(bx - ax) / 2 + 0.15, Math.abs(bz - az) / 2 + 0.15, 0, 1.4);
  };
  fence(x0, z0, x1, z0); fence(x1, z0, x1, z1); fence(x0, z1, x1, z1);
  fence(x0, z0, x0, gate0); fence(x0, gate1, x0, z1);
  [gate0, gate1].forEach(z => { box(g, 0.34, 4.2, 0.34, '#7a4e30', x0, 2.1, z); ball(g, 0.3, '#eef3ff', x0, 4.28, z, [1, 0.6, 1]); });
  box(g, 0.28, 0.28, gate1 - gate0 + 0.5, '#7a4e30', x0, 4.0, (gate0 + gate1) / 2);
  [-1, 1].forEach(s => { sign(g, '聖誕樹農場', x0 + s * 0.2, 3.38, (gate0 + gate1) / 2, 4.4, 0.92, { bg: '#2f6a46' }).rotation.y = s * Math.PI / 2; });
  lightString(g, [x0, 4.2, gate0], [x0, 4.2, gate1], 0.25, 12);
  lightString(g, [x0, 1.5, z0], [x0 + 13, 1.5, z0], 0.3, 14);
  lightString(g, [x0 + 13, 1.5, z0], [x1, 1.5, z0], 0.3, 14);
  box(g, 0.18, 1.1, 0.18, '#7a4e30', 33, 0.55, z1 + 0.3);
  sign(g, '自己挑聖誕樹', 33, 1.45, z1 + 0.42, 3.4, 0.7, { bg: '#fbf0d6', fg: '#2f5a3c', border: '#2f6a46' });

  const bx = 49.2, bz = 54;
  box(g, 7, 3.6, 4.2, '#a83a3c', bx, 1.8, bz);
  snowRoof(grp(g, bx, 0, bz, Math.PI / 2), 5.0, 2.1, 7.6, '#6d2c33', 3.6);
  box(g, 2.5, 2.75, 0.1, '#f1e8d6', bx - 0.8, 1.37, bz - 2.13);
  box(g, 2.2, 2.55, 0.12, '#8a2f33', bx - 0.8, 1.28, bz - 2.15);
  rod(g, bx - 1.85, 0.08, bz - 2.23, bx + 0.25, 2.5, bz - 2.23, 0.07, '#f1e8d6');
  rod(g, bx + 0.25, 0.08, bz - 2.23, bx - 1.85, 2.5, bz - 2.23, 0.07, '#f1e8d6');
  box(g, 0.95, 0.95, 0.1, lum('#ffd48a'), bx + 1.9, 2.15, bz - 2.13);
  wreath(g, bx - 0.8, 3.15, bz - 2.2, 1.1);
  addRect(bx, bz, 3.6, 2.2, 0, 6);
  spill(bx - 1, bz - 3.6, 5, '#ffcf8e', 0.5);
  [[43.9, 55.2], [43.2, 54.1], [44.0, 53.2]].forEach(([x, z], i) => { cyl(g, 0.5, 0.5, 0.75, '#e0b552', x, 0.5, z, 12).rotation.z = Math.PI / 2; ball(g, 0.42, '#eef3ff', x, 0.98 - i * 0.02, z, [0.85, 0.22, 1]); });
  addCircle(43.7, 54.2, 1.3, 1.4);
  [[31, 37.6], [31, 55.4], [53.4, 37.6]].forEach(([x, z]) => lamp(g, x, z));
  spill(42, 45, 15, '#ffddb0', 0.22);

  const keys = Object.keys(SPECIES);
  const order = [0, 2, 1, 3, 4, 5, 0, 1, 2, 4, 3, 0, 5, 1, 2];
  let idx = 0;
  [40.5, 45, 49.5].forEach(z => [34, 38.4, 42.8, 47.2, 51.6].forEach(x => {
    const species = keys[order[idx]], scale = [1, 0.86, 1.12, 0.94, 1.05][(idx * 3) % 5], H = FARM_TREE_H * scale;
    const tg = grp(scene, x, 0, z);
    treeModel(tg, species, H, true);
    box(tg, 0.34, 0.42, 0.04, lum('#ffe9b8'), 0.16, H * 0.27, H * 0.33);
    ball(tg, 0.07, '#d63a4c', 0.16, H * 0.27 + 0.22, H * 0.33 + 0.02);
    bake(tg);
    const stump = grp(scene, x, 0, z);
    cyl(stump, 0.24, 0.3, 0.42, '#7a5133', 0, 0.21, 0, 10);
    cyl(stump, 0.21, 0.21, 0.03, '#dcb47e', 0, 0.43, 0, 10);
    ring(stump, 0.11, 0.012, '#a87a4a', 0, 0.45, 0).rotation.x = Math.PI / 2;
    bake(stump);
    stump.visible = false;
    const tr = { idx, x, z, species, scale, g: tg, stump, picked: false, proxy: null };
    tr.proxy = proxyBox('world', scene, 2.3, H, 2.3, x, H / 2, z, `挑這棵：${SPECIES[species].name}`, () => openTreeCard(tr));
    farmTrees.push(tr);
    addCircle(x, z, 0.62 * scale, H);
    idx++;
  }));

  const farmer = makePerson({ coat: '#2e6b4f', pants: '#4a3a5a', hatColor: '#b5445a', scarf: '#d63a4c', hair: '#7a5133' });
  farmer.root.position.set(31.4, 0, 43.9);
  farmer.root.rotation.y = -Math.PI / 2;
  scene.add(farmer.root);
  box(farmer.arms[1], 0.05, 0.16, 0.7, '#c9d2e6', 0, -0.68, 0.32);
  proxyBall('world', farmer.root, 1.25, 0, 1.1, 0, '跟農場主人聊聊', () => say(farmer.root, pick(['慢慢挑，每一棵都很有精神！', '怕刺手就選冷杉。', '喜歡香味的話，聞聞香脂冷杉。', '挑好我幫你送到家！']), 2.6, 2.8));
  worldUpdaters.push((dt, t) => { farmer.arms[0].rotation.z = -0.14 - Math.max(0, Math.sin(t * 0.9)) * 0.1; farmer.arms[1].rotation.x = -0.25 + Math.sin(t * 1.6) * 0.1; });
  addCircle(31.4, 43.9, 0.45, 2.2);
  bake(g);
}

