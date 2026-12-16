// 哈士奇雪橇
import { bake } from '../build/bake.js'
import { giftBox, rod } from '../build/props.js'
import { ball, box, cone, cyl, grp, lum } from '../build/shapes.js'
import { glowSprite } from '../build/textures.js'
import { animalModel } from '../characters/animalModels.js'
import { makeHusky } from '../characters/animals.js'
import { scene } from '../core/stage.js'
import { THREE } from '../core/three.js'
import { groundGlow, makeDrivers } from './vehicles.js'

export function buildSled() {
  const root = new THREE.Group(), body = grp(root);
  const wood = '#a8703f', dark = '#74492a';
  [-0.62, 0.62].forEach(x => {
    box(body, 0.1, 0.1, 2.9, dark, x, 0.08, -0.1);
    rod(body, x, 0.08, 1.33, x, 0.35, 1.68, 0.055, dark, 6);
    rod(body, x, 0.35, 1.68, x, 0.66, 1.62, 0.055, dark, 6);
    [-1.2, -0.35, 0.55].forEach(z => box(body, 0.09, 0.44, 0.09, wood, x, 0.33, z));
    box(body, 0.09, 0.09, 2.2, wood, x * 0.96, 0.95, -0.15);
    [-1.2, -0.35, 0.55, 0.94].forEach(z => box(body, 0.06, 0.4, 0.06, wood, x * 0.96, 0.75, z));
    rod(body, x * 0.96, 0.5, -1.25, x * 0.8, 1.62, -1.52, 0.05, wood, 6);
  });
  for (let i = 0; i < 6; i++) box(body, 1.28, 0.07, 0.3, i % 2 ? wood : '#bb8450', 0, 0.56, -1.12 + i * 0.4);
  rod(body, -0.5, 1.62, -1.52, 0.5, 1.62, -1.52, 0.065, '#c9374a', 8);
  box(body, 1.0, 0.05, 0.5, dark, 0, 0.14, -1.65);
  giftBox(body, -0.25, 0.6, 0.45, 0.48, '#d63a4c', '#ffd257', 0.4);
  giftBox(body, 0.3, 0.6, 0.15, 0.4, '#2f8a5c', '#f4ecdc', -0.3);
  ball(body, 1, '#8a5a8c', 0.02, 0.8, -0.45, [0.46, 0.28, 0.42]);
  cyl(body, 0.03, 0.03, 0.8, dark, 0.52, 1.28, 0.92, 5);
  box(body, 0.24, 0.3, 0.24, lum('#ffdc92'), 0.52, 1.78, 0.92);
  cone(body, 0.24, 0.17, '#262e55', 0.52, 2.02, 0.92, 4).rotation.y = Math.PI / 4;
  rod(body, 0, 0.56, 1.25, 0, 0.72, 6.35, 0.022, '#e9d3a0', 4);
  const spots = [[-0.66, 2.75], [0.66, 2.75], [-0.66, 4.35], [0.66, 4.35], [-0.66, 5.95], [0.66, 5.95]];
  spots.forEach(([x, z]) => rod(body, 0, 0.63, z - 0.42, x, 0.68, z + 0.12, 0.016, '#e9d3a0', 3));
  bake(body);
  const shades = ['#79829b', '#4a5068', '#b08a72', '#8f96ad', '#5d6078', '#a8adc0'];
  const dogs = spots.map(([x, z], i) => {
    const h = animalModel('husky') || makeHusky(shades[i]);
    h.root.scale.setScalar(0.88);
    h.root.position.set(x, 0, z);
    root.add(h.root);
    return h;
  });
  const drivers = makeDrivers(root, 0, 0.16, -1.68, p => { p.arms[0].rotation.x = p.arms[1].rotation.x = -1.05; }, 0.94);
  glowSprite(root, '#ffcf80', 2.2, 0.52, 1.8, 0.92, 0.6);
  const beam = groundGlow(root, 5, 7, 7.6, 0.22);
  scene.add(root);
  return { key: 'sled', name: '哈士奇雪橇', root, dogs, drivers, beam };
}
