// 鏡頭的數值
// birdsEye：從人物視角拉遠成鳥瞰
//   dist／phi：升上去之後離角色多遠、俯角（弧度，0 是正上方）　seconds：升上去要幾秒
//   pullTicks：人物視角已經拉到最遠時，再往外滾幾格滾輪就變成鳥瞰
// marker：鳥瞰時角色頭上的金色標記
//   color／rim／halo：金色、深色外框、光暈的顏色　lift：離角色頭頂多高　size／sizePerMeter／maxSize：大小跟著鏡頭距離放大（遠近看起來差不多大）
//   bob／bobSpeed：上下浮動的幅度與快慢　spin：轉的速度（弧度/秒）
export const cameraConfig = {
  birdsEye: { dist: 62, phi: 0.92, seconds: 1.4, pullTicks: 2 },
  marker: { color: '#ffd257', rim: '#4a2208', halo: '#ffe9a0', lift: 1.2, size: 1, sizePerMeter: 0.04, maxSize: 9, bob: 0.25, bobSpeed: 2.4, spin: 1.6 },
}
