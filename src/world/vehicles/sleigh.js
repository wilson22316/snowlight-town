// 飛天馴鹿雪橇
import { bake } from '../build/bake.js'
import { giftBox, rod } from '../build/props.js'
import { ball, box, cyl, grp, lum, put, ring, starGeo } from '../build/shapes.js'
import { glowSprite } from '../build/textures.js'
import { animalModel } from '../characters/animalModels.js'
import { makeReindeer } from '../characters/animals.js'
import { sitPose } from '../characters/person.js'
import { scene } from '../core/stage.js'
import { THREE } from '../core/three.js'
import { TAU } from '../core/utils.js'
import { makeDrivers } from './vehicles.js'

/* 雪橇、四隻馴鹿和駕駛的外觀（雪橇正面朝 +Z、原點在滑板底部中間）；傳送動畫也用它另外做一台 */
export function makeSleighModel() {
  const root = new THREE.Group(), body = grp(root);
  const red = '#c4303f', deep = '#8f1f30', gold = '#e8b84a';
  box(body, 1.65, 0.16, 2.9, deep, 0, 0.62, -0.1);
  [-0.84, 0.84].forEach(x => {
    box(body, 0.12, 0.62, 2.5, red, x, 0.98, -0.2);
    box(body, 0.16, 0.09, 2.55, gold, x, 1.31, -0.2);
    cyl(body, 0.6, 0.6, 0.12, red, x, 1.2, -1.3, 20).rotation.z = Math.PI / 2;
    ring(body, 0.6, 0.065, gold, x, 1.2, -1.3, TAU, 28).rotation.y = Math.PI / 2;
    cyl(body, 0.36, 0.36, 0.12, red, x, 1.08, 1.04, 18).rotation.z = Math.PI / 2;
    ring(body, 0.19, 0.04, gold, x * 1.09, 0.98, -0.25).rotation.y = Math.PI / 2;
    put(body, starGeo(0.17, 0.075, 0.05), lum('#ffd54a'), x * 1.1, 0.98, 0.45).rotation.y = Math.PI / 2;
    box(body, 0.12, 0.11, 3.2, gold, x * 0.98, 0.09, 0);
    rod(body, x * 0.98, 0.09, 1.6, x * 0.98, 0.36, 2.0, 0.07, gold, 6);
    ring(body, 0.22, 0.065, gold, x * 0.98, 0.56, 1.88, Math.PI * 1.35, 20).rotation.y = -Math.PI / 2;
    [-0.95, 0.75].forEach(z => rod(body, x * 0.98, 0.1, z, x * 0.9, 0.62, z, 0.055, gold, 6));
  });
  box(body, 1.65, 0.95, 0.14, red, 0, 1.18, -1.52);
  box(body, 1.65, 0.62, 0.14, red, 0, 0.98, 1.15);
  box(body, 1.7, 0.1, 0.18, gold, 0, 1.32, 1.15);
  box(body, 1.5, 0.18, 0.6, '#2f6a4c', 0, 0.9, -0.42);
  ball(body, 1, '#9a7448', 0, 1.35, -1.12, [0.72, 0.66, 0.46]);
  ring(body, 0.2, 0.05, gold, 0.05, 1.93, -1.12).rotation.x = Math.PI / 2;
  ball(body, 0.2, '#9a7448', 0.05, 2.05, -1.12, [1.3, 0.8, 1]);
  giftBox(body, -0.48, 1.6, -1.2, 0.34, '#2f8a5c', '#ffd257', 0.5);
  giftBox(body, 0.5, 1.62, -1.08, 0.3, '#3f6fd1', '#f4ecdc', -0.4);
  [-0.9, 0.9].forEach(x => [3.45, 5.7].forEach(z => rod(body, x * 0.55, 1.28, z === 3.45 ? 1.2 : 3.9, x, 1.62, z + 0.68, 0.018, '#6b3a2a', 3)));
  rod(body, 0, 1.0, 1.6, 0, 1.15, 5.9, 0.025, gold, 4);
  [-0.9, 0.9].forEach(x => [3.45, 5.7].forEach(z => rod(body, 0, 1.08, z - 0.35, x, 1.28, z + 0.25, 0.016, gold, 3)));
  bake(body);
  const deer = [[-0.9, 3.45], [0.9, 3.45], [-0.9, 5.7], [0.9, 5.7]].map(([x, z]) => {
    const d = animalModel('reindeer') || makeReindeer();
    d.root.scale.setScalar(0.86);
    d.root.position.set(x, 0, z);
    root.add(d.root);
    return d;
  });
  const drivers = makeDrivers(root, 0, 0.36, -0.45, sitPose, 0.92);
  glowSprite(root, '#ffd98a', 4.2, 0, 1.4, 0.2, 0.28);
  glowSprite(root, '#ffe9a0', 1.7, 0, 1.45, 6.9, 0.7);
  return { root, deer, drivers };
}
export function buildSleigh() {
  const m = makeSleighModel();
  scene.add(m.root);
  return { key: 'sleigh', name: '飛天馴鹿雪橇', ...m };
}
