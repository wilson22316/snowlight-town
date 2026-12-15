// 鏡頭的數值
// 戶外只有一個鏡頭：角色一直可以操作，滾輪／雙指從角色背後一路拉到全鎮高空，遠近決定畫面上出現哪些東西
// view：
//   far／near：鏡頭離注視點超過 far 公尺算「拉遠」（出現地名標籤、情境卡、角色頭上的標記），拉近到 near 以內才算回來（中間留一段，不會在邊界上一閃一閃）
//   tiltNear／tiltFar：縮放時俯角跟著變：tiltNear 公尺以內是走路的俯角（config/movement.js 的 WALK.phi），tiltFar 公尺以外是 tiltFarPhi（越遠越往下看）
//   tiltRate：縮放時俯角往目標靠近的快慢（滾一格大約靠近多少）
//   idleSpin：拉遠後幾秒沒有操作，鏡頭開始慢慢繞著轉（一碰就停）；spinSpeed：轉的速度（OrbitControls 的 autoRotateSpeed）
//   walkTap：拉遠時點地面，離角色多遠以內是走過去；更遠就用聖誕老人雪橇傳送
//   recenterSeconds：按「回到我」或拉遠時一動角色，鏡頭飛回角色背後要幾秒
//   wheelZoom／pinchZoom：滾輪、雙指縮放的靈敏度（OrbitControls 的 zoomSpeed）；滾輪一格固定縮放一個比例，要夠大才拉得到全鎮
// zoomOut：「看全鎮」按鈕（或 B 鍵）從角色背後拉遠到哪裡
//   dist／phi：拉遠後離角色多遠、俯角（弧度，0 是正上方）　seconds：要幾秒
// wardrobe：打開「我的造型」時鏡頭轉到角色正面　dist／phi：距離、俯角（弧度）　seconds：飛過去要幾秒　turn：角色轉身要幾秒
// marker：拉遠時角色頭上的金色標記
//   color／rim／halo：金色、深色外框、光暈的顏色　lift：離角色頭頂多高　size／sizePerMeter／maxSize：大小跟著鏡頭距離放大（遠近看起來差不多大）
//   bob／bobSpeed：上下浮動的幅度與快慢　spin：轉的速度（弧度/秒）
export const cameraConfig = {
  view: { far: 46, near: 42, tiltNear: 12, tiltFar: 90, tiltFarPhi: 0.92, tiltRate: 2.4, idleSpin: 10, spinSpeed: 0.6, walkTap: 40, recenterSeconds: 0.9, wheelZoom: 2.6, pinchZoom: 0.9 },
  zoomOut: { dist: 62, phi: 0.92, seconds: 1.4 },
  wardrobe: { dist: 5.6, phi: 1.32, seconds: 0.7, turn: 0.5 },
  marker: { color: '#ffd257', rim: '#4a2208', halo: '#ffe9a0', lift: 1.2, size: 1, sizePerMeter: 0.04, maxSize: 9, bob: 0.25, bobSpeed: 2.4, spin: 1.6 },
}
