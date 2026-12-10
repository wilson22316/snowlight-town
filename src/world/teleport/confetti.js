// 彩紙與雪花（傳送動畫）：角色跳出禮物袋時從袋口噴出來
// 一個 InstancedMesh 的小紙片，各自有顏色、速度、翻轉；受重力和空氣阻力影響，落到地上就停住，時間到了縮小消失
import { teleportConfig } from '../../config/teleport.js'
import { THREE } from '../core/three.js'
import { TAU, V3 } from '../core/utils.js'

export function makeConfetti() {
  const c = teleportConfig.confetti;
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(c.size.width, c.size.height), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), c.count);
  mesh.frustumCulled = false;   // 紙片會飛離原點，包圍球算不準
  mesh.visible = false;
  const color = new THREE.Color(), snow = Math.round(c.count * c.snowShare);
  const pieces = Array.from({ length: c.count }, (_, i) => {
    color.set(i < snow ? c.snowColor : c.colors[i % c.colors.length]);
    mesh.setColorAt(i, color);
    return { p: V3(), v: V3(), axis: V3(), angle: 0 };
  });
  const q = new THREE.Quaternion(), s = V3(), m = new THREE.Matrix4();
  let age = 0, floor = 0;
  /* 從 origin 噴出來；ground 是地面高度（紙片落到這裡就停住） */
  function burstFrom(origin, ground) {
    age = 0; floor = ground;
    pieces.forEach(pc => {
      const around = Math.random() * TAU, side = Math.random() * c.spread, speed = c.speed * (1 - Math.random() * c.speedVariation);
      pc.p.copy(origin);
      pc.v.set(Math.cos(around) * side, 1, Math.sin(around) * side).normalize().multiplyScalar(speed);
      pc.axis.randomDirection();
      pc.angle = Math.random() * TAU;
    });
    mesh.visible = true;
    update(0);
  }
  /* 每幀；回傳還有沒有紙片在畫面上 */
  function update(dt) {
    if (!mesh.visible) return false;
    age += dt;
    if (age >= c.life) { mesh.visible = false; return false; }
    const drag = Math.exp(-c.drag * dt), shrinkFrom = c.life * (1 - c.shrink);
    s.setScalar(age > shrinkFrom ? (c.life - age) / (c.life - shrinkFrom) : 1);
    pieces.forEach((pc, i) => {
      if (pc.p.y > floor) {
        pc.v.y -= c.gravity * dt;
        pc.v.multiplyScalar(drag);
        pc.p.addScaledVector(pc.v, dt);
        pc.angle += c.spin * dt;
        if (pc.p.y < floor) pc.p.y = floor;   // 落地停住
      }
      q.setFromAxisAngle(pc.axis, pc.angle);
      mesh.setMatrixAt(i, m.compose(pc.p, q, s));
    });
    mesh.instanceMatrix.needsUpdate = true;
    return true;
  }
  return { mesh, burstFrom, update };
}
