// 寄信給聖誕老人：鏡頭飛到郵局、信封飛進郵筒、小精靈收信，然後打開回信（信的內容由介面的信紙視窗交進來）
import { AREAS } from '../control/areas.js'
import { moveCamera } from '../control/camera.js'
import { selectArea } from '../control/modes.js'
import { hud, state } from '../core/state.js'
import { wait } from '../core/tween.js'
import { V3 } from '../core/utils.js'
import { openReply, toast } from '../ui.js'
import { walk } from '../walk/walker.js'
import { deliverLetterAnimation } from '../zones/downtown/postOffice.js'

export async function sendLetter(letter) {
  hud.closeModal();
  state.letters.push(letter);
  letter = state.letters[state.letters.length - 1];   // 之後寫回信改的是 store 裡的那一封
  if (state.mode === 'world' && walk.look) {   // 拉遠看的時候鏡頭飛到郵局；走路時鏡頭留在角色身邊
    const a = AREAS.find(v => v.key === 'post');
    selectArea('post');
    walk.free = true;
    moveCamera(V3(...a.target), a.dist, a.phi, a.theta, 1.1);
    await wait(1.15);
  }
  toast('信飛進郵筒了！小精靈正在跑去收信。');
  deliverLetterAnimation();
  await wait(3.1);
  openReply(letter);
}
