// 人物：一般人、聖誕老人、小精靈與姿勢
import { bake } from '../build/bake.js'
import { ball, box, cone, cyl, grp, lum, ring } from '../build/shapes.js'
import { THREE } from '../core/three.js'

/* ===== 03 角色：人物、聖誕老人、小精靈、動物 ===== */
export function makePerson(o = {}) {
  const santa = !!o.santa;
  const coat = santa ? '#c92f40' : (o.coat || '#2f6fb0');
  const pants = santa ? '#a82535' : (o.pants || '#2b3052');
  const hat = santa ? 'santa' : (o.hat || 'beanie');
  const hatColor = o.hatColor || '#d9475a';
  const skin = o.skin || '#f0c4a2';
  const boot = santa || o.elf ? '#23161a' : '#3a2c28';
  const root = new THREE.Group();
  const body = grp(root);
  const legs = [-1, 1].map(s => {
    const leg = grp(body, s * (santa ? 0.2 : 0.16), 0.72, 0);
    cyl(leg, 0.13, 0.12, 0.6, pants, 0, -0.3, 0, 7);
    box(leg, 0.25, 0.17, 0.37, boot, 0, -0.635, 0.05);
    return bake(leg);
  });
  const torso = grp(body);
  cyl(torso, santa ? 0.32 : 0.25, santa ? 0.5 : 0.36, 0.8, coat, 0, 1.08, 0, 10);
  if (santa) {
    cyl(torso, 0.52, 0.52, 0.12, '#f6f4ee', 0, 0.72, 0, 12);
    cyl(torso, 0.445, 0.455, 0.11, '#1d1d24', 0, 0.99, 0, 12);
    box(torso, 0.2, 0.15, 0.08, lum('#ffd257'), 0, 0.99, 0.44);
    box(torso, 0.11, 0.5, 0.05, '#f6f4ee', 0, 1.25, 0.37).rotation.x = -0.22;
    ball(torso, 0.2, '#f8f7f2', 0, 1.47, 0.2, [1.25, 1, 0.8]);
    ball(torso, 0.13, '#f8f7f2', 0, 1.31, 0.26);
    ball(torso, 0.1, '#f8f7f2', -0.17, 1.55, 0.17);
    ball(torso, 0.1, '#f8f7f2', 0.17, 1.55, 0.17);
  } else {
    ring(torso, 0.22, 0.075, o.scarf || '#f2c14e', 0, 1.46, 0).rotation.x = Math.PI / 2;
    box(torso, 0.13, 0.38, 0.07, o.scarf || '#f2c14e', 0.12, 1.28, 0.3).rotation.x = -0.15;
  }
  ball(torso, 0.25, skin, 0, 1.69, 0);
  ball(torso, 0.034, '#20202a', -0.09, 1.73, 0.23);
  ball(torso, 0.034, '#20202a', 0.09, 1.73, 0.23);
  ball(torso, 0.045, santa ? '#e8907f' : '#dfa285', 0, 1.65, 0.255);
  if (hat === 'santa') {
    ring(torso, 0.215, 0.065, '#f8f7f2', 0, 1.86, 0).rotation.x = Math.PI / 2;
    cone(torso, 0.23, 0.46, '#c92f40', 0.05, 2.08, -0.04, 10).rotation.z = -0.35;
    ball(torso, 0.085, '#f8f7f2', 0.15, 2.29, -0.04);
  } else if (hat === 'beanie') {
    ball(torso, 0.265, hatColor, 0, 1.83, -0.015, [1, 0.74, 1]);
    ball(torso, 0.085, '#f6f4ee', 0, 2.05, -0.015);
  } else if (hat === 'elf') {
    ring(torso, 0.215, 0.05, '#d7a93d', 0, 1.86, 0).rotation.x = Math.PI / 2;
    cone(torso, 0.23, 0.6, hatColor, 0, 2.14, -0.09, 8).rotation.x = -0.4;
    ball(torso, 0.065, lum('#ffd257'), 0, 2.41, -0.21);
    cone(torso, 0.07, 0.22, skin, -0.3, 1.74, 0, 5).rotation.z = Math.PI / 2;
    cone(torso, 0.07, 0.22, skin, 0.3, 1.74, 0, 5).rotation.z = -Math.PI / 2;
  } else {
    ball(torso, 0.26, o.hair || '#4a3024', 0, 1.77, -0.045);
  }
  bake(torso);
  const arms = [-1, 1].map(s => {
    const arm = grp(body, s * (santa ? 0.45 : 0.36), 1.38, 0);
    cyl(arm, 0.09, 0.085, 0.56, coat, 0, -0.27, 0, 7);
    if (santa) cyl(arm, 0.11, 0.11, 0.09, '#f6f4ee', 0, -0.52, 0, 8);
    ball(arm, 0.1, santa ? '#23161a' : (o.mitten || '#8b2f3c'), 0, -0.62, 0);
    arm.rotation.z = s * 0.14;
    return bake(arm);
  });
  if (o.scale) root.scale.setScalar(o.scale);
  return { root, body, legs, arms, torso };
}
export function walkPose(p, phase, amp = 0.65) {
  const s = Math.sin(phase) * amp;
  p.legs[0].rotation.x = s; p.legs[1].rotation.x = -s;
  p.arms[0].rotation.x = -s * 0.8; p.arms[1].rotation.x = s * 0.8;
  if (p.hat) {   // 外部模型的聖誕老人（santaModel.js）：胖胖的身體左右搖，帽子跟著晃
    p.torso.rotation.z = s * 0.07;
    p.hat.rotation.x = -Math.abs(s) * 0.15;
  }
}
export function sitPose(p) {
  p.legs[0].rotation.x = p.legs[1].rotation.x = -1.45;
  p.arms[0].rotation.x = p.arms[1].rotation.x = -0.9;
  p.body.position.y = 0.72 - p.legs[0].position.y;   // 聖誕老人模型的腿比較短（髖比 makePerson 的 0.72 低），抬高才坐得到座位上；makePerson 是 0
}
export function makeElf(i = 0) {
  const greens = ['#2f8a52', '#c4394a', '#2f8a52', '#3a9c74', '#c4394a'];
  return makePerson({ coat: greens[i % 5], pants: i % 2 ? '#2e6d46' : '#a8303f', hat: 'elf', hatColor: greens[(i + 1) % 5], scarf: '#f2c14e', mitten: '#e8e2d2', elf: true, scale: 0.78 });
}
