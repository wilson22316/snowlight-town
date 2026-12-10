// 天空、星星、月亮與燈光
import { canvasTexture } from '../build/textures.js'
import { scene } from '../core/stage.js'
import { THREE } from '../core/three.js'
import { SMALL, TAU, clamp, rand } from '../core/utils.js'

export let sky = null, moonLight = null;

export function buildSky() {
  sky = new THREE.Group();
  const geo = new THREE.SphereGeometry(600, 32, 24).toNonIndexed();
  const stops = [[-1, '#1a2554'], [-0.06, '#2c3a72'], [0.0, '#a08ab8'], [0.07, '#7a78b4'], [0.2, '#3d539a'], [0.45, '#1f3072'], [1, '#080f2e']]
    .map(([t, c]) => [t, new THREE.Color(c)]);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) / 600;
    let k = 0;
    while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
    const f = clamp((t - stops[k][0]) / (stops[k + 1][0] - stops[k][0]), 0, 1);
    tmp.copy(stops[k][1]).lerp(stops[k + 1][1], f);
    col.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dome = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
  dome.renderOrder = -2;
  sky.add(dome);
  const n = 900, sp = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), y = Math.pow(rand(0.03, 1), 0.8), r = Math.sqrt(1 - y * y);
    sp.set([Math.cos(a) * r * 560, y * 560, Math.sin(a) * r * 560], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#e6edff', size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }));
  stars.renderOrder = -1;
  sky.add(stars);
  const moonTex = canvasTexture(256, 256, ctx => {
    const g = ctx.createRadialGradient(128, 128, 40, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,246,214,0.55)'); g.addColorStop(1, 'rgba(255,246,214,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#fff5d6'; ctx.beginPath(); ctx.arc(128, 128, 52, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(205,193,160,0.5)';
    [[108, 112, 11], [148, 142, 16], [140, 104, 6], [112, 150, 7]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); });
  });
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, fog: false, depthWrite: false, toneMapped: false }));
  moon.position.set(-220, 150, -480);
  moon.scale.set(110, 110, 1);
  moon.renderOrder = -1;
  sky.add(moon);
  scene.add(sky);
}
export const SUN_OFFSET = { x: -34, y: 58, z: 36 };
export function buildLights() {
  scene.fog = new THREE.Fog('#59679f', 190, 560);
  scene.add(new THREE.HemisphereLight('#b3c4ff', '#565a8c', 0.7));
  scene.add(new THREE.AmbientLight('#443a6e', 0.28));
  moonLight = new THREE.DirectionalLight('#d3ddff', 0.66);
  moonLight.castShadow = true;
  const s = moonLight.shadow;
  s.mapSize.set(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048);
  s.camera.left = s.camera.bottom = -46;
  s.camera.right = s.camera.top = 46;
  s.camera.near = 1; s.camera.far = 170;
  s.bias = -0.0006; s.normalBias = 0.06;
  scene.add(moonLight, moonLight.target);
  [['#ffb56a', 1.05, 34, 0, 7, 10], ['#ffa95e', 0.8, 30, 40, 7, -31], ['#ff9fd0', 0.55, 36, 57, 9, 6]]
    .forEach(([c, i, d, x, y, z]) => { const l = new THREE.PointLight(c, i, d, 1.4); l.position.set(x, y, z); scene.add(l); });
}
export function aimMoon(x, z) {
  const texel = 92 / moonLight.shadow.mapSize.x * 4;
  const sx = Math.round(x / texel) * texel, sz = Math.round(z / texel) * texel;
  moonLight.target.position.set(sx, 0, sz);
  moonLight.position.set(sx + SUN_OFFSET.x, SUN_OFFSET.y, sz + SUN_OFFSET.z);
}
