<script setup>
// 人物視角的操作列：左邊搖桿（觸控或小螢幕才有）、中間互動鈕與說明、右邊「跑」「跳」
// 在我的家裡，中間換成布置聖誕樹的面板；在店裡，「鳥瞰」換成「出門」
import { computed } from 'vue'
import { useGameStore } from '../stores/game.js'
import { useHudStore } from '../stores/hud.js'
import HomeBar from './HomeBar.vue'
import JoyStick from './JoyStick.vue'
import PadButton from './PadButton.vue'

const game = useGameStore()
const hud = useHudStore()
const outfitLabel = computed(() => (game.outfit === 'santa' ? '換回旅人裝' : '換聖誕老人裝'))
const hint = computed(() => {
  if (hud.device.pads) return hud.room ? '拖曳搖桿或點地板走路，走到門口就出門。' : '拖曳搖桿或點地面走路，走近東西會出現互動按鈕。'
  return hud.room ? 'WASD／方向鍵走路　Shift 跑　E 互動　走到門口或 Esc 出門' : 'WASD／方向鍵走路　Shift 跑　空白鍵跳　E 互動　B 鳥瞰'
})
</script>

<template>
  <div class="mode" id="walkHud">
    <div class="walkbar">
      <JoyStick v-show="hud.device.pads" />
      <div class="walk-center">
        <div class="walk-use"><button v-show="hud.use" class="btn gold" id="btnUse" type="button" @click="hud.command('walkUse')">{{ hud.use }}</button></div>
        <HomeBar v-if="hud.room === 'home'" />
        <template v-else>
          <p v-show="!hud.device.touch" id="walkHint">{{ hint }}</p>
          <div class="actions">
            <button class="btn" id="btnWalkOutfit" type="button" @click="hud.command('toggleOutfit')">{{ outfitLabel }}</button>
            <button v-if="hud.room" class="btn primary" id="btnRoomExit" type="button" @click="hud.command('leaveRoom')">出門</button>
            <button v-else class="btn primary" id="btnWalkExit" type="button" @click="hud.command('walkEnd')">鳥瞰</button>
          </div>
        </template>
      </div>
      <div v-show="hud.device.pads" class="pad pad-walk">
        <PadButton k="sink" label="跑">跑</PadButton>
        <PadButton k="rise" label="跳">跳</PadButton>
      </div>
    </div>
  </div>
</template>
