// 走進屋裡的數值（我的家、市中心的店）
// scale：屋裡的東西做得比戶外大，角色在屋裡放大這麼多倍（走路速度、碰撞半徑、互動距離跟著放大）
// camera：屋裡的鏡頭像娃娃屋，從沒有牆的正面斜看下來，跟著角色移動
//   dist／phi：離角色多遠、俯角（弧度，0 是正上方）　y：看角色身上多高的地方　follow：跟上角色的快慢
//   edge：鏡頭左右最多跟到離側牆多近（角色走到牆邊時鏡頭不再跟，房間留在畫面中間）
//   portraitDist／portraitPhi：直的手機畫面用的距離和俯角（看得更正上方，地板才填得滿畫面）
//   min／max：滾輪或雙指能縮放的距離　minPolar／maxPolar：能上下轉的範圍　azimuth：左右最多轉幾弧度
// door：門
//   range：走到門前多遠門就打開（公尺）　wide：門左右多寬的範圍內才會開
//   speed：開關的快慢（每秒走完幾趟）　angle：開到多大（弧度）
export const roomConfig = {
  scale: 1.32,
  camera: { dist: 16.5, phi: 1.0, portraitDist: 19, portraitPhi: 0.72, y: 1.3, follow: 6, edge: 5, min: 7, max: 26, minPolar: 0.5, maxPolar: 1.35, azimuth: 0.7 },
  door: { range: 3.4, wide: 2.2, speed: 2.4, angle: 1.35 },
}
