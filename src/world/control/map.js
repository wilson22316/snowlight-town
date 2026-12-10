// 地圖：畫底圖與位置記號（畫在介面給的 canvas 上）
import { MAP } from '../../data/places.js'
import { mission, remainingTargets } from '../activities/mission.js'
import { colliders } from '../core/colliders.js'
import { camera, controls } from '../core/stage.js'
import { state } from '../core/state.js'
import { TAU } from '../core/utils.js'
import { FARM, ISLAND, LAKE, LOOP, MOUNTAIN, PARK, SLED, SPOKES, coastR, islandR } from '../terrain/layout.js'
import { drive } from '../vehicles/drive.js'
import { vehicles } from '../vehicles/vehicles.js'
import { walk } from '../walk/walker.js'
import { BAKERY } from '../zones/downtown/bakery.js'
import { POST } from '../zones/downtown/postOffice.js'
import { farmTrees } from '../zones/farm.js'
import { GINGER } from '../zones/gingerbread.js'
import { CABIN, lakeR } from '../zones/lake.js'
import { COASTER_PTS, FERRIS } from '../zones/park.js'
import { HOUSE_SPECS } from '../zones/residential.js'
import { LIFT_A, LIFT_B, mountainR } from '../zones/ski.js'

/* ---- 地圖 ---- */
export let mapBase = null;
export function makeMapBase() {
  const c = document.createElement('canvas');
  c.width = MAP.w * 4; c.height = MAP.h * 4;
  const ctx = c.getContext('2d');
  ctx.scale(4, 4);
  ctx.translate(-MAP.x0, -MAP.z0);
  ctx.fillStyle = '#18325f';
  ctx.fillRect(MAP.x0, MAP.z0, MAP.w, MAP.h);
  const blob = (cx, cz, radius, fill, stroke) => {
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, r = radius(a), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (i) ctx.lineTo(x, z); else ctx.moveTo(x, z); }
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.lineWidth = 1.2; ctx.strokeStyle = stroke; ctx.stroke(); }
  };
  const disc = (x, z, r, fill) => { ctx.beginPath(); ctx.arc(x, z, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); };
  const rect = (x, z, w, h, fill, rot = 0) => { ctx.save(); ctx.translate(x, z); ctx.rotate(-rot); ctx.fillStyle = fill; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); };
  const tri = (x, z, s, fill) => { ctx.beginPath(); ctx.moveTo(x, z - s); ctx.lineTo(x + s * 0.8, z + s * 0.7); ctx.lineTo(x - s * 0.8, z + s * 0.7); ctx.fillStyle = fill; ctx.fill(); };
  blob(0, 0, coastR, '#dde6fa', '#a9c1f0');
  blob(ISLAND.x, ISLAND.z, islandR, '#dde6fa', '#a9c1f0');
  blob(LAKE.x, LAKE.z, lakeR, '#8cc3e8', '#5d9fd0');
  blob(MOUNTAIN.x, MOUNTAIN.z, mountainR, '#aebbe2', '#8192c8');
  blob(MOUNTAIN.x, MOUNTAIN.z, a => mountainR(a) * 0.62, '#c8d3f0');
  blob(MOUNTAIN.x, MOUNTAIN.z, a => mountainR(a) * 0.26, '#f6f9ff');
  disc(PARK.x, PARK.z, PARK.r, '#f1cde0');
  rect((FARM.x0 + FARM.x1) / 2, (FARM.z0 + FARM.z1) / 2, FARM.x1 - FARM.x0, FARM.z1 - FARM.z0, '#c3dcc9');
  colliders.forEach(k => { if (k.type === 'c' && k.r < 0.75 && k.h < 6) disc(k.x, k.z, Math.max(0.8, k.r * 1.6), '#3d7a64'); });
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  [[LOOP, 4.4]].concat(SPOKES.map(s => [s, 3.6])).forEach(([curve, w]) => {
    ctx.beginPath();
    curve.getSpacedPoints(120).forEach((p, i) => (i ? ctx.lineTo(p.x, p.z) : ctx.moveTo(p.x, p.z)));
    ctx.lineWidth = w; ctx.strokeStyle = '#6a77a6'; ctx.stroke();
  });
  ctx.setLineDash([1.6, 2.4]);
  ctx.beginPath(); SLED.getSpacedPoints(90).forEach((p, i) => (i ? ctx.lineTo(p.x, p.z) : ctx.moveTo(p.x, p.z))); ctx.lineWidth = 0.9; ctx.strokeStyle = '#9a7a5a'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(LIFT_A.x, LIFT_A.z); ctx.lineTo(LIFT_B.x, LIFT_B.z); ctx.strokeStyle = '#39426e'; ctx.stroke();
  ctx.setLineDash([]);
  disc(0, 0, 12.6, '#b8b4d6');
  tri(0, 0, 8, '#1d6b4e'); disc(0, -8.4, 1.8, '#ffcf4d');
  [[0, -21.5, '#4d7f9f'], [-22.3, 3.2, '#a9785a'], [-17.2, 16.4, '#7a8f6a'], [22.3, 3.2, '#8c5a54'], [17.2, 16.4, '#6b6aa3']].forEach(([x, z, f]) => rect(x, z, 6.5, 6, f, Math.abs(x) > 20 ? 0 : Math.atan2(-x, -z)));
  rect(BAKERY.x, BAKERY.z, BAKERY.w, BAKERY.d, '#c98a55', BAKERY.ry);
  rect(POST.x, POST.z, POST.w, POST.d, '#b23a48', POST.ry);
  rect(GINGER.x, GINGER.z, 16, 12, '#a9612c'); rect(GINGER.x, GINGER.z, 2, 12.6, '#fbf2fa');
  HOUSE_SPECS.forEach(h => rect(h.x, h.z, 4.8, 6.2, h.home ? '#ffbf3d' : h.c));
  rect(CABIN.x, CABIN.z, 8, 6.4, '#8a5a36', CABIN.ry);
  rect(49.2, 54, 7, 4.2, '#a83a3c');
  farmTrees.forEach(t => tri(t.x, t.z, 1.8, '#2b6e52'));
  ctx.beginPath(); ctx.arc(FERRIS.x, FERRIS.z + 1, 6.5, 0, TAU); ctx.lineWidth = 1.4; ctx.strokeStyle = '#d7406a'; ctx.stroke();
  disc(51.5, 11.5, 5.2, '#d7404f'); disc(51.5, 11.5, 2.4, '#fbf6f2');
  ctx.beginPath(); COASTER_PTS.forEach((p, i) => (i ? ctx.lineTo(p[0], p[2]) : ctx.moveTo(p[0], p[2]))); ctx.closePath(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#ff6a5a'; ctx.stroke();
  rect(14, -52, 9, 7, '#7a4a30');
  disc(121.5, 50, 2.8, '#d7404f'); disc(113.2, 61.2, 2.8, '#ffffff');
  return c;
}
export function drawMarkers(ctx, W, H, big) {
  const sx = x => ((x - MAP.x0) / MAP.w) * W, sz = z => ((z - MAP.z0) / MAP.h) * H, u = W / MAP.w;
  const dot = (x, z, r, fill) => { ctx.beginPath(); ctx.arc(sx(x), sz(z), r * u, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = u * 0.7; ctx.strokeStyle = '#ffffff'; ctx.stroke(); };
  dot(vehicles.car.x, vehicles.car.z, 2.1, '#d23544');
  dot(vehicles.sled.x, vehicles.sled.z, 2.1, '#7a86ad');
  dot(vehicles.sleigh.x, vehicles.sleigh.z, 2.1, '#a8672f');
  if (mission.active) remainingTargets().forEach(t => dot(t.pos.x, t.pos.z, 3, '#ffc22e'));
  let x = controls.target.x, z = controls.target.z, h;
  if (state.mode === 'drive') { x = drive.v.x; z = drive.v.z; h = drive.v.heading; }
  else if (walk.on || walk.parked) { x = walk.x; z = walk.z; h = walk.heading; }   // 鳥瞰時也標角色的位置
  else h = Math.atan2(controls.target.x - camera.position.x, controls.target.z - camera.position.z);
  ctx.save();
  ctx.translate(sx(x), sz(z));
  ctx.rotate(Math.atan2(Math.cos(h), Math.sin(h)) + Math.PI / 2);
  ctx.beginPath(); const s = u * (big ? 4.6 : 6);
  ctx.moveTo(0, -s); ctx.lineTo(s * 0.7, s * 0.75); ctx.lineTo(0, s * 0.35); ctx.lineTo(-s * 0.7, s * 0.75); ctx.closePath();
  ctx.fillStyle = '#19a06c'; ctx.fill(); ctx.lineWidth = u * 0.9; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.restore();
}
/* 大地圖：介面的地圖視窗打開時，把它的 canvas 交進來畫（大小 MAP.w*4 × MAP.h*4） */
export function drawMap(c) {
  if (!mapBase) mapBase = makeMapBase();
  const ctx = c.getContext('2d');
  ctx.drawImage(mapBase, 0, 0);
  drawMarkers(ctx, c.width, c.height, true);
}
/* 右上角的小地圖：介面掛載時把 canvas 交進來，world 每 0.15 秒重畫一次 */
let miniCanvas = null;
export function setMiniCanvas(c) { miniCanvas = c; }
export let miniAcc = 0;
export function stepMini(dt) {
  miniAcc -= dt;
  if (miniAcc > 0) return;
  miniAcc = 0.15;
  const c = miniCanvas;
  if (!c || !c.offsetParent) return;
  if (!mapBase) mapBase = makeMapBase();
  const ctx = c.getContext('2d');
  ctx.drawImage(mapBase, 0, 0, c.width, c.height);
  drawMarkers(ctx, c.width, c.height, false);
}
