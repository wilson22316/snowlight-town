// 搭乘體驗：鏡頭坐上摩天輪、雲霄飛車、跟著滑雪者
import { AREAS } from '../control/areas.js'
import { applyLens, clearCameraTween } from '../control/camera.js'
import { setMode } from '../control/modes.js'
import { rides } from '../core/registry.js'
import { camera, controls } from '../core/stage.js'
import { hud, state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { exitDrive, restoreCamera, saveCamera, setWorldCam, worldCam } from '../vehicles/drive.js'
import { spawnOf } from '../walk/walk.js'
import { walk } from '../walk/walker.js'

/* ---- 搭乘體驗（鏡頭坐上摩天輪、雲霄飛車、跟著滑雪者） ---- */
export const ride = { r: null, yaw: 0, pitch: 0 };
export const rideEye = new THREE.Vector3(), rideFwd = new THREE.Vector3(), rideRight = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export function startRide(key) {
  if (state.busy) return;
  if (state.mode === 'drive') exitDrive();
  if (state.mode !== 'world') return;
  clearCameraTween();
  setWorldCam(saveCamera());
  controls.enabled = false;
  ride.r = rides[key]; ride.yaw = 0; ride.pitch = 0;
  ride.r.begin();
  camera.near = 0.12; camera.fov = 64; camera.updateProjectionMatrix();
  hud.rideName = ride.r.name;
  if (walk.look) {   // 拉遠看的時候點情境卡搭：下來時站在設施旁邊（滑雪場或遊樂園的落腳點），不是回到原本站的地方
    const [x, z] = spawnOf(AREAS.find(a => a.key === (key === 'ski' ? 'ski' : 'park')));
    walk.exitAt = { x, z, h: walk.heading, delay: 0 };
  }
  setMode('ride');
}
export function stopRide() {
  if (state.mode !== 'ride') return;
  ride.r = null;
  controls.enabled = true;
  camera.near = 1;
  applyLens();
  restoreCamera(worldCam);
  setMode('world');
}
export function stepRide() {
  if (!ride.r) return;
  ride.r.pose(rideEye, rideFwd);
  rideFwd.applyAxisAngle(UP, ride.yaw);
  rideRight.crossVectors(rideFwd, UP).normalize();
  rideFwd.applyAxisAngle(rideRight, ride.pitch);
  camera.position.copy(rideEye);
  camera.lookAt(rideEye.x + rideFwd.x, rideEye.y + rideFwd.y, rideEye.z + rideFwd.z);
}
