// 三種交通工具的駕駛數值（原檔的 VEH）
// max：最高速　off：離開道路時的最高速　rev：倒車最高速　acc／brake：加速與煞車　turn：轉向　drag：阻力
// cruise：自動巡遊速度　look：鏡頭往前看多遠　radius：碰撞半徑　dist／phi：跟拍鏡頭的距離與俯角
export const VEH = {
  car: { max: 17, off: 8, rev: 6, acc: 10, brake: 22, turn: 1.9, drag: 0.8, cruise: 11, look: 6, radius: 1.55, dist: 13, phi: 1.2 },
  sled: { max: 14, off: 14, rev: 4, acc: 8, brake: 14, turn: 1.65, drag: 0.7, cruise: 9, look: 7, radius: 1.35, dist: 16, phi: 1.14 },
  sleigh: { max: 24, off: 24, rev: 0, acc: 10, brake: 18, turn: 1.45, drag: 0.4, cruise: 14, look: 13, radius: 1.8, dist: 19, phi: 1.2 }
};

// 步行時停著的交通工具算成方塊擋路：[半寬, 半長, 中心往前偏移]
export const VEH_BOX = { car: [1.2, 2.2, 0], sled: [1.1, 4.1, 2.3], sleigh: [1.5, 4.7, 2.5] };
