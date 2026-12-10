// 地名標籤：world 算出每個地名在畫面上的位置與要不要顯示，寫進 hud.labels；
// 介面負責把標籤限制在畫面內、避開鎮名、系統鍵和下方面板
import { camera, controls } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { V3 } from '../core/utils.js'
import { walk } from '../walk/walker.js'
import { AREAS } from './areas.js'
import { viewSize } from './camera.js'

const labelV = new THREE.Vector3();
const labelList = AREAS.filter(a => a.label).map(a => ({ key: a.key, name: a.name, minor: !!a.minor, pos: V3(...a.label) }));
export function stepLabels() {
  if (state.mode !== 'world' || !walk.look) return;
  const radius = camera.position.distanceTo(controls.target);
  hud.labels = labelList.map(l => {
    labelV.copy(l.pos);
    const d = camera.position.distanceTo(labelV);
    labelV.project(camera);
    let on = labelV.z < 1 && Math.abs(labelV.x) < 0.98 && Math.abs(labelV.y) < 0.96 && d > 14;
    if (l.minor) on = on && radius < 75 && d < 70;
    else if (radius < 36) on = on && d < 75;
    return { key: l.key, name: l.name, minor: l.minor, on, x: (labelV.x * 0.5 + 0.5) * viewSize.w, y: (-labelV.y * 0.5 + 0.5) * viewSize.h };
  });
}
