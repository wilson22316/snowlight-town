// 頭上的對話泡泡：world 算出畫面位置寫進 hud.bubbles，介面照著畫
import { shownInScene } from '../core/pickables.js'
import { activeScene, camera } from '../core/stage.js'
import { hud } from '../core/state.js'
import { THREE } from '../core/three.js'

const bubbles = [];
let bubbleId = 0;
export function say(obj, text, dur = 2.2, offsetY = 2.4) {
  let b = bubbles.find(v => v.obj === obj);
  if (!b) {
    b = { obj, id: ++bubbleId };
    bubbles.push(b);
  }
  b.text = text;
  b.t = dur;
  b.y = offsetY;
}
export function clearBubbles() { bubbles.length = 0; hud.bubbles = []; }
const bubbleV = new THREE.Vector3();
export function stepBubbles(dt, width, height) {
  if (!bubbles.length && !hud.bubbles.length) return;
  const shown = [];
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.t -= dt;
    if (b.t <= 0) { bubbles.splice(i, 1); continue; }
    let top = b.obj;
    while (top.parent) top = top.parent;
    b.obj.getWorldPosition(bubbleV);
    bubbleV.y += b.y;
    bubbleV.project(camera);
    const on = top === activeScene && shownInScene(b.obj) && bubbleV.z < 1 && Math.abs(bubbleV.x) < 1.1 && Math.abs(bubbleV.y) < 1.1;
    /* x 是泡泡中心、y 是泡泡底部的錨點（介面依泡泡寬度把它限制在畫面內） */
    shown.unshift({ id: b.id, text: b.text, on, x: (bubbleV.x * 0.5 + 0.5) * width, y: (-bubbleV.y * 0.5 + 0.5) * height });
  }
  hud.bubbles = shown;
}
