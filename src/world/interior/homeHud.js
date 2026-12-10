// 室內操作列：按鈕的文字、狀態寫進 hud.home，介面照著畫；按下去由 homeAction(id) 回到這裡執行
import { ORNAMENTS } from '../../data/ornaments.js'
import { SPECIES } from '../../data/trees.js'
import { hud, state } from '../core/state.js'
import { toast } from '../ui.js'
import { walk } from '../walk/walker.js'
import { exitHome } from './doors.js'
import { clearOrnaments, hangRandom, home, toggleAllCandles, toggleTreeLights } from './home.js'
import { playDog, pokeCat } from './pets.js'
import { leaveByChimney, placeGift, santaCookie, santaVisit } from './santaVisit.js'

let confirmClear = false;
export function resetConfirmClear() { confirmClear = false; }

/* 按鈕 id → 要做的事 */
const HOME_ACTIONS = {
  placeGift: () => placeGift(),
  santaCookie: () => santaCookie(),
  leaveChimney: () => leaveByChimney(),
  confirmClear: () => { confirmClear = false; clearOrnaments(); toast('吊飾都收回盒子裡了。'); },
  cancelClear: () => { confirmClear = false; renderHomeHud(); },
  hangSix: () => hangRandom(6),
  candles: () => toggleAllCandles(),
  pokeCat: () => pokeCat(),
  playDog: () => playDog(),
  treeLights: () => toggleTreeLights(),
  askClear: () => { confirmClear = true; renderHomeHud(); },
  exit: () => exitHome(),
};
export function homeAction(id) {
  const fn = HOME_ACTIONS[id];
  if (fn) fn();
}
/* 選吊飾（介面的色票按鈕） */
export function selectOrnament(k) {
  const o = ORNAMENTS.find(v => v.k === k);
  if (!o) return;
  home.sel = o.k;
  renderHomeHud();
  toast(walk.room ? `選了「${o.name}」，走到聖誕樹旁邊掛上去。` : `選了「${o.name}」，點聖誕樹掛上去。`);
}
const btn = (id, label, cls = '', disabled = false) => ({ id, label, cls, disabled });

export function renderHomeHud() {
  if (state.mode !== 'inside' || (walk.room && walk.room.key !== 'home')) return;   // 在店裡不用
  const v = santaVisit;
  if (v.active) {
    hud.home = {
      title: v.target.variant.title,
      hint: v.placed < 3 ? `噓——大家睡著了。把禮物放到聖誕樹下（${v.placed}/3）。` : '三份禮物都放好了，從煙囪溜走吧。',
      palette: false,
      sel: home.sel,
      buttons: [
        btn('placeGift', '放下一份禮物', 'gold', v.busy || v.placed >= 3),
        btn('santaCookie', v.ate ? '餅乾吃過了' : '偷吃一塊餅乾', '', v.busy || v.ate),
        btn('leaveChimney', '爬回煙囪', 'primary', v.busy || v.placed < 3)
      ]
    };
    return;
  }
  const n = state.ornaments.length, lit = state.candles.filter(Boolean).length, sp = SPECIES[state.tree.species] || SPECIES.nordmann;
  const walking = !!walk.room;   // 走路時：走到東西旁邊互動，小貓小狗不用按鈕
  const base = { title: '我的家', hint: walking ? `${sp.name}上掛了 ${n} 個吊飾。選一種吊飾，走到聖誕樹旁邊互動，或直接點樹。` : `${sp.name}上掛了 ${n} 個吊飾，蠟燭亮著 ${lit}/6 支。選一種吊飾，再點聖誕樹。`, palette: true, sel: home.sel };
  if (confirmClear && n) {
    hud.home = { ...base, buttons: [btn('confirmClear', `確定拿掉這 ${n} 個吊飾`, 'primary'), btn('cancelClear', '先不要')] };
    return;
  }
  confirmClear = false;
  hud.home = {
    ...base,
    buttons: [
      btn('hangSix', '幫我掛 6 個', 'gold'),
      btn('candles', state.candles.every(Boolean) ? '吹熄蠟燭' : '點蠟燭'),
      btn('pokeCat', '戳小貓'),
      btn('playDog', '跟小狗玩'),
      btn('treeLights', state.treeLights ? '關彩燈' : '開彩燈'),
      btn('askClear', '清空吊飾', '', !n),
      btn('exit', '出門', 'primary')
    ].filter(b => !walking || (b.id !== 'pokeCat' && b.id !== 'playDog'))
  };
}
