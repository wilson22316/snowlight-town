// 人物的衣櫥模型（character_wardrobe.glb）：玩家的角色與聖誕老人。開場先載入，之後每個角色複製骨架、共用網格
import wardrobeUrl from '../../assets/models/character_wardrobe.glb?url'
import { BASE_NODES, SLOTS, presetLook } from '../../data/wardrobe.js'
import { litMat } from '../build/bake.js'
import { GLTFLoader, THREE } from '../core/three.js'
import { makePerson } from './person.js'

/* 模型是幾個硬塊關節（沒有骨架）：Leg_L／Leg_R 的原點在髖、Torso 在腰（底下有 Arm_L／Arm_R 和 Head）、HatPivot 在頭頂。
   每個關節底下掛著所有配件，換裝只是決定顯示哪些。
   效能：同一個造型，每個關節的配件併成一個網格、顏色寫進頂點色（和小鎮共用 bake.js 的 litMat），一個角色只要 7 次繪製；
   同造型的角色（玩家走路的、三台交通工具上的）共用同一組網格，換裝、改色只重建一次。
   回傳的關節和 makePerson 一樣（root、body、legs、arms、torso），walkPose、sitPose 可以直接用；多一個 hat，walkPose 會讓帽子晃。 */
const HEIGHT = 2.35, MODEL_HEIGHT = 1.6;   // 縮放到和程式生成的聖誕老人一樣高（模型原本 1.6，含聖誕帽）
const PARTS = ['Leg_L', 'Leg_R', 'Torso', 'Arm_L', 'Arm_R', 'Head', 'HatPivot'];
const PARENT = { Leg_L: null, Leg_R: null, Torso: null, Arm_L: 'Torso', Arm_R: 'Torso', Head: 'Torso', HatPivot: 'Head' };
let joints = null;   // 關節位置 { 名稱: Vector3 }（已縮放）
let pieces = null;   // 每個配件的一塊網格 { part, node, mat, base, pos, nor, index }
let santaGeos = null, playerGeos = null;
const players = [];   // 套用玩家造型的角色（步行的、三台交通工具上的）

/** 載入模型；失敗時不擋開場，角色改用程式生成的造型 */
export function loadCharacters(look) {
  return new GLTFLoader().loadAsync(wardrobeUrl).then(gltf => {
    const root = gltf.scene, s = HEIGHT / MODEL_HEIGHT, inv = new THREE.Matrix4(), m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
    root.updateMatrixWorld(true);
    joints = {};
    PARTS.forEach(name => { joints[name] = root.getObjectByName(name).position.clone().multiplyScalar(s); });
    pieces = [];
    root.traverse(o => {
      if (!o.isMesh) return;
      let n = o;
      while (n.parent && !PARTS.includes(n.parent.name)) n = n.parent;   // 往上找到直接掛在關節底下的配件節點
      if (!n.parent) return;
      const part = n.parent, g = o.geometry, P = g.attributes.position, N = g.attributes.normal, count = P.count;
      m.copy(inv.copy(part.matrixWorld).invert()).multiply(o.matrixWorld);
      nm.getNormalMatrix(m);
      m.premultiply(new THREE.Matrix4().makeScale(s, s, s));
      const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m).toArray(pos, i * 3);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nor, i * 3);
      }
      const index = g.index ? Array.from(g.index.array) : Array.from({ length: count }, (_, i) => i);
      pieces.push({ part: part.name, node: n.name, mat: o.material.name, base: o.material.color.clone(), pos, nor, index });
    });
    santaGeos = buildGeos(presetLook('santa'));
    playerGeos = buildGeos(look);
  }).catch(e => { joints = null; console.warn('人物模型載入失敗，改用程式生成的造型', e); });
}

/* 造型 → 每個關節一個合併好的網格 */
const tmpColor = new THREE.Color();
function buildGeos(look) {
  const show = new Set(BASE_NODES);
  SLOTS.forEach(sl => {
    const n = look.slots[sl.key];
    if (!n) return;
    if (sl.paired) { show.add(n + '_L'); show.add(n + '_R'); } else show.add(n);
  });
  const geos = {};
  PARTS.forEach(part => {
    const list = pieces.filter(p => p.part === part && show.has(p.node));
    let nv = 0, ni = 0;
    list.forEach(p => { nv += p.pos.length / 3; ni += p.index.length; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let vo = 0, io = 0;
    list.forEach(p => {
      const c = look.colors[p.mat] ? tmpColor.set(look.colors[p.mat]) : p.base, n = p.pos.length / 3;   // '#rrggbb' 是 sRGB，set 會換成線性
      pos.set(p.pos, vo * 3);
      nor.set(p.nor, vo * 3);
      for (let i = 0; i < n; i++) c.toArray(col, (vo + i) * 3);
      for (let i = 0; i < p.index.length; i++) idx[io + i] = p.index[i] + vo;
      vo += n; io += p.index.length;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    geos[part] = g;
  });
  return geos;
}

function makeRig(geos, o) {
  const root = new THREE.Group(), body = new THREE.Group(), j = {};
  root.add(body);
  PARTS.forEach(name => {
    const g = new THREE.Group(), mesh = new THREE.Mesh(geos[name], litMat);
    g.name = name;
    g.position.copy(joints[name]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    (PARENT[name] ? j[PARENT[name]] : body).add(g);
    j[name] = g;
  });
  if (o.scale) root.scale.setScalar(o.scale);
  return { root, body, legs: [j.Leg_R, j.Leg_L], arms: [j.Arm_R, j.Arm_L], torso: j.Torso, hat: j.HatPivot };
}
function useGeos(rig, geos) {
  PARTS.forEach(name => { rig.root.getObjectByName(name).children[0].geometry = geos[name]; });
}

/** 聖誕老人；scale 和 makePerson 的一樣 */
export function makeSanta(o = {}) {
  return joints ? makeRig(santaGeos, o) : makePerson({ santa: true, scale: o.scale });
}
/** 玩家的角色（穿 state.look 的造型）；之後 setPlayerLook 會一起換 */
export function makePlayer(o = {}) {
  if (!joints) return makePerson({ coat: '#2f6fb0', hatColor: '#ffd257', scarf: '#d63a4c', scale: o.scale });
  const rig = makeRig(playerGeos, o);
  players.push(rig);
  return rig;
}
/** 換裝、改色：重建一組網格，所有玩家角色一起換，舊的釋放掉 */
export function setPlayerLook(look) {
  if (!joints) return;
  const old = playerGeos;
  playerGeos = buildGeos(look);
  players.forEach(rig => useGeos(rig, playerGeos));
  Object.values(old).forEach(g => g.dispose());
}
