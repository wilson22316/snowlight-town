// 交通工具：共用部分、建立、擺放與動作
import { radialTex } from '../build/textures.js'
import { trot } from '../characters/animals.js'
import { makePerson } from '../characters/person.js'
import { makeSanta } from '../characters/santaModel.js'
import { proxyBox } from '../core/pickables.js'
import { state } from '../core/state.js'
import { THREE } from '../core/three.js'
import { applyWalker } from '../walk/walker.js'
import { buildCar, refreshCarRack } from './car.js'
import { drive, startDrive } from './drive.js'
import { buildSled } from './sled.js'
import { buildSleigh } from './sleigh.js'

/* ===== 12 交通工具模型：復古小紅車、哈士奇雪橇、飛天馴鹿雪橇 ===== */
export const vehicles = {};
export function makeDrivers(parent, x, y, z, pose, scale) {
  const make = santa => {
    const p = santa ? makeSanta({ scale }) : makePerson({ coat: '#2f6fb0', hatColor: '#ffd257', scarf: '#d63a4c', scale });
    p.root.position.set(x, y, z);
    pose(p);
    parent.add(p.root);
    return p;
  };
  return { traveler: make(false), santa: make(true) };
}
/* 駕駛只出現在正在開的那台（還有下車後還在降落的飛天雪橇）上；停著的交通工具是空的，角色走過去搭才坐上去 */
export function applyOutfit() {
  Object.values(vehicles).forEach(v => {
    const on = (v === drive.v && state.mode === 'drive') || !!v.landing;
    v.drivers.santa.root.visible = on && state.outfit === 'santa';
    v.drivers.traveler.root.visible = on && state.outfit !== 'santa';
  });
  applyWalker();   // 步行的角色也跟著換裝
}
export function groundGlow(parent, w, d, z, opacity) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: radialTex(), color: '#ffdf9a', transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, 0.13, z);
  parent.add(m);
  return m;
}

export function buildVehicles() {
  vehicles.car = Object.assign(buildCar(), { home: { x: 9, z: 31.9, h: -1.36, alt: 0 } });
  vehicles.sled = Object.assign(buildSled(), { home: { x: -6, z: 41, h: -0.2, alt: 0 } });
  vehicles.sleigh = Object.assign(buildSleigh(), { home: { x: 7.5, z: 53.5, h: -Math.PI / 2, alt: 0 } });
  const boxes = { car: [2.4, 2.6, 4.4, 1.3, 0], sled: [2.2, 2.2, 8.2, 1.1, 2.3], sleigh: [3, 3, 9.4, 1.5, 2.5] };
  Object.values(vehicles).forEach(v => {
    Object.assign(v, { x: v.home.x, z: v.home.z, heading: v.home.h, alt: 0, speed: 0, steerAngle: 0, travel: 0, bank: 0, pitch: 0 });
    v.root.rotation.order = 'YXZ';
    const [w, h, d, y, z] = boxes[v.key];
    v.proxy = proxyBox('world', v.root, w, h, d, 0, y, z, `搭乘${v.name}`, () => startDrive(v.key), { xray: false });
    placeVehicle(v);
    animateVehicle(v, 0, 0);
  });
  applyOutfit();
  refreshCarRack();
}
export function placeVehicle(v) {
  v.root.position.set(v.x, v.alt, v.z);
  v.root.rotation.set(v.pitch, v.heading, v.bank);
}
/* 依移動距離推進輪子與腳步；t 讓停著的動物也會動一動 */
export function animateVehicle(v, dt, t) {
  v.travel += v.speed * dt;
  const moving = Math.abs(v.speed) > 0.4;
  if (v.key === 'car') {
    v.wheels.forEach(w => { w.rotation.x = v.travel / 0.47; });
    v.steer.forEach(s => { s.rotation.y = v.steerAngle * 0.45; });
  } else if (v.key === 'sled') {
    v.dogs.forEach((d, i) => {
      const ph = v.travel * 3.1 + (i % 2) * 1.6 + i * 0.35;
      trot(d.legs, ph, moving ? 0.75 : 0);
      d.body.position.y = moving ? Math.abs(Math.sin(ph)) * 0.11 : 0;
      d.head.rotation.x = moving ? Math.sin(ph) * 0.08 : Math.sin(t * 1.3 + i * 2) * 0.12;
      d.head.rotation.y = moving ? 0 : Math.sin(t * 0.7 + i * 1.4) * 0.5;
      d.tail.rotation.y = Math.sin(t * (moving ? 12 : 4) + i) * 0.35;
    });
  } else {
    const air = v.alt > 0.8;
    v.deer.forEach((d, i) => {
      const ph = air ? t * 8.5 + (i % 2) * 0.9 + (i > 1 ? 1.7 : 0) : v.travel * 2.3 + i;
      trot(d.legs, ph, air ? 0.85 : moving ? 0.6 : 0);
      d.root.position.y = air ? Math.sin(t * 4.2 + i * 1.6) * 0.17 : 0;
      d.head.rotation.x = air ? -0.12 : Math.sin(t * 1.1 + i * 2) * 0.14;
    });
  }
}
