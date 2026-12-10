// 貼圖、招牌、光暈
import { THREE } from '../core/three.js'

/* 貼圖與招牌 */
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 4;
  t.userData = { redraw: () => { ctx.clearRect(0, 0, w, h); draw(ctx, w, h); t.needsUpdate = true; }, ctx, canvas: c };
  return t;
}
export const signTextures = [];
export const SIGN_FONT = '"LXGW WenKai TC", "BiauKai", "DFKai-SB", "Noto Serif CJK TC", serif';
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function sign(p, text, x, y, z, w, h, o = {}) {
  const pw = 512, ph = Math.max(64, Math.round((512 * h) / w));
  const tex = canvasTexture(pw, ph, ctx => {
    roundRect(ctx, 4, 4, pw - 8, ph - 8, ph * 0.22);
    ctx.fillStyle = o.bg || '#7d2433'; ctx.fill();
    ctx.lineWidth = Math.max(6, ph * 0.07); ctx.strokeStyle = o.border || '#ffd27a'; ctx.stroke();
    ctx.fillStyle = o.fg || '#fff4d8';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let size = ph * 0.62;
    ctx.font = `700 ${size}px ${SIGN_FONT}`;
    const m = ctx.measureText(text).width;
    if (m > pw * 0.88) { size *= (pw * 0.88) / m; ctx.font = `700 ${size}px ${SIGN_FONT}`; }
    ctx.fillText(text, pw / 2, ph / 2 + size * 0.04);
  });
  signTextures.push({ tex, text });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: 0xe6e6e6, toneMapped: false }));
  mesh.position.set(x, y, z);
  p.add(mesh);
  return mesh;
}
export function refreshSigns() {
  if (!document.fonts || !document.fonts.load) return;
  signTextures.forEach(({ tex, text }) => {
    document.fonts.load('700 48px "LXGW WenKai TC"', text).then(list => { if (list && list.length) tex.userData.redraw(); }).catch(() => {});
  });
}

export let radialTexCache = null;
export function radialTex() {
  if (!radialTexCache) {
    radialTexCache = canvasTexture(128, 128, ctx => {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    });
  }
  return radialTexCache;
}
export function glowSprite(p, color, size, x, y, z, opacity = 0.55) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  s.position.set(x, y, z);
  s.scale.set(size, size, 1);
  p.add(s);
  return s;
}
