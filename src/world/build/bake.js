// 靜態合併：把一個群組裡的小網格併成「受光」與「自發光」兩個網格
import { THREE } from '../core/three.js'

/* 靜態合併：把一個群組裡的小網格併成「受光」與「自發光」兩個網格，大幅減少 draw call */
export const litMat = new THREE.MeshLambertMaterial({ vertexColors: true });
export const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
export function bake(root, opts = {}) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = { lit: [], glow: [] };
  const done = [];
  root.traverse(o => {
    if (!o.isMesh || o.userData.keep) return;
    const m = o.material;
    if (Array.isArray(m) || m.map || m.transparent || m.visible === false) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!o.userData.smooth || !g.attributes.normal) g.computeVertexNormals();
    buckets[m.isMeshBasicMaterial ? 'glow' : 'lit'].push({ g, color: m.color, vc: m.vertexColors && g.attributes.color });
    done.push(o);
  });
  done.forEach(o => o.parent.remove(o));
  Object.keys(buckets).forEach(kind => {
    const list = buckets[kind];
    if (!list.length) return;
    let n = 0;
    list.forEach(e => { n += e.g.attributes.position.count; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let off = 0;
    list.forEach(e => {
      const c = e.g.attributes.position.count;
      pos.set(e.g.attributes.position.array.subarray(0, c * 3), off * 3);
      nor.set(e.g.attributes.normal.array.subarray(0, c * 3), off * 3);
      for (let i = 0; i < c; i++) {
        const k = (off + i) * 3;
        col[k] = e.color.r * (e.vc ? e.vc.getX(i) : 1);
        col[k + 1] = e.color.g * (e.vc ? e.vc.getY(i) : 1);
        col[k + 2] = e.color.b * (e.vc ? e.vc.getZ(i) : 1);
      }
      off += c;
      e.g.dispose();
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, kind === 'lit' ? litMat : glowMat);
    mesh.castShadow = kind === 'lit' && opts.cast !== false;
    mesh.receiveShadow = kind === 'lit';
    mesh.userData.baked = true;
    root.add(mesh);
  });
  return root;
}
