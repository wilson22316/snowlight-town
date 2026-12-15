// 介面可以叫 world 做的事（hud store 的 command(name, ...args) 會呼叫這裡）
// 介面不直接碰 three.js：要動到 3D 世界的操作一律列在這裡
import { sendLetter } from '../activities/letters.js'
import { endMission, flyToHouse, jumpDown, nearbyTarget, nearestTarget, startMission, toggleOutfit } from '../activities/mission.js'
import { startRide, stopRide } from '../activities/ride.js'
import { closeWardrobe, openWardrobe, setLook, setViewInset, turnAround } from '../activities/wardrobe.js'
import { save, state } from '../core/state.js'
import { V3 } from '../core/utils.js'
import { enterHome } from '../interior/doors.js'
import { leaveRoom } from '../interior/entrances.js'
import { homeAction, selectOrnament } from '../interior/homeHud.js'
import { openBakery, openHelp, openLetter, openLetterHistory, openMap, openTreeCard, toast } from '../ui.js'
import { drive, exitDrive, setAuto, startDrive } from '../vehicles/drive.js'
import { setStick, walkStickReset, walkUse } from '../walk/walk.js'
import { markActive, walkToggleView } from '../walk/walkCamera.js'
import { walk } from '../walk/walker.js'
import { cycleTreeLights } from '../zones/downtown/plaza.js'
import { farmTrees, takeTreeHome } from '../zones/farm.js'
import { danceGingerMen } from '../zones/gingerbread.js'
import { slidePenguins } from '../zones/island.js'
import { flyToIsland, suggestTree } from './areas.js'
import { moveCamera } from './camera.js'
import { input, resetInput } from './input.js'
import { drawMap, setMiniCanvas } from './map.js'
import { goToArea, teleportTo } from './modes.js'

/* 情境卡上的按鈕可以用的指令（data/places.js 的 actions.cmd） */
const CARD = {
  startMission: () => startMission(),
  enterHome: () => enterHome(),
  cycleTreeLights: () => cycleTreeLights(),
  openBakery: () => openBakery(),
  openLetter: () => openLetter(),
  openLetterHistory: () => openLetterHistory(),
  danceGingerMen: () => danceGingerMen(),
  startDrive: key => startDrive(key),
  suggestTree: () => openTreeCard(suggestTree()),
  startRide: key => startRide(key),
  slidePenguins: () => slidePenguins(),
  flyToIsland: () => flyToIsland(),
  teleportTo: key => teleportTo(key),
};

export const commands = {
  /* 地點列、地名標籤、地圖上的地名 */
  goToArea: key => goToArea(key),
  teleportTo: key => teleportTo(key),
  leaveRoom: () => leaveRoom(),
  /* 情境卡的按鈕 */
  runCard: (cmd, args = []) => { if (!state.busy && CARD[cmd]) CARD[cmd](...args); },
  /* 下方的聖誕老人與交通工具 */
  startRole: r => {
    if (state.busy) return;
    if (r === 'santa') startMission(); else startDrive(r);
  },
  /* 上方的系統鍵 */
  toggleSnow: () => { state.snow = !state.snow; save(); toast(state.snow ? '下雪了！' : '雪停了。'); },
  openMap: () => openMap(),
  openHelp: () => openHelp(),
  setMiniCanvas: c => setMiniCanvas(c),
  drawMap: c => drawMap(c),
  /* 駕駛列與送禮任務 */
  toggleAuto: () => { if (!state.busy) setAuto(!drive.auto); },
  toggleOutfit: () => toggleOutfit(),
  exitDrive: () => exitDrive(),
  jumpChimney: () => { const t = nearbyTarget(); if (t) jumpDown(t); },
  flyNext: () => { const t = nearestTarget(); if (t) flyToHouse(t); },
  quitMission: () => { if (state.busy) return; endMission(); toast('任務先暫停，想再玩就按「聖誕老人送禮」。'); },
  /* 遊樂設施 */
  stopRide: () => stopRide(),
  /* 步行列 */
  walkUse: () => walkUse(),
  walkView: () => walkToggleView(),   // 「看全鎮／回到我」
  openWardrobe: () => openWardrobe(),   // 「我的造型」
  setStick: (x, z) => { markActive(); setStick(x, z); },
  stickReset: () => walkStickReset(),
  /* 畫面上的方向鍵、跑、跳、升、降（key 是 input 的欄位） */
  setInput: (key, on) => { markActive(); if (key in input) input[key] = on; },
  resetInput: () => resetInput(),
  /* 室內操作列 */
  homeAction: id => homeAction(id),
  selectOrnament: k => selectOrnament(k),
  /* 視窗裡的操作 */
  sendLetter: letter => sendLetter(letter),
  setLook: look => setLook(look),   // 我的造型：整份造型 { slots, colors }
  turnAround: () => turnAround(),
  setViewInset: f => setViewInset(f),   // 面板蓋住畫面下方的比例
  closeWardrobe: () => closeWardrobe(),
  takeTree: idx => {
    const tr = farmTrees[idx];
    if (!tr) return;
    if (state.mode === 'world' && walk.look) { walk.free = true; moveCamera(V3(tr.x, 2, tr.z), 19, 1.14, -0.5, 0.9); }
    takeTreeHome(tr);
  },
};
