// 操作輸入：按著的方向鍵與鍵盤
import { stopRide } from '../activities/ride.js'
import { hud, state } from '../core/state.js'
import { exitHome } from '../interior/doors.js'
import { modalOpen, openMap } from '../ui.js'
import { exitDrive } from '../vehicles/drive.js'
import { walkStickReset, walkUse } from '../walk/walk.js'
import { markActive, walkToggleView } from '../walk/walkCamera.js'
import { walk } from '../walk/walker.js'

export const input = { up: false, down: false, left: false, right: false, rise: false, sink: false };
export const resetInput = () => { Object.keys(input).forEach(k => { input[k] = false; }); hud.inputReset++; walkStickReset(); };   // 介面的按鈕與搖桿看到 inputReset 改變就放開
export const KEYMAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'rise', ShiftLeft: 'sink', ShiftRight: 'sink' };
export function bindKeys() {
  window.addEventListener('keydown', e => {
    markActive();
    if (modalOpen()) { if (e.key === 'Escape') hud.closeModal(); return; }
    if (e.target && e.target.matches && e.target.matches('input, textarea')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') {
      if (state.mode === 'drive') exitDrive(); else if (state.mode === 'ride') stopRide(); else if (state.mode === 'inside') exitHome();
      return;
    }
    if (e.code === 'KeyM' && state.mode !== 'inside') { openMap(); return; }
    if (e.code === 'KeyB' && state.mode === 'world') { walkToggleView(); return; }   // 看全鎮／回到我
    const walking = walk.on && (state.mode === 'world' || !!walk.room);
    if (state.mode !== 'drive' && !walking) return;
    if (e.code === 'KeyE') { if (walking) walkUse(); else exitDrive(); return; }
    const k = KEYMAP[e.code];
    if (!k) return;
    e.preventDefault();
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
    input[k] = true;
  });
  window.addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) input[k] = false; });
  window.addEventListener('blur', resetInput);
}
