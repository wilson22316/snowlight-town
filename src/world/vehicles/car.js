// 復古小紅車
import { bake } from '../build/bake.js'
import { giftBox, wreath } from '../build/props.js'
import { ball, box, cyl, grp, lum, ring } from '../build/shapes.js'
import { glowSprite } from '../build/textures.js'
import { sitPose } from '../characters/person.js'
import { scene } from '../core/stage.js'
import { state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { treeModel } from '../zones/farm.js'
import { groundGlow, makeDrivers, vehicles } from './vehicles.js'

export function buildCar() {
  const root = new THREE.Group(), body = grp(root);
  const red = '#c92f3d', dark = '#8e1f2d', cream = '#f6ead0', chrome = '#dde3f2';
  box(body, 1.86, 0.6, 3.5, red, 0, 0.86, 0);
  box(body, 1.9, 0.07, 3.52, chrome, 0, 1.05, 0);
  ball(body, 1, red, 0, 1.1, 1.22, [0.8, 0.4, 0.95]);
  ball(body, 1, red, 0, 1.1, -1.28, [0.86, 0.46, 0.78]);
  box(body, 0.06, 0.05, 1.5, chrome, 0, 1.5, 1.24);
  box(body, 1.8, 0.2, 1.75, red, 0, 1.22, -0.2);
  [[-0.82, 0.68], [0.82, 0.68], [-0.82, -0.22], [0.82, -0.22], [-0.82, -1.05], [0.82, -1.05]].forEach(([x, z]) => box(body, 0.09, 0.82, 0.09, red, x, 1.7, z));
  box(body, 1.8, 0.14, 1.9, cream, 0, 2.13, -0.19);
  ball(body, 1, cream, 0, 2.17, -0.19, [0.9, 0.2, 0.95]);
  [-1, 1].forEach(s => {
    [1.2, -1.2].forEach(z => {
      ring(body, 0.59, 0.15, dark, s * 0.99, 0.5, z, Math.PI, 20).rotation.y = Math.PI / 2;
      box(body, 0.34, 0.1, 0.85, dark, s * 0.99, 1.12, z);
    });
    box(body, 0.36, 0.12, 1.25, dark, s * 1.0, 0.56, 0);
    ball(body, 0.07, chrome, s * 0.95, 1.18, 0.45);
    box(body, 0.04, 0.04, 0.22, chrome, s * 0.94, 1.18, -0.4);
    ball(body, 0.2, chrome, s * 0.6, 1.05, 1.94);
    ball(body, 0.15, lum('#fff4c2'), s * 0.6, 1.05, 2.07);
    ball(body, 0.1, lum('#ff4a4a'), s * 0.7, 1.02, -1.98);
  });
  box(body, 0.62, 0.45, 0.1, chrome, 0, 0.93, 2.1);
  for (let i = -3; i <= 3; i++) box(body, 0.035, 0.38, 0.03, '#59627e', i * 0.085, 0.93, 2.16);
  box(body, 2.1, 0.16, 0.2, chrome, 0, 0.6, 2.14);
  box(body, 2.1, 0.16, 0.2, chrome, 0, 0.6, -2.05);
  box(body, 0.55, 0.2, 0.04, '#f6f4ee', 0, 0.86, -2.08);
  [-0.6, 0.6].forEach(x => box(body, 0.07, 0.07, 1.75, chrome, x, 2.45, -0.2));
  [-0.9, 0.5].forEach(z => [-0.6, 0.6].forEach(x => box(body, 0.06, 0.16, 0.06, chrome, x, 2.37, z)));
  box(body, 1.65, 0.08, 0.28, '#6a4a5a', 0, 1.3, 0.66);
  ring(body, 0.17, 0.028, '#2a1c22', -0.42, 1.52, 0.48).rotation.x = -0.45;
  wreath(body, 0, 0.98, 2.2, 0.62);
  bake(body);
  const glassMat = new THREE.MeshLambertMaterial({ color: '#bfe3ff', transparent: true, opacity: 0.22, depthWrite: false });
  [[1.58, 0.7, 0.03, 0, 1.7, 0.7], [1.58, 0.62, 0.03, 0, 1.74, -1.07], [0.03, 0.66, 1.66, -0.84, 1.72, -0.19], [0.03, 0.66, 1.66, 0.84, 1.72, -0.19]].forEach(([w, h, d, x, y, z]) => { box(root, w, h, d, glassMat, x, y, z).castShadow = false; });
  const wheels = [], steer = [];
  [[-1.0, 1.2], [1.0, 1.2], [-1.0, -1.2], [1.0, -1.2]].forEach(([x, z]) => {
    const pivot = grp(root, x, 0.47, z), w = grp(pivot);
    cyl(w, 0.47, 0.47, 0.3, '#17171f', 0, 0, 0, 18).rotation.z = Math.PI / 2;
    cyl(w, 0.3, 0.3, 0.32, '#f4f1ea', 0, 0, 0, 16).rotation.z = Math.PI / 2;
    cyl(w, 0.17, 0.17, 0.36, chrome, 0, 0, 0, 12).rotation.z = Math.PI / 2;
    box(w, 0.38, 0.07, 0.5, '#aab3cc');
    box(w, 0.38, 0.5, 0.07, '#aab3cc');
    bake(w);
    wheels.push(w);
    if (z > 0) steer.push(pivot);
  });
  const drivers = makeDrivers(root, -0.42, 0.41, -0.05, sitPose, 0.76);
  const rack = grp(root, 0, 2.5, -0.2);
  const beam = groundGlow(root, 4.6, 7.5, 5.4, 0.32);
  glowSprite(root, '#ffe3a0', 1.5, -0.6, 1.05, 2.25, 0.55);
  glowSprite(root, '#ffe3a0', 1.5, 0.6, 1.05, 2.25, 0.55);
  scene.add(root);
  return { key: 'car', name: '復古小紅車', root, wheels, steer, drivers, rack, beam };
}
export function refreshCarRack() {
  const v = vehicles.car;
  if (!v) return;
  while (v.rack.children.length) v.rack.remove(v.rack.children[0]);
  const g = grp(v.rack);
  if (state.tree.fromFarm) {
    const lay = grp(g, 0, 0.42, 1.4);
    lay.rotation.x = -Math.PI / 2;
    treeModel(lay, state.tree.species, 2.9 * (state.tree.scale || 1), false);
    box(g, 1.35, 0.09, 0.09, '#d9b06a', 0, 0.72, 0.25);
    box(g, 1.35, 0.09, 0.09, '#d9b06a', 0, 0.62, -0.75);
  } else {
    giftBox(g, -0.34, 0, 0.35, 0.58, '#2f8a5c', '#ffd257', 0.3);
    giftBox(g, 0.36, 0, -0.1, 0.66, '#3f6fd1', '#f4ecdc', -0.2);
    giftBox(g, -0.2, 0, -0.65, 0.5, '#8b52b8', '#ffd257', 0.6);
  }
  bake(g);
}
