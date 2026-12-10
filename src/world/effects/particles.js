// 粒子與煙
import { radialTex } from '../build/textures.js'
import { scene } from '../core/stage.js'
import { THREE } from '../core/three.js'
import { worldUpdaters } from '../core/updaters.js'
import { TAU } from '../core/utils.js'

export const particles = [];
export function burst(target, pos, o = {}) {
  const n = o.count || 24, speed = o.speed || 3;
  const p = new Float32Array(n * 3), v = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), s = speed * (0.35 + Math.random() * 0.65);
    p.set([pos.x, pos.y, pos.z], i * 3);
    v.set([Math.cos(a) * r * s, u * s + speed * 0.25, Math.sin(a) * r * s], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const mat2 = new THREE.PointsMaterial({ color: o.color || '#ffe28a', size: o.size || 0.45, map: radialTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const points = new THREE.Points(geo, mat2);
  points.frustumCulled = false;
  target.add(points);
  particles.push({ points, v, t: 0, life: o.life || 1.5, gravity: o.gravity === undefined ? 3.2 : o.gravity });
}
export function stepParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const q = particles[i];
    q.t += dt;
    const attr = q.points.geometry.attributes.position, a = attr.array, drag = Math.pow(0.25, dt);
    for (let k = 0; k < a.length; k += 3) {
      q.v[k] *= drag; q.v[k + 1] = q.v[k + 1] * drag - q.gravity * dt; q.v[k + 2] *= drag;
      a[k] += q.v[k] * dt; a[k + 1] += q.v[k + 1] * dt; a[k + 2] += q.v[k + 2] * dt;
    }
    attr.needsUpdate = true;
    q.points.material.opacity = 1 - Math.pow(q.t / q.life, 2);
    if (q.t >= q.life) {
      q.points.parent.remove(q.points);
      q.points.geometry.dispose();
      q.points.material.dispose();
      particles.splice(i, 1);
    }
  }
}

export const smokers = [];
export function smokeAt(at, y) {
  const puffs = [];
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: '#c3cdee', transparent: true, opacity: 0, depthWrite: false }));
    scene.add(s);
    puffs.push(s);
  }
  smokers.push({ x: at.x, y, z: at.z, puffs, off: smokers.length * 0.37 });
}
worldUpdaters.push((dt, t) => smokers.forEach(m => m.puffs.forEach((s, i) => {
  const k = (t * 0.16 + i / 7 + m.off) % 1;
  s.position.set(m.x + k * k * 2.6 + Math.sin(t + i) * 0.14, m.y + k * 4.4, m.z + Math.sin(k * 5 + m.off) * 0.3);
  s.scale.setScalar(0.6 + k * 2.3);
  s.material.opacity = Math.sin(Math.min(1, k * 4) * Math.PI / 2) * (1 - k) * 0.5;
})));
