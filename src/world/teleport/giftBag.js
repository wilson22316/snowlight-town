// 禮物袋的外觀（傳送動畫）：紅色的大袋子，袋口用金色繩子綁起來、上面一圈荷葉邊；袋口可以打開
// 外面是袋身、裡面是深色內襯。移動、彈跳、抖動由 arrival.js 控制 root 的位置、旋轉、縮放
// 介面：makeGiftBag() → { root（原點在袋底中間、袋口朝上）, setOpen(0～1), mouthHeight（目前袋口的高度） }
import { teleportConfig } from '../../config/teleport.js'
import { THREE } from '../core/three.js'
import { TAU, clamp } from '../core/utils.js'

const BAG_ROPE_SEG = { radial: 6, tubular: 24 };

export function makeGiftBag() {
  const b = teleportConfig.bag;
  const closed = b.closedProfile, open = b.openProfile, count = closed.length;
  const shape = closed.map(() => [0, 0]);
  /* 袋身（正面）與內襯（背面，比袋身小一點）用同一組輪廓 */
  const sack = new THREE.Mesh(bagLathe(count, b.segments), new THREE.MeshLambertMaterial({ color: b.colors.sack }));
  const lining = new THREE.Mesh(bagLathe(count, b.segments), new THREE.MeshLambertMaterial({ color: b.colors.lining, side: THREE.BackSide }));
  sack.castShadow = true;
  const rope = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: b.colors.rope }));
  rope.rotation.x = Math.PI / 2;
  const root = new THREE.Group();
  root.add(sack, lining, rope);

  let current = -1;
  /* 袋口打開的程度：0 = 綁起來、1 = 全開 */
  function setOpen(amount) {
    const t = clamp(amount, 0, 1);
    if (t === current) return;
    current = t;
    for (let j = 0; j < count; j++) {
      shape[j][0] = (closed[j][0] + (open[j][0] - closed[j][0]) * t) * b.radius;
      shape[j][1] = closed[j][1] + (open[j][1] - closed[j][1]) * t;
    }
    shapeBagLathe(sack.geometry, shape, b.segments, 0);
    shapeBagLathe(lining.geometry, shape, b.segments, b.lining);
    /* 綁繩跟著袋口變大、往下滑（只有打開的那一下會重做幾何） */
    const [r, y] = shape[b.tie];
    rope.position.y = y;
    rope.geometry.dispose();
    rope.geometry = new THREE.TorusGeometry(r + b.rope, b.rope, BAG_ROPE_SEG.radial, BAG_ROPE_SEG.tubular);
  }
  setOpen(0);
  return { root, setOpen, get mouthHeight() { return shape[b.tie][1]; } };
}
/* 旋轉成形的網格（點的順序同 LatheGeometry：每一圈的位置 i，輪廓的第 j 個點）；位置之後由 shapeBagLathe 填 */
function bagLathe(count, segments) {
  const g = new THREE.BufferGeometry(), n = (segments + 1) * count, index = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  for (let i = 0; i < segments; i++) for (let j = 0; j < count - 1; j++) {
    const a = i * count + j, c = a + count;
    index.push(a, c, a + 1, c + 1, a + 1, c);
  }
  g.setIndex(index);
  return g;
}
/* 依輪廓填入位置和法線（法線直接從輪廓的斜率算，接縫才不會有一條線）；inset：往內縮多少（內襯） */
function shapeBagLathe(g, shape, segments, inset) {
  const pos = g.attributes.position, nor = g.attributes.normal, count = shape.length;
  for (let j = 0; j < count; j++) {
    const prev = shape[Math.max(0, j - 1)], next = shape[Math.min(count - 1, j + 1)];
    const dr = next[0] - prev[0], dy = next[1] - prev[1], len = Math.hypot(dr, dy) || 1;
    const nr = dy / len, ny = -dr / len;
    const r = Math.max(0, shape[j][0] - inset), y = shape[j][1] + (r < 1e-6 ? inset : 0);
    for (let i = 0; i <= segments; i++) {
      const phi = (i / segments) * TAU, v = i * count + j;
      pos.setXYZ(v, r * Math.sin(phi), y, r * Math.cos(phi));
      nor.setXYZ(v, nr * Math.sin(phi), ny, nr * Math.cos(phi));
    }
  }
  pos.needsUpdate = true;
  nor.needsUpdate = true;
  g.computeBoundingSphere();
}
