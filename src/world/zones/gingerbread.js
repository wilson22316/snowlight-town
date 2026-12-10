// 超巨大薑餅屋
import { bake } from '../build/bake.js'
import { candyCane, lollipop, wreath } from '../build/props.js'
import { ball, box, cyl, grp, lum, prism, ring } from '../build/shapes.js'
import { glowSprite } from '../build/textures.js'
import { makeGingerMan } from '../characters/figures.js'
import { addCircle, addRect, spill } from '../core/colliders.js'
import { proxyBall, proxyBox } from '../core/pickables.js'
import { chimneyTargets } from '../core/registry.js'
import { scene } from '../core/stage.js'
import { worldUpdaters } from '../core/updaters.js'
import { TAU, V3, pick, rand } from '../core/utils.js'
import { say } from '../effects/bubbles.js'
import { smokeAt } from '../effects/particles.js'
import { toast } from '../ui.js'

/* ---- 超巨大薑餅屋 ---- */
export const GINGER = { x: 40.5, z: -45 };
export let gingerMen = [];
export function danceGingerMen() {
  gingerMen.forEach((m, i) => { m.dance = 2.8 + i * 0.15; });
  say(gingerMen[0].root, '跳舞時間！', 2, 3.1);
}
export function buildGingerbread() {
  const g = grp(scene);
  const { x, z } = GINGER;
  const s = grp(g, x, 0, z);
  const W = 16, H = 8.8, D = 12, RH = 7.8, RW = 18.6, RD = 13.4, ice = '#fcf6fd';
  const candy = ['#ff5470', '#6fd36e', '#ffc13d', '#6fb7ff', '#c78bff'];
  box(s, W, H, D, '#ac632e', 0, H / 2, 0);
  for (let i = 1; i < 8; i++) box(s, W + 0.07, 0.07, D + 0.07, '#95522a', 0, i * 1.1, 0);
  box(s, W + 0.5, 0.45, D + 0.5, ice, 0, 0.22, 0);
  prism(s, RW, RH, RD, '#7e3e1f', 0, H, 0);
  const half = RW / 2, L = Math.hypot(half, RH);
  [-1, 1].forEach(k => {
    const zf = k * (RD / 2 + 0.02);
    for (let i = 0; i <= 18; i++) {
      const t = i / 18, px = half * (1 - t), py = H + RH * t;
      ball(s, 0.43, ice, -px, py, zf);
      if (i < 18) ball(s, 0.43, ice, px, py, zf);
      if (i % 2 === 0 && i < 16) [-1, 1].forEach(m => ball(s, 1, ice, m * (px - 0.1), py - 0.52, zf, [0.16, 0.44, 0.16]));
    }
    for (let zz = -RD / 2; zz <= RD / 2; zz += 0.62) {
      ball(s, 0.38, ice, k * (half - 0.05), H + 0.05, zz);
      if (Math.round(zz * 10) % 2 === 0) ball(s, 1, ice, k * (half - 0.05), H - 0.4, zz, [0.16, rand(0.3, 0.6), 0.16]);
    }
    const nx = (k * RH) / L, ny = half / L;
    [0.2, 0.45, 0.7].forEach((t, row) => {
      [-4.6, -1.55, 1.55, 4.6].forEach((zz, c) => {
        if (k > 0 && zz < 0 && zz > -3 && row > 0) return;
        const px = k * half * (1 - t), py = H + RH * t, col = candy[(row + c + (k > 0 ? 2 : 0)) % 5];
        ball(s, 0.55, col, px + nx * 0.18, py + ny * 0.18, zz + (row % 2) * 0.7, [1, 0.88, 1]);
        ball(s, 0.1, '#ffffff', px + nx * 0.68, py + ny * 0.68, zz + (row % 2) * 0.7);
      });
    });
    [0.33, 0.58].forEach(t0 => {
      for (let zz = -RD / 2 + 0.4; zz <= RD / 2 - 0.4; zz += 0.34) {
        const t = t0 + Math.sin(zz * 2.4) * 0.035;
        ball(s, 0.14, ice, k * half * (1 - t) + nx * 0.07, H + RH * t + ny * 0.07, zz);
      }
    });
  });
  for (let zz = -RD / 2; zz <= RD / 2; zz += 0.6) ball(s, 0.42, ice, 0, H + RH + 0.08, zz);
  cyl(s, 1.22, 1.22, 0.14, lum('#ffce6a'), 0, H + 2.85, RD / 2 + 0.03, 28).rotation.x = Math.PI / 2;
  ring(s, 1.28, 0.23, ice, 0, H + 2.85, RD / 2 + 0.1, TAU, 36);
  box(s, 0.15, 2.4, 0.08, ice, 0, H + 2.85, RD / 2 + 0.14);
  box(s, 2.4, 0.15, 0.08, ice, 0, H + 2.85, RD / 2 + 0.14);
  const win = (wx, wy) => {
    box(s, 2.75, 2.35, 0.16, ice, wx, wy, D / 2 + 0.04);
    box(s, 2.2, 1.85, 0.18, lum('#ffc95e'), wx, wy, D / 2 + 0.08);
    box(s, 0.13, 1.85, 0.08, ice, wx, wy, D / 2 + 0.2);
    box(s, 2.2, 0.13, 0.08, ice, wx, wy, D / 2 + 0.2);
    for (let i = -2; i <= 2; i++) ball(s, 0.22, ice, wx + i * 0.58, wy + 1.24, D / 2 + 0.14);
    [-1.27, 1.27].forEach((dx, i) => ball(s, 0.23, candy[i], wx + dx, wy - 1.1, D / 2 + 0.2));
  };
  win(-5.2, 2.6); win(5.2, 2.6); win(-4.6, 6.45); win(4.6, 6.45); win(0, 6.75);
  [-1, 1].forEach(k => [-3, 3].forEach(zz => {
    box(s, 0.16, 2.3, 2.5, ice, k * (W / 2 + 0.03), 3.4, zz);
    box(s, 0.18, 1.85, 2.05, lum('#ffc95e'), k * (W / 2 + 0.06), 3.4, zz);
    box(s, 0.08, 1.85, 0.13, ice, k * (W / 2 + 0.17), 3.4, zz);
  }));
  [-4, 4].forEach(wx => { box(s, 2.5, 2.2, 0.16, ice, wx, 3.4, -D / 2 - 0.03); box(s, 2.05, 1.75, 0.18, lum('#ffc95e'), wx, 3.4, -D / 2 - 0.06); });
  cyl(s, 1.46, 1.46, 0.16, ice, 0, 3.35, D / 2 + 0.04, 28).rotation.x = Math.PI / 2;
  box(s, 2.92, 3.35, 0.16, ice, 0, 1.67, D / 2 + 0.05);
  cyl(s, 1.18, 1.18, 0.2, '#6d3116', 0, 3.3, D / 2 + 0.11, 28).rotation.x = Math.PI / 2;
  box(s, 2.36, 3.3, 0.2, '#6d3116', 0, 1.65, D / 2 + 0.12);
  ball(s, 0.15, lum('#ffd257'), 0.78, 1.7, D / 2 + 0.28);
  wreath(s, 0, 3.15, D / 2 + 0.28, 1.5);
  for (let wy = 1.1; wy < 8; wy += 1.35) [-7.4, 7.4].forEach((wx, i) => ball(s, 0.34, candy[(Math.round(wy) + i) % 5], wx, wy, D / 2 + 0.06, [1, 1, 0.55]));
  for (let wx = -7.8; wx <= 7.8; wx += 0.74) {
    ball(s, 0.3, ice, wx, H - 0.08, D / 2 + 0.06);
    if (Math.abs(Math.round(wx * 3)) % 3 === 0) ball(s, 1, ice, wx, H - 0.5, D / 2 + 0.06, [0.14, 0.4, 0.14]);
  }
  candyCane(s, -2.2, D / 2 + 0.8, 4.4, 0.25, 1);
  candyCane(s, 2.2, D / 2 + 0.8, 4.4, 0.25, -1);
  [1.7, 3.15, 4.6].forEach(dz => {
    cyl(s, 0.74, 0.74, 0.12, '#fdf8f6', -0.2, 0.07, D / 2 + dz, 18);
    ring(s, 0.47, 0.1, '#d7323f', -0.2, 0.13, D / 2 + dz).rotation.x = Math.PI / 2;
    cyl(s, 0.17, 0.17, 0.15, '#d7323f', -0.2, 0.08, D / 2 + dz, 10);
  });
  [[-9.6, 7.4, 3.4, '#ff6fa5'], [9.5, 8.1, 2.8, '#6fd36e'], [-10.1, 0.2, 2.6, '#ffb347'], [10.2, -0.4, 3.2, '#b98cff']].forEach(([lx, lz, h, c]) => { lollipop(s, lx, lz, h, c); addCircle(x + lx, z + lz, 0.5, h + 2); });
  for (let lx = 4.4; lx <= 10.4; lx += 1.5) candyCane(s, lx, 12.4, 0.9, 0.1, 1);
  for (let lz = -3.2; lz <= 6; lz += 1.55) { candyCane(s, -11.6, lz - 0.6, 0.9, 0.1, 1); candyCane(s, 11.3, lz - 0.6, 0.9, 0.1, -1); }
  box(s, 1.7, 5.4, 1.7, '#7e3b3a', 4.7, 13.9, -2);
  for (let i = 0; i < 4; i++) box(s, 1.76, 0.1, 1.76, '#e9d3cd', 4.7, 12.4 + i * 1.1, -2);
  box(s, 2.1, 0.4, 2.1, ice, 4.7, 16.75, -2);
  box(s, 1.1, 0.12, 1.1, '#201318', 4.7, 16.97, -2);
  smokeAt({ x: x + 4.7, z: z - 2 }, 17.5);
  addRect(x, z, W / 2 + 0.35, D / 2 + 0.35, 0, H + RH + 1);
  [-2.2, 2.2].forEach(dx => addCircle(x + dx, z + D / 2 + 0.8, 0.35, 5.5));
  spill(x, z + 9, 10.5, '#ffcf96', 0.62);
  glowSprite(scene, '#ffc56a', 8, x, 4, z + D / 2 + 1.2, 0.22);
  gingerMen = [[-6.7, 9.2], [-4.1, 10.8], [4.0, 10.2], [6.9, 8.8]].map(([lx, lz], i) => {
    const root = makeGingerMan(i % 2 ? '#a85f29' : '#bd7236');
    root.scale.setScalar(0.92 + (i % 3) * 0.09);
    root.position.set(x + lx, 0.05, z + lz);
    scene.add(root);
    const man = { root, dance: 0 };
    proxyBall('world', root, 1.4, 0, 1.2, 0, '讓薑餅人跳舞', () => { man.dance = 2.8; say(root, pick(['別咬我！', '一起跳舞！', '我今天糖霜很漂亮吧？']), 2, 3); });
    return man;
  });
  worldUpdaters.push((dt, t) => gingerMen.forEach((m, i) => {
    if (m.dance > 0) {
      m.dance -= dt;
      m.root.rotation.y = Math.sin(m.dance * 4.4) * Math.PI;
      m.root.rotation.z = Math.sin(m.dance * 13) * 0.24;
      m.root.position.y = 0.05 + Math.abs(Math.sin(m.dance * 9.5)) * 0.8;
    } else { m.root.rotation.set(0, Math.sin(t * 0.6 + i) * 0.2, Math.sin(t * 2.1 + i * 1.9) * 0.07); m.root.position.y = 0.05; }
  }));
  proxyBox('world', scene, W + 0.8, 9.2, D + 0.8, x, 4.8, z, '敲敲薑餅屋的門', () => { toast('門縫飄出肉桂和蜂蜜的香味，薑餅人跑出來跳舞了。'); danceGingerMen(); });
  chimneyTargets.push({ id: 'ginger', name: '超巨大薑餅屋', pos: V3(x + 4.7, 17.1, z - 2), variant: { title: '薑餅屋裡', wall: '#a96431', low: '#fcf2ee', rug: '#d7507a' } });
  bake(g);
}

