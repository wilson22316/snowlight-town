// 步行：角色狀態、外觀、雪地腳印
import { makePerson } from '../characters/person.js'
import { makeSanta } from '../characters/santaModel.js'
import { scene } from '../core/stage.js'
import { state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { worldUpdaters } from '../core/updaters.js'
import { SMALL, TOUCH, V3 } from '../core/utils.js'

/* ===== 13b 步行：可以自由走動的角色 ===== */
/* 鍵盤（WASD／方向鍵）、手機搖桿、點地面走過去。移動方向跟著鏡頭（往前＝遠離鏡頭）。
   碰撞沿用開車的 colliders，再加上停著的交通工具；山可以爬（會變慢）；走不進海裡。
   「步行」是 world 模式裡的一種操控方式（walk.on），不是另一個 state.mode：
   上車、搭設施、進屋都會暫時收起角色（walk.resume），回到戶外就接著走。
   角色一直在鎮上、隨時可以操作；戶外只有一個鏡頭，遠近靠縮放（walkCamera.js 的 afterControls）。 */
export const PADS = TOUCH || SMALL;                 // 顯示搖桿與「跑」「跳」按鈕
export const PRINTS = 48, PRINT_LIFE = 14;
export const walk = {
  on: false,            // 角色在戶外（或走進的屋裡），可以操作；上車、搭設施時暫時收起來
  free: false,          // 鏡頭沒跟著角色（平移了、點地名飛去看別的地方）；一動角色或按「回到我」就飛回來
  far: false,           // 鏡頭拉遠了
  look: false,          // free 或 far：介面出現情境卡、地名標籤、「回到我」，角色頭上有金色標記
  hinted: false,        // 已經提示過操作方式
  resume: false,        // 走路時上了車、搭了設施或進了屋，回到戶外就接著走
  shown: false,         // 角色目前在畫面上
  avatars: null,        // { traveler, santa }：兩套造型
  x: 0, z: 0, y: 0, jy: 0, vy: 0, heading: 0, speed: 0, phase: 0, land: 'main',
  dir: { x: 0, z: 1 },  // 最近一次前進的方向
  stick: { x: 0, z: 0 },
  goal: null, goalT: 0, goalD: 0, tries: 0, detour: 0, detourSide: 1, mark: null,
  appear: 0,            // 還要等幾秒才出現（例如雪橇還在降落）
  exitAt: null,         // 回到戶外時要站的位置
  near: null, scanT: 0,
  prints: null, printT: 0, printSide: 1,
  lean: 0, look: 0,
  camWant: 0, camLast: 0, camPull: 0, camSync: true,  // 鏡頭：想要的距離（滾輪縮放會改它）、上一幀實際距離、被牆擋住而縮短的量
  close: false,         // 鏡頭貼得太近（被牆或樹擋住）時，人物先藏起來
  room: null            // 走進屋裡了：interior/entrances.js 的 rooms.home 或 rooms.shop
};
export const walkP = { x: 0, z: 0 }, wGoal = V3(), gRay = new THREE.Raycaster(), gNdc = new THREE.Vector2(), gPlane = new THREE.Plane(), gHit = V3(), sV = V3(), sS = V3();

export const walkModel = () => (state.outfit === 'santa' ? walk.avatars.santa : walk.avatars.traveler);
export function applyWalker() {
  if (!walk.avatars) return;
  const vis = walk.shown && !walk.close;
  walk.avatars.traveler.root.visible = vis && state.outfit !== 'santa';
  walk.avatars.santa.root.visible = vis && state.outfit === 'santa';
}
export function placeWalker() {
  if (!walk.avatars) return;
  [walk.avatars.traveler, walk.avatars.santa].forEach(p => {
    p.root.position.set(walk.x, walk.y + walk.jy, walk.z);
    p.root.rotation.y = walk.heading;
  });
}
export function buildWalker() {
  if (walk.avatars) return;
  const make = o => {
    const p = o.santa ? makeSanta() : makePerson(o);
    p.root.visible = false;
    p.root.traverse(m => { if (m.isMesh) m.userData.baked = false; });   // 不要擋住點擊後面的東西
    scene.add(p.root);
    return p;
  };
  walk.avatars = { traveler: make({ coat: '#2f6fb0', hatColor: '#ffd257', scarf: '#d63a4c' }), santa: make({ santa: true }) };
  /* 點地面走過去時的目標記號 */
  const mark = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.6, 28), new THREE.MeshBasicMaterial({ color: '#ffe28a', transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  mark.rotation.x = -Math.PI / 2;
  mark.visible = false;
  scene.add(mark);
  walk.mark = mark;
  /* 雪地腳印：一個 InstancedMesh 輪流使用，舊的慢慢縮小消失 */
  const geo = new THREE.PlaneGeometry(0.26, 0.5);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: '#7f8fc0', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), PRINTS);
  mesh.frustumCulled = false;
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < PRINTS; i++) mesh.setMatrixAt(i, zero);
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
  walk.prints = { mesh, age: new Float32Array(PRINTS).fill(PRINT_LIFE), x: new Float32Array(PRINTS), z: new Float32Array(PRINTS), a: new Float32Array(PRINTS), i: 0, live: 0, m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: V3(), s: V3(), up: V3(0, 1, 0) };
}
export function dropPrint() {
  const P = walk.prints;
  if (!P) return;
  walk.printSide = -walk.printSide;
  const h = walk.heading, i = P.i;
  P.i = (i + 1) % PRINTS;
  P.age[i] = 0;
  P.x[i] = walk.x + Math.cos(h) * 0.16 * walk.printSide;
  P.z[i] = walk.z - Math.sin(h) * 0.16 * walk.printSide;
  P.a[i] = h;
  P.live++;
}
export function stepPrints(dt) {
  const P = walk.prints;
  if (!P || !P.live) return;
  let live = 0;
  for (let i = 0; i < PRINTS; i++) {
    if (P.age[i] > PRINT_LIFE) continue;
    P.age[i] += dt;
    const left = PRINT_LIFE - P.age[i], k = left <= 0 ? 0 : Math.min(1, left / 2);
    P.q.setFromAxisAngle(P.up, P.a[i]);
    P.p.set(P.x[i], 0.1, P.z[i]);
    P.s.set(k, 1, k);
    P.m.compose(P.p, P.q, P.s);
    P.mesh.setMatrixAt(i, P.m);
    if (k > 0) live++; else P.age[i] = PRINT_LIFE + 1;
  }
  P.live = live;
  P.mesh.instanceMatrix.needsUpdate = true;
}
worldUpdaters.push(dt => stepPrints(dt));
