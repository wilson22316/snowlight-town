// 狀態：Pinia 的 game store（stores/game.js）與 hud store（stores/hud.js）。world 不能 import Pinia，所以由 main.js 交進來

/** 遊戲狀態與存檔（mode、busy、snow、tree…） */
export let state = null;
/** 畫面上要顯示的東西（位置文字、操作列、標籤、視窗…） */
export let hud = null;

export function bindState(stores) {
  state = stores.game;
  hud = stores.hud;
}

/** 存檔（存哪些欄位由 game store 決定） */
export function save() { state.save(); }
