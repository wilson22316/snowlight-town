// 聖誕老人的外部模型（santa_claus.glb）：開場先載入，之後每次 makeSanta() 複製一份
import santaUrl from '../../assets/models/santa_claus.glb?url'
import { GLTFLoader, THREE } from '../core/three.js'
import { makePerson } from './person.js'

/* 模型是幾個硬塊零件（沒有骨架）：Leg_L／Leg_R 的原點在髖、Arm_L／Arm_R 在肩、Torso 在腰（底下有手臂和 Head）、Hat 在 Head 底下。
   makeSanta 回傳的關節和 makePerson 一樣（root、body、legs、arms、torso），walkPose、sitPose 與各處的動作可以直接用；
   另外多一個 hat，walkPose 會讓身體左右搖、帽子跟著晃。 */
const HEIGHT = 2.35;   // 縮放到和程式生成的聖誕老人一樣高（含帽子）
let source = null;

/** 載入模型；失敗時不擋開場，聖誕老人改用程式生成的造型 */
export function loadSantaModel() {
  return new GLTFLoader().loadAsync(santaUrl).then(gltf => {
    const root = gltf.scene, lambert = new Map(), geos = new Set();
    const s = HEIGHT / new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3()).y;
    /* 把縮放直接套進位置與網格：零件的座標就和 makePerson 一樣是公尺，掛在 torso 上的東西（例如禮物袋）不會被放大 */
    root.traverse(o => {
      o.position.multiplyScalar(s);
      if (!o.isMesh) return;
      geos.add(o.geometry);
      /* 換成和小鎮一樣的 Lambert 材質，受光才一致（原本是 PBR，沒有環境貼圖會偏暗） */
      if (!lambert.has(o.material)) lambert.set(o.material, new THREE.MeshLambertMaterial({ color: o.material.color }));
      o.material = lambert.get(o.material);
      o.castShadow = true;
      o.receiveShadow = true;
    });
    geos.forEach(g => g.scale(s, s, s));
    source = root;
  }).catch(e => { console.warn('聖誕老人模型載入失敗，改用程式生成的造型', e); });
}

/** 一個聖誕老人：模型載入了就用模型，不然用 makePerson；scale 和 makePerson 的一樣 */
export function makeSanta(o = {}) {
  if (!source) return makePerson({ santa: true, scale: o.scale });
  const root = new THREE.Group(), body = new THREE.Group(), model = source.clone(true);
  body.add(model);
  root.add(body);
  if (o.scale) root.scale.setScalar(o.scale);
  const part = name => model.getObjectByName(name);
  return { root, body, legs: [part('Leg_R'), part('Leg_L')], arms: [part('Arm_R'), part('Arm_L')], torso: part('Torso'), hat: part('Hat') };
}
