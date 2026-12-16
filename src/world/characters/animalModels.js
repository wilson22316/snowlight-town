// 動物的外部模型（assets/models/animals/）：小橘、小灰、邊牧、薩摩耶、哈士奇、馴鹿。開場先載入，之後每隻複製關節、共用網格
import collieUrl from '../../assets/models/animals/border_collie.glb?url'
import grayCatUrl from '../../assets/models/animals/gray_cat.glb?url'
import huskyUrl from '../../assets/models/animals/husky.glb?url'
import orangeCatUrl from '../../assets/models/animals/orange_cat.glb?url'
import reindeerUrl from '../../assets/models/animals/reindeer.glb?url'
import samoyedUrl from '../../assets/models/animals/samoyed.glb?url'
import { litMat } from '../build/bake.js'
import { GLTFLoader, THREE } from '../core/three.js'

/* 每隻都是硬塊關節：Body（身體）底下有 Head、Leg_FR／FL／BR／BL（原點在肩、髖）、Tail。
   效能：一個關節的零件併成一個網格、顏色寫進頂點色（和小鎮共用 bake.js 的 litMat），一隻 7 次繪製；同一種動物共用網格。
   回傳的關節和 animals.js 程式生成的一樣（root、body、head、legs、tail），trot 和各處原本的動作直接用；
   legs 的順序也一樣：右前、左前、右後、左後（模型面向 +Z，右邊是 -X）。 */
const URLS = { orangeCat: orangeCatUrl, grayCat: grayCatUrl, collie: collieUrl, samoyed: samoyedUrl, husky: huskyUrl, reindeer: reindeerUrl };
const SCALE = 1.85;   // 模型是公尺比例，放大到和原本程式生成的動物一樣大（各處原本設的 root.scale 照用）
const PARTS = ['Body', 'Head', 'Leg_FR', 'Leg_FL', 'Leg_BR', 'Leg_BL', 'Tail'];
const kinds = {};     // 種類 → { at: { 關節: 位置 }, geos: { 關節: 網格 }, mouth }

/** 載入全部動物；哪一隻失敗就那一種改用程式生成的造型，不擋開場 */
export function loadAnimals() {
  const loader = new GLTFLoader();
  return Promise.all(Object.entries(URLS).map(([kind, url]) => loader.loadAsync(url)
    .then(gltf => { kinds[kind] = extract(gltf.scene); })
    .catch(e => console.warn(`動物模型 ${kind} 載入失敗，改用程式生成的造型`, e))));
}

/* 每個關節的零件 → 一個網格（座標換到關節自己的座標、乘上 SCALE） */
const nameOf = o => o.userData.name || o.name;   // GLTFLoader 遇到重名會改名，原名在 userData.name
function extract(scene) {
  scene.updateMatrixWorld(true);
  const joint = {}, at = {}, lists = {};
  scene.traverse(o => { if (PARTS.includes(nameOf(o))) joint[nameOf(o)] = o; });
  PARTS.forEach(name => { at[name] = joint[name].position.clone().multiplyScalar(SCALE); lists[name] = []; });
  scene.traverse(o => {
    if (!o.isMesh) return;
    let j = o;
    while (j && !PARTS.includes(nameOf(j))) j = j.parent;
    if (j) lists[nameOf(j)].push(o);
  });
  const geos = {}, m = new THREE.Matrix4(), inv = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
  PARTS.forEach(name => {
    const list = lists[name];
    let nv = 0, ni = 0;
    list.forEach(o => { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint16Array(ni);
    let vo = 0, io = 0;
    inv.copy(joint[name].matrixWorld).invert();
    list.forEach(o => {
      const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, c = o.material.color;
      m.multiplyMatrices(inv, o.matrixWorld);
      nm.getNormalMatrix(m);
      m.premultiply(new THREE.Matrix4().makeScale(SCALE, SCALE, SCALE));
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m).toArray(pos, (vo + i) * 3);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nor, (vo + i) * 3);
        c.toArray(col, (vo + i) * 3);
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx[io + i] = g.index.getX(i) + vo;
      else for (let i = 0; i < P.count; i++) idx[io + i] = i + vo;
      vo += P.count; io += g.index ? g.index.count : P.count;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    geos[name] = geo;
  });
  /* 嘴巴（頭的座標）：頭的最前面、偏下，狗叼球用 */
  const hb = geos.Head.boundingBox;
  const mouth = new THREE.Vector3(0, hb.min.y + (hb.max.y - hb.min.y) * 0.25, hb.max.z + 0.05);
  return { at, geos, mouth };
}

/** 一隻動物；那一種沒載到就回傳 null（呼叫的地方改用 animals.js 程式生成的） */
export function animalModel(kind) {
  const k = kinds[kind];
  if (!k) return null;
  const root = new THREE.Group(), body = new THREE.Group(), j = {};
  root.add(body);
  PARTS.forEach(name => {
    const g = new THREE.Group(), mesh = new THREE.Mesh(k.geos[name], litMat);
    g.position.copy(k.at[name]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.baked = true;   // 和原本程式生成的一樣會擋住點擊
    g.add(mesh);
    (name === 'Body' ? body : j.Body).add(g);
    j[name] = g;
  });
  return { root, body, head: j.Head, legs: [j.Leg_FR, j.Leg_FL, j.Leg_BR, j.Leg_BL], tail: j.Tail, mouth: k.mouth };
}
