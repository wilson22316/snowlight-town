// 共用小工具：數學、補間曲線、固定種子的亂數、裝置偵測
import { THREE } from './three.js'

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const linear = t => t;
export const angleDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const rng = makeRng(20261225);
export const rand = (a = 0, b = 1) => a + rng() * (b - a);
export const pick = arr => arr[Math.floor(rng() * arr.length)];
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
export const SMALL = Math.min(window.innerWidth, window.innerHeight) < 640;
export const TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);   // 主要用手指操作的裝置
