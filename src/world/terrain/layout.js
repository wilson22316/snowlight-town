// 世界版面：各區位置、海岸線、道路與雪橇路線
import { THREE } from '../core/three.js'
import { V3, lerp } from '../core/utils.js'

/* ===== 04 世界骨架：版面資料、天空、燈光、地形、海、道路、松樹 ===== */
export const ISLAND = { x: 118, z: 56 };
export const MOUNTAIN = { x: -12, z: -66, r: 22, h: 25 };
export const LAKE = { x: -24, z: 55, r: 15 };
export const FARM = { x0: 29, x1: 55, z0: 36, z1: 57 };
export const PARK = { x: 58, z: 2, r: 17.5 };

export const COAST_CTRL = [[0, 83], [45, 87], [90, 83], [135, 85], [180, 85], [225, 89], [270, 95], [315, 83], [360, 83]];
export function coastR(th) {
  const d = ((th * 180 / Math.PI) % 360 + 360) % 360;
  let r = 85;
  for (let i = 0; i < COAST_CTRL.length - 1; i++) {
    const [a, ra] = COAST_CTRL[i], [b, rb] = COAST_CTRL[i + 1];
    if (d >= a && d <= b) { r = lerp(ra, rb, (1 - Math.cos(Math.PI * (d - a) / (b - a))) / 2); break; }
  }
  return r + Math.sin(th * 7) * 1.1 + Math.sin(th * 13 + 1.3) * 0.7;
}
export const islandR = th => 14 + Math.sin(th * 5) * 0.9 + Math.sin(th * 9 + 2) * 0.5;

export const LOOP_PTS = [[34, 2], [31, 18], [20, 29], [2, 33], [-18, 31], [-30, 20], [-34, -6], [-29, -23], [-14, -33], [4, -34], [21, -28], [31, -15]];
export const SPOKE_PTS = [
  [[-34, -6], [-44, -6], [-60, -6], [-75, -6]],
  [[34, 2], [43, 2]],
  [[4, -34], [8, -41], [11, -45.5]],
  [[21, -28], [29, -33.5], [38.5, -35]],
  [[20, 29], [23, 37], [29.6, 40.8]],
  [[-30, 20], [-38, 29], [-42.5, 38]],
  [[2, 33], [0.3, 25], [0, 13]]
];
/* 哈士奇雪橇的自動巡遊路線（在鎮南邊的雪原繞一圈） */
export const SLED_PTS = [[-6, 41], [-8, 52], [-5, 63], [5, 70], [17, 67], [24, 56], [20, 44], [8, 38]];
export const curveOf = (pts, closed) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => V3(x, 0, z)), closed, 'centripetal');
export let LOOP, SPOKES, SLED;
/* 建立道路與雪橇路線的曲線（一打開時呼叫一次） */
export function buildRoutes() {
  LOOP = curveOf(LOOP_PTS, true);
  SPOKES = SPOKE_PTS.map(p => curveOf(p, false));
  SLED = curveOf(SLED_PTS, true);
  SLED.getSpacedPoints(130).forEach(p => sledSamples.push({ x: p.x, z: p.z }));
}
export const roadSamples = [], sledSamples = [];
export function distToRoad(x, z) {
  let best = 1e9;
  for (let i = 0; i < roadSamples.length; i++) {
    const p = roadSamples[i], dx = p.x - x, dz = p.z - z, d = dx * dx + dz * dz;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}
