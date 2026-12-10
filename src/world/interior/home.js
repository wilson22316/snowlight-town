// 室內：聖誕樹與吊飾、蠟燭、窗景
import { ORNAMENTS } from '../../data/ornaments.js'
import { bake, litMat } from '../build/bake.js'
import { rod } from '../build/props.js'
import { GEO, ball, cyl, grp, lum, put, ring, starGeo } from '../build/shapes.js'
import { canvasTexture, glowSprite, radialTex } from '../build/textures.js'
import { makeGingerMan } from '../characters/figures.js'
import { pickables, proxyBox } from '../core/pickables.js'
import { save, state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { insideUpdaters } from '../core/updaters.js'
import { TAU, V3, clamp, lerp, rand } from '../core/utils.js'
import { burst } from '../effects/particles.js'
import { toast } from '../ui.js'
import { walk } from '../walk/walker.js'
import { tierRadius } from '../zones/downtown/plaza.js'
import { speciesTiers, treeModel } from '../zones/farm.js'
import { renderHomeHud } from './homeHud.js'
import { placeGift, santaVisit } from './santaVisit.js'

export const HOME_VARIANT = { title: '我的家', wall: '#8a3f45', low: '#efe1c8', rug: '#2f6a58' };
export const home = { scene: null, wallMat: null, lowMat: null, rugMat: null, tree: null, treeInfo: null, orn: null, lights: null, candles: [], sel: 'red', treePick: null, override: null, fire: null, fireOut: false, gifts: null };
export const TREE_POS = { x: 2.8, z: -3.5, base: 0.35 };
export const MAX_ORNAMENTS = 120;

export function ornamentMesh(type) {
  const o = ORNAMENTS.find(v => v.k === type) || ORNAMENTS[0], g = new THREE.Group();
  if (type === 'cane') {
    rod(g, 0.04, -0.2, 0, 0.04, 0.12, 0, 0.042, '#fbf6f2', 6);
    [-0.12, 0.02].forEach(y => cyl(g, 0.047, 0.047, 0.07, '#d7323f', 0.04, y, 0, 6));
    ring(g, 0.075, 0.042, '#d7323f', -0.035, 0.12, 0, Math.PI, 12);
  } else if (type === 'star') put(g, starGeo(0.23, 0.105, 0.07), lum('#ffd54a'));
  else if (type === 'ginger') { const m = makeGingerMan(); m.scale.setScalar(0.2); m.position.y = -0.24; g.add(m); }
  else if (type === 'bell') {
    cyl(g, 0.07, 0.17, 0.24, o.c, 0, 0, 0, 12); ball(g, 0.07, o.c, 0, 0.12, 0); ball(g, 0.055, '#fff2c0', 0, -0.15, 0);
    ball(g, 0.055, '#d63a4c', -0.05, 0.2, 0.02, [1.3, 0.8, 1]); ball(g, 0.055, '#d63a4c', 0.05, 0.2, 0.02, [1.3, 0.8, 1]);
  } else { ball(g, 0.16, o.c); ball(g, 0.045, lum('#ffffff'), -0.055, 0.06, 0.13); cyl(g, 0.045, 0.045, 0.07, '#e8c968', 0, 0.18, 0, 8); }
  return g;
}
export const homeTreeH = () => 5.15 * clamp(state.tree.scale || 1, 0.86, 1.12);
export function rebuildOrnaments() {
  if (!home.orn) return;
  while (home.orn.children.length) { const m = home.orn.children[0]; home.orn.remove(m); m.traverse(c => { if (c.userData.baked) c.geometry.dispose(); }); }
  const { H, tiers } = home.treeInfo, g = grp(home.orn);
  (home.override || state).ornaments.forEach(o => {
    const y = TREE_POS.base + clamp(o.hf, 0.1, 0.96) * H, r = Math.max(0.14, tierRadius(tiers, y)) + 0.11;
    const m = ornamentMesh(o.type);
    m.position.set(TREE_POS.x + Math.cos(o.a) * r, y, TREE_POS.z + Math.sin(o.a) * r);
    m.rotation.y = Math.atan2(Math.cos(o.a), Math.sin(o.a));
    g.add(m);
  });
  bake(g);
}
export function rebuildHomeTree() {
  if (!home.scene) return;
  if (home.tree) {
    if (home.treePick) { const i = pickables.inside.indexOf(home.treePick); if (i >= 0) pickables.inside.splice(i, 1); }
    home.tree.traverse(c => { if (c.userData.baked) c.geometry.dispose(); });
    home.scene.remove(home.tree);
  }
  const H = homeTreeH(), key = home.override ? home.override.species : state.tree.species;
  const tiers = speciesTiers(key, H).map(([r, h, b]) => [r, h, b + TREE_POS.base]);
  home.treeInfo = { H, tiers };
  const t = grp(home.scene);
  const body = grp(t, TREE_POS.x, TREE_POS.base, TREE_POS.z);
  treeModel(body, key, H, false);
  cyl(body, 0.52, 0.4, 0.56, '#b8303c', 0, -0.07, 0, 16);
  cyl(body, 0.545, 0.545, 0.08, '#e8b84a', 0, 0.16, 0, 16);
  bake(body);
  home.treePick = body.children.find(c => c.userData.baked && c.material === litMat);
  home.treePick.userData = { baked: true, tip: '掛上選好的吊飾', action: hit => hangOrnament(hit) };
  pickables.inside.push(home.treePick);
  const star = put(t, starGeo(0.42, 0.19, 0.14), lum('#ffd54a'), TREE_POS.x, TREE_POS.base + H + 0.26, TREE_POS.z);
  const halo = glowSprite(t, '#ffd36a', 1.9, TREE_POS.x, TREE_POS.base + H + 0.26, TREE_POS.z, 0.6);
  const pts = [];
  for (let i = 0; i < 110; i++) {
    const k = i / 109, y = TREE_POS.base + H * lerp(0.15, 0.95, k), a = k * TAU * 6.2, r = Math.max(tierRadius(tiers, y), lerp(0.3, 0.02, k) * H) + 0.07;
    pts.push(TREE_POS.x + Math.cos(a) * r, y, TREE_POS.z + Math.sin(a) * r);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pts.length), 3));
  const lights = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.36, map: radialTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  t.add(lights);
  home.tree = t;
  home.lights = { points: lights, star, halo };
  home.orn = grp(t);
  rebuildOrnaments();
}
export function addOrnament(type, hf, a) {
  if (state.ornaments.length >= MAX_ORNAMENTS) { toast('這棵樹已經掛得滿滿的了！'); return false; }
  state.ornaments.push({ type, hf: Math.round(hf * 1000) / 1000, a: Math.round(a * 1000) / 1000 });
  return true;
}
export function hangOrnament(hit) {
  if (santaVisit.active) { placeGift(); return; }
  if (!hit) return;
  const { H } = home.treeInfo;
  let p = hit.point, hf, a;
  if (p) {
    hf = (p.y - TREE_POS.base) / H;
    if (hf < 0.14) { toast('樹幹掛不住，往上面的樹枝點吧。'); return; }
    a = Math.atan2(p.z - TREE_POS.z, p.x - TREE_POS.x);
  } else {   // 走到樹旁按互動鈕：掛在面向角色的那一側，高度隨機
    hf = rand(0.2, 0.85);
    a = Math.atan2(walk.z - TREE_POS.z, walk.x - TREE_POS.x) + rand(-0.6, 0.6);
    p = V3(TREE_POS.x + Math.cos(a), TREE_POS.base + hf * H, TREE_POS.z + Math.sin(a));
  }
  if (!addOrnament(home.sel, hf, a)) return;
  rebuildOrnaments(); save(); renderHomeHud();
  burst(home.scene, p, { color: '#fff1b8', count: 12, speed: 1.2, size: 0.22, life: 0.8, gravity: 0.6 });
}
export function hangRandom(n) {
  let done = 0;
  for (let i = 0; i < n; i++) {
    const hf = 0.18 + Math.random() * 0.68, a = Math.PI / 2 + (Math.random() - 0.5) * 2.7;
    if (!addOrnament(ORNAMENTS[Math.floor(Math.random() * ORNAMENTS.length)].k, hf, a)) break;
    done++;
  }
  if (done) { rebuildOrnaments(); save(); renderHomeHud(); burst(home.scene, V3(TREE_POS.x, 3, TREE_POS.z + 1.2), { color: '#fff1b8', count: 30, speed: 2.4, size: 0.26, life: 1 }); }
}
export function clearOrnaments() { state.ornaments = []; rebuildOrnaments(); save(); renderHomeHud(); }
export function toggleTreeLights() { state.treeLights = !state.treeLights; save(); renderHomeHud(); }

export function setCandle(i, on) {
  state.candles[i] = on;
  const c = home.candles[i];
  c.flame.visible = c.glow.visible = on;
  if (on) burst(home.scene, c.at, { color: '#ffd27a', count: 8, speed: 0.7, size: 0.2, life: 0.6, gravity: -0.4 });
}
export function toggleAllCandles() {
  const on = !state.candles.every(Boolean);
  state.candles.forEach((v, i) => { if (v !== on) setTimeout(() => { setCandle(i, on); renderHomeHud(); }, i * 130); });
  toast(on ? '六支蠟燭一支支亮起來了。' : '呼——蠟燭吹熄了。');
}
export function candle(root, x, y, z, color) {
  const i = home.candles.length;
  cyl(root, 0.13, 0.17, 0.07, '#d9a83a', x, y + 0.035, z, 12);
  cyl(root, 0.075, 0.075, 0.55, color, x, y + 0.33, z, 10);
  cyl(root, 0.008, 0.008, 0.07, '#2a1c14', x, y + 0.63, z, 4);
  const flame = put(home.scene, GEO.sphere(), lum('#ffc64a'), x, y + 0.76, z);
  flame.scale.set(0.052, 0.12, 0.052);
  flame.castShadow = false;
  const glow = glowSprite(home.scene, '#ffb347', 1.05, x, y + 0.76, z, 0.7);
  const c = { flame, glow, at: V3(x, y + 0.75, z) };
  home.candles.push(c);
  flame.visible = glow.visible = state.candles[i];
  proxyBox('inside', home.scene, 0.36, 1.0, 0.36, x, y + 0.45, z, '點蠟燭／吹熄', () => { setCandle(i, !state.candles[i]); renderHomeHud(); });
}

export function windowView() {
  const flakes = Array.from({ length: 70 }, () => [Math.random() * 256, Math.random() * 220, 1 + Math.random() * 2.2, 14 + Math.random() * 28]);
  let clock = 0;
  const tex = canvasTexture(256, 220, ctx => {
    const sky2 = ctx.createLinearGradient(0, 0, 0, 220);
    sky2.addColorStop(0, '#0d1745'); sky2.addColorStop(1, '#5a68ad');
    ctx.fillStyle = sky2; ctx.fillRect(0, 0, 256, 220);
    ctx.fillStyle = '#fff4d0'; ctx.beginPath(); ctx.arc(196, 46, 20, 0, TAU); ctx.fill();
    ctx.fillStyle = '#aab8e8'; ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(70, 105, 150, 148); ctx.quadraticCurveTo(205, 175, 256, 135); ctx.lineTo(256, 220); ctx.lineTo(0, 220); ctx.fill();
    ctx.fillStyle = '#7b4a52'; ctx.fillRect(44, 140, 54, 34);
    ctx.fillStyle = '#eef3ff'; ctx.beginPath(); ctx.moveTo(36, 142); ctx.lineTo(71, 114); ctx.lineTo(106, 142); ctx.fill();
    ctx.fillStyle = '#ffd070'; ctx.fillRect(53, 151, 12, 12); ctx.fillRect(78, 151, 12, 12);
    [[140, 190, 1], [172, 178, 0.75], [224, 196, 1.15], [16, 196, 0.9]].forEach(([x, y, s]) => { ctx.fillStyle = '#1d4a48'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - (26 - i * 6) * s, y - i * 19 * s); ctx.lineTo(x, y - (32 + i * 19) * s); ctx.lineTo(x + (26 - i * 6) * s, y - i * 19 * s); ctx.fill(); } });
    ctx.fillStyle = '#e4ecff'; ctx.fillRect(0, 194, 256, 26);
    if (state.snow) { ctx.fillStyle = '#ffffff'; flakes.forEach(([x, y, r, v]) => { ctx.beginPath(); ctx.arc((x + Math.sin(clock + y * 0.05) * 7 + 256) % 256, (y + clock * v) % 220, r, 0, TAU); ctx.fill(); }); }
  });
  let acc = 0;
  insideUpdaters.push((dt, t) => { acc += dt; if (acc > 0.06) { acc = 0; clock = t; tex.userData.redraw(); } });
  return tex;
}
