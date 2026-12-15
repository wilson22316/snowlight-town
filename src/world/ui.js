// world 要介面顯示東西時呼叫這裡：只寫進 hud store，畫面由 src/ui/ 的 Vue 元件負責
import { hud, state } from './core/state.js'
import { FARM_TREE_H } from './zones/farm.js'

export function toast(text) { hud.showToast(text); }

export function openBakery() { hud.openModal('bakery'); }
export function openLetter() { hud.openModal('letter'); }
export function openLetterHistory() { hud.openModal('letterHistory'); }
export function openReply(letter) { hud.openModal('reply', { letter }); }
export function openHelp() { hud.openModal('help'); }
export function openMissionDone() { hud.openModal('missionDone'); }
export function openWardrobeSheet() { hud.openModal('wardrobe'); }
export function openMap() {
  if (state.mode === 'inside' || state.busy) return;
  hud.openModal('map');
}
export function openTreeCard(tr) {
  if (!tr) { toast('今年的樹都被挑走了。'); return; }
  hud.openModal('tree', { idx: tr.idx, species: tr.species, height: FARM_TREE_H * tr.scale * 0.46 });
}
export const modalOpen = () => !!hud.modal;
