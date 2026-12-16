// 3D 世界的入口：建好整個小鎮、主迴圈。由 main.js 呼叫 createWorld，傳入畫布要放的容器與 store
import { cameraConfig } from '../config/camera.js'
import { renderConfig } from '../config/render.js'
import { stepMission } from './activities/mission.js'
import { stepRide } from './activities/ride.js'
import { bake } from './build/bake.js'
import { grp } from './build/shapes.js'
import { refreshSigns } from './build/textures.js'
import { applyLens, camMove, clampTarget, moveCamera, portraitScale, setOutsideLimits, stepCameraMove, viewSize } from './control/camera.js'
import { commands } from './control/commands.js'
import { loadAnimals } from './characters/animalModels.js'
import { loadCharacters } from './characters/wardrobe.js'
import { bindKeys } from './control/input.js'
import { stepLabels } from './control/labels.js'
import { stepMini } from './control/map.js'
import { detectArea, selectArea, setMode } from './control/modes.js'
import { bindPointer } from './control/pointer.js'
import { activeScene, camera, controls, renderer, scene, setStage } from './core/stage.js'
import { bindState, hud, state } from './core/state.js'
import { OrbitControls, THREE } from './core/three.js'
import { stepTweens } from './core/tween.js'
import { insideUpdaters, worldUpdaters } from './core/updaters.js'
import { REDUCED, SMALL, TOUCH, V3 } from './core/utils.js'
import { stepBubbles } from './effects/bubbles.js'
import { stepParticles } from './effects/particles.js'
import { buildSnow, stepSnow } from './effects/snow.js'
import { stepDoors } from './interior/entrances.js'
import { buildPets } from './interior/pets.js'
import { buildInterior } from './interior/room.js'
import { buildShopRoom } from './interior/shopRoom.js'
import { arrivalLocked, buildTeleport, stepArrival } from './teleport/arrival.js'
import { buildForest } from './terrain/forest.js'
import { buildLandmass, buildRoads, buildSea } from './terrain/ground.js'
import { buildRoutes, coastR } from './terrain/layout.js'
import { aimMoon, buildLights, buildSky, sky } from './terrain/sky.js'
import { drive, stepDrive } from './vehicles/drive.js'
import { animateVehicle, buildVehicles, vehicles } from './vehicles/vehicles.js'
import { buildHeadMarker, stepHeadMarker } from './walk/marker.js'
import { SPAWNS, stepWalk, walkParkAt } from './walk/walk.js'
import { afterControls, walkLimits, watchControls } from './walk/walkCamera.js'
import { PADS, walk } from './walk/walker.js'
import { buildBakery } from './zones/downtown/bakery.js'
import { buildPlazaLife, buildPlazaTree } from './zones/downtown/plaza.js'
import { buildPostOffice } from './zones/downtown/postOffice.js'
import { buildShops } from './zones/downtown/shops.js'
import { applyPickedTree, buildFarm } from './zones/farm.js'
import { buildGingerbread } from './zones/gingerbread.js'
import { buildIsland } from './zones/island.js'
import { buildLake } from './zones/lake.js'
import { buildPark } from './zones/park.js'
import { buildResidential } from './zones/residential.js'
import { buildSki } from './zones/ski.js'

let pixelRatio = 1;
let container = null;
export function measure() {
  viewSize.w = Math.max(1, container.clientWidth);
  viewSize.h = Math.max(1, container.clientHeight);
  hud.view = { w: viewSize.w, h: viewSize.h };
  renderer.setSize(viewSize.w, viewSize.h, false);
  applyLens();
}
function buildEverything(stageEl, renderer) {
  pixelRatio = Math.min(window.devicePixelRatio || 1, SMALL ? renderConfig.pixelRatioSmall : renderConfig.pixelRatio);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = renderConfig.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stageEl.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 1, 1300);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, autoRotateSpeed: 0.6, screenSpacePanning: false, zoomSpeed: cameraConfig.view.pinchZoom });
  setStage({ scene, renderer, camera, controls });
  measure();

  buildRoutes();
  buildSky();
  buildLights();
  buildSea();
  buildRoads();
  const town = grp(scene);
  buildPlazaTree(town);
  buildPlazaLife(town);
  buildShops(town);
  buildBakery(town);
  buildPostOffice(town);
  bake(town);
  buildGingerbread();
  buildResidential();
  buildLake();
  buildFarm();
  buildSki();
  buildPark();
  buildIsland();
  buildLandmass(0, 0, coastR, 48, 160);   // 地面最後蓋，才吃得到各區的燈光反射
  buildForest();
  applyPickedTree();
  buildVehicles();
  buildInterior();
  buildPets();
  buildSnow();
  bindPointer();
  bindKeys();
  refreshSigns();
  /* 以下不是原檔的：都在所有建模之後，不會影響固定種子亂數蓋出來的樣子 */
  buildTeleport();
  buildHeadMarker();
  watchControls();
  walkParkAt(...SPAWNS.downtown, Math.PI);   // 角色一開始就站在聖誕樹廣場，面向聖誕樹
  buildShopRoom();
}

const loop = { last: 0, t: 0, area: 0, frames: 0, sum: 0 };
const rideFocus = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.max(0, (now - loop.last) / 1000);
  loop.last = now;
  const dt = Math.min(raw, 0.05);
  loop.t += dt;
  const t = loop.t;
  stepTweens(dt);
  const inside = state.mode === 'inside';
  (inside ? insideUpdaters : worldUpdaters).forEach(f => f(dt, t));
  Object.values(vehicles).forEach(v => animateVehicle(v, dt, t));
  if (state.mode === 'drive') {
    stepDrive(dt, t);
    stepMission(dt);
    if (state.mode === 'drive') controls.update();
  } else if (state.mode === 'ride') {
    stepRide();
  } else {
    if (!inside) stepCameraMove(dt);
    if (walk.on && (state.mode === 'world' || walk.room) && !arrivalLocked()) stepWalk(dt, t);   // 傳送動畫演完才交還角色
    stepDoors(dt);
    controls.update();
    if (state.mode === 'world') {
      clampTarget();
      loop.area -= dt;
      if (!camMove && loop.area <= 0) { loop.area = 0.25; detectArea(); }
    }
    afterControls(dt);   // 戶外的鏡頭：拉遠了沒有、閒置時自動旋轉（平移、縮放在 watchControls 裡處理）
  }
  if (state.mode !== 'inside') {
    stepArrival(dt, t);
    stepHeadMarker(dt, t);
    sky.position.copy(camera.position);
    let focus = controls.target, dist = camera.position.distanceTo(controls.target);
    if (state.mode === 'ride') { camera.getWorldDirection(rideFocus).multiplyScalar(18).add(camera.position); focus = rideFocus; dist = 36; }
    aimMoon(focus.x, focus.z);
    stepSnow(dt, t, focus, dist);
  }
  stepParticles(dt);
  renderer.render(activeScene, camera);
  stepBubbles(dt, viewSize.w, viewSize.h);
  stepLabels();
  stepMini(dt);
  /* 太吃力的裝置自動降解析度 */
  if (t > 4) {
    loop.frames++; loop.sum += Math.min(raw, 0.1);
    if (loop.frames >= 90) {
      if (loop.sum / loop.frames > 0.031 && pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio - 0.25); renderer.setPixelRatio(pixelRatio); measure(); }
      loop.frames = 0; loop.sum = 0;
    }
  }
}

/**
 * 建立 3D 世界
 * @param {object} o
 * @param {HTMLElement} o.container 畫布大小跟著它（整個畫面）
 * @param {HTMLElement} o.stage 畫布放進這裡
 * @param {{ game: object, hud: object }} o.stores Pinia 的 game 與 hud store
 * @returns {{ commands: object, debug: object }} commands 交給 hud store，介面的操作都走它
 */
export function createWorld(o) {
  container = o.container;
  bindState(o.stores);
  hud.device = { touch: TOUCH, pads: PADS };
  const note = text => { hud.loadText = text; };
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    note('這個瀏覽器無法啟動 3D 繪圖（WebGL）。請改用新版的 Chrome、Edge、Safari 或 Firefox。');
    return { commands, debug: {} };
  }
  state.loadSaved();
  const charactersReady = Promise.all([loadCharacters(state.look), loadAnimals()]);   // 人物（玩家與聖誕老人）和動物的模型要先載入，才能蓋小鎮（失敗就用程式生成的）
  setTimeout(() => charactersReady.then(() => {
    try { buildEverything(o.stage, renderer); } catch (e) { console.error(e); note('蓋小鎮的時候出錯了：' + e.message); return; }
    setOutsideLimits('world');
    walkLimits();
    setMode('world');
    selectArea('town');
    controls.target.set(6, 0, 2);
    if (REDUCED) {
      camera.position.setFromSphericalCoords(Math.min(235, 165 * portraitScale()), 0.82, 0).add(controls.target);
    } else {
      camera.position.setFromSphericalCoords(230, 0.5, -0.95).add(controls.target);
      controls.update();
      moveCamera(V3(6, 0, 2), 165, 0.82, 0, 3.4);
    }
    controls.update();
    if (window.ResizeObserver) new ResizeObserver(measure).observe(container);
    else window.addEventListener('resize', measure);
    requestAnimationFrame(now => {
      loop.last = now;
      frame(now);
      hud.loading = false;   // 載入畫面淡出（介面負責動畫）
    });
  }), 40);
  const applyRender = () => { renderer.toneMappingExposure = renderConfig.exposure; };   // 開發面板改了繪製數值時呼叫
  return { commands, debug: { get scene() { return scene; }, get camera() { return camera; }, get controls() { return controls; }, walk, drive, vehicles, applyRender } };
}
