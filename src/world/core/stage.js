// 舞台：場景、繪圖器、鏡頭、鏡頭控制，以及目前畫在畫面上的場景（戶外或室內）

export let scene = null, renderer = null, camera = null, controls = null;
export let activeScene = null;

/** 一打開時建立好舞台之後呼叫一次 */
export function setStage(o) {
  ({ scene, renderer, camera, controls } = o);
  activeScene = scene;
}
/** 進屋、出門時換要畫的場景 */
export function setActiveScene(s) { activeScene = s; }
