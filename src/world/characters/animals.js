// 動物：小貓、小狗、哈士奇、馴鹿、企鵝
import { bake } from '../build/bake.js'
import { ball, box, cone, cyl, grp, lum, ring } from '../build/shapes.js'
import { THREE } from '../core/three.js'

export function legSet(parent, pts, r, h, color, paw) {
  return pts.map(([x, y, z]) => {
    const leg = grp(parent, x, y, z);
    cyl(leg, r, r * 0.85, h, color, 0, -h / 2, 0, 6);
    ball(leg, r * 1.15, paw || color, 0, -h, 0.03, [1, 0.7, 1.2]);
    return bake(leg);
  });
}
export function trot(legs, phase, amp = 0.6) {
  const s = Math.sin(phase) * amp;
  legs[0].rotation.x = s; legs[1].rotation.x = -s; legs[2].rotation.x = -s; legs[3].rotation.x = s;
}

export function makeCat() {
  const fur = '#e6913f', dark = '#b8672a', white = '#fbf1e2';
  const root = new THREE.Group();
  const body = grp(root);
  const torso = grp(body);
  ball(torso, 1, fur, 0, 0.4, -0.02, [0.25, 0.24, 0.42]);
  ball(torso, 1, white, 0, 0.35, 0.24, [0.18, 0.18, 0.17]);
  [-0.22, -0.03, 0.15].forEach(z => ball(torso, 1, dark, 0, 0.585, z, [0.17, 0.06, 0.05]));
  bake(torso);
  const head = grp(body, 0, 0.68, 0.37);
  ball(head, 0.24, fur, 0, 0, 0);
  [-1, 1].forEach(s => {
    cone(head, 0.095, 0.19, fur, s * 0.13, 0.24, 0, 4).rotation.z = -s * 0.25;
    cone(head, 0.05, 0.1, '#f2a0a8', s * 0.128, 0.225, 0.045, 4).rotation.z = -s * 0.25;
    ball(head, 0.05, lum('#a8e673'), s * 0.09, 0.035, 0.2);
    ball(head, 0.022, '#17210f', s * 0.09, 0.035, 0.246);
    for (let k = -1; k <= 1; k += 2) box(head, 0.17, 0.008, 0.008, white, s * 0.19, -0.05 + k * 0.02, 0.19).rotation.z = s * k * 0.14;
  });
  ball(head, 1, white, 0, -0.075, 0.19, [0.11, 0.07, 0.07]);
  ball(head, 0.028, '#e0707e', 0, -0.045, 0.26);
  bake(head);
  const legs = legSet(body, [[-0.14, 0.3, 0.24], [0.14, 0.3, 0.24], [-0.14, 0.3, -0.26], [0.14, 0.3, -0.26]], 0.065, 0.27, fur, white);
  const tail = grp(body, 0, 0.45, -0.4);
  for (let i = 0; i < 7; i++) ball(tail, 0.075 - i * 0.004, i > 5 ? white : i % 2 ? dark : fur, 0, 0.012 * i * i, -0.1 * i + 0.006 * i * i);
  bake(tail);
  return { root, body, head, legs, tail };
}
export function makeDog() {
  const fur = '#c98f55', dark = '#86552f', cream = '#f6e6c8';
  const root = new THREE.Group();
  const body = grp(root);
  const torso = grp(body);
  ball(torso, 1, fur, 0, 0.55, -0.02, [0.33, 0.31, 0.5]);
  ball(torso, 1, cream, 0, 0.49, 0.29, [0.24, 0.25, 0.22]);
  ring(torso, 0.2, 0.045, '#d63a4c', 0, 0.72, 0.36).rotation.x = 1.15;
  ball(torso, 0.065, lum('#ffd257'), 0, 0.57, 0.52);
  bake(torso);
  const head = grp(body, 0, 0.94, 0.48);
  ball(head, 0.29, fur, 0, 0, 0);
  ball(head, 1, cream, 0, -0.085, 0.25, [0.16, 0.12, 0.19]);
  ball(head, 0.062, '#241a17', 0, -0.03, 0.43);
  ball(head, 1, '#e8707e', 0, -0.2, 0.3, [0.06, 0.025, 0.1]);
  [-1, 1].forEach(s => {
    ball(head, 0.045, '#241a17', s * 0.11, 0.07, 0.25);
    ball(head, 0.014, lum('#ffffff'), s * 0.1, 0.09, 0.29);
    ball(head, 1, dark, s * 0.28, 0.01, -0.02, [0.075, 0.22, 0.13]).rotation.z = s * 0.38;
  });
  bake(head);
  const legs = legSet(body, [[-0.2, 0.42, 0.3], [0.2, 0.42, 0.3], [-0.2, 0.42, -0.32], [0.2, 0.42, -0.32]], 0.095, 0.37, fur, cream);
  const tail = grp(body, 0, 0.68, -0.46);
  cyl(tail, 0.045, 0.08, 0.38, fur, 0, 0.15, -0.09, 6).rotation.x = -0.55;
  ball(tail, 0.07, cream, 0, 0.32, -0.2);
  bake(tail);
  return { root, body, head, legs, tail };
}
export function makeHusky(shade = '#79829b') {
  const white = '#eef1f8';
  const root = new THREE.Group();
  const body = grp(root);
  const torso = grp(body);
  ball(torso, 1, shade, 0, 0.7, -0.03, [0.29, 0.29, 0.56]);
  ball(torso, 1, white, 0, 0.62, 0.1, [0.25, 0.23, 0.46]);
  ring(torso, 0.25, 0.04, '#d63a4c', 0, 0.74, 0.28);
  bake(torso);
  const head = grp(body, 0, 1.02, 0.55);
  ball(head, 0.25, shade, 0, 0, 0);
  ball(head, 1, white, 0, -0.065, 0.1, [0.2, 0.16, 0.18]);
  ball(head, 1, white, 0, -0.09, 0.25, [0.11, 0.095, 0.16]);
  ball(head, 0.048, '#1a1c27', 0, -0.065, 0.4);
  [-1, 1].forEach(s => {
    cone(head, 0.09, 0.22, shade, s * 0.13, 0.27, -0.02, 4);
    ball(head, 0.038, lum('#8ad4ff'), s * 0.1, 0.055, 0.215);
    ball(head, 0.016, '#10131d', s * 0.1, 0.055, 0.248);
  });
  bake(head);
  const legs = legSet(body, [[-0.18, 0.58, 0.34], [0.18, 0.58, 0.34], [-0.18, 0.58, -0.36], [0.18, 0.58, -0.36]], 0.075, 0.52, white, white);
  const tail = grp(body, 0, 0.86, -0.55);
  for (let i = 0; i < 6; i++) ball(tail, 0.11 - i * 0.009, i > 3 ? white : shade, 0, Math.sin(i * 0.5) * 0.24, -0.16 + Math.cos(i * 0.62) * 0.16);
  bake(tail);
  return { root, body, head, legs, tail };
}
export function makeReindeer() {
  const fur = '#9a6239', dark = '#5f3c28', cream = '#ecd9bb', horn = '#efe0b6';
  const root = new THREE.Group();
  const body = grp(root);
  const torso = grp(body);
  ball(torso, 1, fur, 0, 1.2, -0.05, [0.37, 0.39, 0.72]);
  ball(torso, 1, cream, 0, 1.14, 0.4, [0.27, 0.31, 0.3]);
  cyl(torso, 0.15, 0.22, 0.72, fur, 0, 1.55, 0.62, 8).rotation.x = 0.65;
  ball(torso, 1, cream, 0, 1.3, -0.74, [0.13, 0.17, 0.1]);
  ring(torso, 0.2, 0.05, '#c9374a', 0, 1.62, 0.66).rotation.x = Math.PI / 2 + 0.65;
  [-0.13, 0, 0.13].forEach(x => ball(torso, 0.055, lum('#ffd257'), x, 1.48, 0.86 - Math.abs(x) * 0.4));
  bake(torso);
  const head = grp(body, 0, 1.92, 0.9);
  ball(head, 1, fur, 0, 0, 0, [0.2, 0.2, 0.26]);
  ball(head, 1, cream, 0, -0.065, 0.22, [0.13, 0.11, 0.17]);
  ball(head, 0.065, dark, 0, -0.04, 0.38);
  [-1, 1].forEach(s => {
    ball(head, 0.034, '#1b120e', s * 0.13, 0.05, 0.18);
    cone(head, 0.07, 0.22, fur, s * 0.23, 0.1, -0.08, 5).rotation.z = -s * 1.05;
    cyl(head, 0.026, 0.045, 0.52, horn, s * 0.17, 0.38, -0.08, 5).rotation.z = -s * 0.45;
    cyl(head, 0.018, 0.03, 0.3, horn, s * 0.36, 0.53, -0.08, 5).rotation.z = -s * 1.2;
    cyl(head, 0.018, 0.03, 0.28, horn, s * 0.2, 0.62, -0.08, 5).rotation.z = s * 0.25;
    cyl(head, 0.018, 0.028, 0.24, horn, s * 0.15, 0.36, 0.04, 5).rotation.x = 0.9;
  });
  bake(head);
  const legs = legSet(body, [[-0.22, 1.0, 0.42], [0.22, 1.0, 0.42], [-0.22, 1.0, -0.48], [0.22, 1.0, -0.48]], 0.075, 0.94, fur, dark);
  return { root, body, head, legs };
}
export function makePenguin() {
  const root = new THREE.Group();
  const body = grp(root);
  const torso = grp(body);
  ball(torso, 1, '#1e2540', 0, 0.55, 0, [0.34, 0.5, 0.3]);
  ball(torso, 1, '#f4f6fb', 0, 0.49, 0.11, [0.27, 0.41, 0.22]);
  ball(torso, 0.23, '#1e2540', 0, 1.08, 0.02);
  [-1, 1].forEach(s => {
    ball(torso, 0.062, '#ffffff', s * 0.085, 1.13, 0.2);
    ball(torso, 0.03, '#0d0f1a', s * 0.085, 1.13, 0.255);
    box(torso, 0.17, 0.07, 0.27, '#f29a35', s * 0.13, 0.04, 0.09);
  });
  cone(torso, 0.075, 0.2, '#f29a35', 0, 1.04, 0.31, 6).rotation.x = Math.PI / 2;
  ring(torso, 0.21, 0.05, '#c9374a', 0, 0.89, 0.02).rotation.x = Math.PI / 2;
  bake(torso);
  const flippers = [-1, 1].map(s => {
    const f = grp(body, s * 0.31, 0.77, 0);
    ball(f, 1, '#1e2540', s * 0.03, -0.2, 0, [0.055, 0.25, 0.12]);
    f.rotation.z = s * 0.25;
    return bake(f);
  });
  return { root, body, flippers };
}
