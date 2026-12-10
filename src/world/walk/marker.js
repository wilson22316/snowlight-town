// 拉遠看時角色頭上的金色標記（做法照 little-noel）：金色的長菱形（下面的尖端指著角色）＋光暈
// 不做深度測試：被房子擋住也畫在最上面，從高空才找得到；大小跟著鏡頭距離放大，遠近看起來差不多大
import { cameraConfig } from '../../config/camera.js'
import { glowSprite } from '../build/textures.js'
import { camera, scene } from '../core/stage.js'
import { state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { V3 } from '../core/utils.js'
import { walk } from './walker.js'

let headMark = null;
const markTop = V3();
export function buildHeadMarker() {
  const c = cameraConfig.marker, root = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(0.32, 0).scale(1, 1.7, 1);
  const gem = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c.color, depthTest: false, depthWrite: false, toneMapped: false }));
  gem.renderOrder = 10;
  /* 深色外框：放大一點只畫背面，金色畫在它上面，在聖誕樹燈光前面也分得出來 */
  const rim = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c.rim, side: THREE.BackSide, depthTest: false, depthWrite: false, toneMapped: false }));
  rim.scale.setScalar(1.22);
  rim.renderOrder = 9;
  gem.add(rim);
  const halo = glowSprite(root, c.halo, 1.6, 0, 0, 0, 0.75);
  halo.material.depthTest = false;
  halo.renderOrder = 10;
  root.add(gem);
  root.visible = false;
  scene.add(root);
  headMark = { root, gem };
}
/* 每幀：只在拉遠或鏡頭沒跟著角色（walk.look）時顯示 */
export function stepHeadMarker(dt, t) {
  if (!headMark) return;
  const on = walk.look && walk.shown && state.mode === 'world';
  headMark.root.visible = on;
  if (!on) return;
  const c = cameraConfig.marker, top = walk.y + 1.9;
  const size = Math.min(c.maxSize, Math.max(c.size, camera.position.distanceTo(markTop.set(walk.x, top, walk.z)) * c.sizePerMeter));
  headMark.root.position.set(walk.x, top + (c.lift + Math.sin(t * c.bobSpeed) * c.bob) * size, walk.z);
  headMark.root.scale.setScalar(size);
  headMark.gem.rotation.y = t * c.spin;
}
