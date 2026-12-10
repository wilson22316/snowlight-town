// 補間動畫：用遊戲時間推進，可以 await
import { easeInOut, linear } from './utils.js'

/* 補間動畫：用遊戲時間推進，可以 await */
export const tweens = new Set();
export function tween(dur, update, ease = easeInOut) {
  return new Promise(resolve => { tweens.add({ t: 0, dur: Math.max(dur, 0.0001), update, ease, resolve }); });
}
export const wait = sec => tween(sec, () => {}, linear);
export function stepTweens(dt) {
  for (const tw of Array.from(tweens)) {
    tw.t += dt;
    const k = Math.min(1, tw.t / tw.dur);
    tw.update(tw.ease(k), k);
    if (k >= 1) { tweens.delete(tw); tw.resolve(); }
  }
}
