// 雪人、薑餅人、旋轉木馬的馬
import { bake } from '../build/bake.js'
import { ball, box, cone, cyl, grp, lum, ring } from '../build/shapes.js'
import { THREE } from '../core/three.js'

export function makeSnowman(parent, x, z, s = 1, ry = 0) {
  const g = grp(parent, x, 0, z, ry);
  g.scale.setScalar(s);
  ball(g, 0.72, '#f4f7ff', 0, 0.62, 0);
  ball(g, 0.52, '#f4f7ff', 0, 1.55, 0);
  ball(g, 0.36, '#f4f7ff', 0, 2.25, 0);
  [-1, 1].forEach(k => {
    ball(g, 0.048, '#1c1c24', k * 0.13, 2.33, 0.32);
    cyl(g, 0.03, 0.04, 0.78, '#6b4528', k * 0.74, 1.75, 0, 5).rotation.z = -k * 1.05;
  });
  cone(g, 0.075, 0.38, '#f58a32', 0, 2.22, 0.5, 6).rotation.x = Math.PI / 2;
  [1.38, 1.6, 1.82].forEach(y => ball(g, 0.055, '#2b2b36', 0, y, 0.52 - Math.abs(y - 1.55) * 0.18));
  ring(g, 0.33, 0.09, '#d63a4c', 0, 1.97, 0).rotation.x = Math.PI / 2;
  cyl(g, 0.4, 0.4, 0.07, '#22222c', 0, 2.55, 0, 12);
  cyl(g, 0.25, 0.25, 0.42, '#22222c', 0, 2.77, 0, 12);
  cyl(g, 0.256, 0.256, 0.09, '#d63a4c', 0, 2.62, 0, 12);
  return g;
}
export function makeGingerMan(color = '#b86d32') {
  const g = new THREE.Group();
  const flat = (r, x, y) => { const m = cyl(g, r, r, 0.24, color, x, y, 0, 14); m.rotation.x = Math.PI / 2; return m; };
  flat(0.44, 0, 2.02);
  box(g, 0.74, 0.92, 0.24, color, 0, 1.2, 0);
  [-1, 1].forEach(s => {
    box(g, 0.72, 0.3, 0.22, color, s * 0.56, 1.4, 0).rotation.z = -s * 0.18;
    flat(0.17, s * 0.91, 1.34);
    box(g, 0.32, 0.76, 0.22, color, s * 0.29, 0.43, 0).rotation.z = s * 0.28;
    flat(0.19, s * 0.4, 0.13);
    ball(g, 0.065, lum('#ffffff'), s * 0.15, 2.12, 0.14);
    box(g, 0.07, 0.26, 0.04, lum('#fff6ee'), s * 0.77, 1.36, 0.13);
    box(g, 0.26, 0.07, 0.04, lum('#fff6ee'), s * 0.39, 0.27, 0.13).rotation.z = s * 0.28;
  });
  box(g, 0.2, 0.055, 0.04, lum('#ffffff'), 0, 1.87, 0.14);
  box(g, 0.1, 0.055, 0.04, lum('#ffffff'), -0.13, 1.91, 0.14).rotation.z = -0.7;
  box(g, 0.1, 0.055, 0.04, lum('#ffffff'), 0.13, 1.91, 0.14).rotation.z = 0.7;
  ['#ff5468', '#6fe08c', '#ff5468'].forEach((c, i) => ball(g, 0.08, lum(c), 0, 1.48 - i * 0.26, 0.14));
  return bake(g);
}
export function makeHorse(coat, mane, saddle) {
  const g = new THREE.Group();
  ball(g, 1, coat, 0, 0, 0, [0.27, 0.29, 0.6]);
  cyl(g, 0.13, 0.19, 0.62, coat, 0, 0.32, 0.48, 7).rotation.x = 0.55;
  ball(g, 1, coat, 0, 0.64, 0.74, [0.14, 0.15, 0.28]);
  [-1, 1].forEach(s => {
    cone(g, 0.05, 0.15, coat, s * 0.09, 0.82, 0.62, 4);
    ball(g, 0.026, '#1a1a22', s * 0.12, 0.68, 0.84);
    cyl(g, 0.062, 0.05, 0.56, coat, s * 0.16, -0.37, 0.38, 5).rotation.x = -0.45;
    cyl(g, 0.062, 0.05, 0.56, coat, s * 0.16, -0.37, -0.4, 5).rotation.x = 0.45;
  });
  for (let i = 0; i < 5; i++) ball(g, 0.09, mane, 0, 0.74 - i * 0.12, 0.54 - i * 0.07);
  ball(g, 1, mane, 0, -0.02, -0.68, [0.09, 0.26, 0.12]);
  box(g, 0.58, 0.11, 0.42, saddle, 0, 0.26, -0.05);
  return bake(g);
}
