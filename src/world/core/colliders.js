// 碰撞體、地面燈光反射、區域座標轉世界座標
import { THREE } from './three.js'

/* 碰撞體：圓形或可旋轉矩形，h 是高度（飛天雪橇飛過就不碰撞） */
export const colliders = [];
export function addCircle(x, z, r, h = 6) { colliders.push({ type: 'c', x, z, r, h }); }
export function addRect(x, z, hw, hd, rot = 0, h = 8) { colliders.push({ type: 'r', x, z, hw, hd, rot, h }); }
/* 地面上的暖色燈光反射（直接畫在地面頂點色上，不花效能） */
export const spills = [];
export function spill(x, z, r, color = '#ffc27a', s = 0.55) { spills.push({ x, z, r, color: new THREE.Color(color), s }); }

/* 群組區域座標轉世界座標 */
export function toWorld(x, z, ry, lx, lz) {
  return { x: x + Math.cos(ry) * lx + Math.sin(ry) * lz, z: z - Math.sin(ry) * lx + Math.cos(ry) * lz };
}
