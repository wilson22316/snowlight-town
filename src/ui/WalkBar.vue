<script setup>
// 步行時的操作列：左邊搖桿（觸控或小螢幕才有）、中間互動鈕與說明、右邊「跑」「跳」
import { computed } from 'vue'
import { useGameStore } from '../stores/game.js'
import { useHudStore } from '../stores/hud.js'
import JoyStick from './JoyStick.vue'
import PadButton from './PadButton.vue'

const game = useGameStore()
const hud = useHudStore()
const outfitLabel = computed(() => (game.outfit === 'santa' ? '換回旅人裝' : '換聖誕老人裝'))
</script>

<template>
  <div class="mode" id="walkHud">
    <div class="walkbar">
      <JoyStick v-show="hud.device.pads" />
      <div class="walk-center">
        <div class="walk-use"><button v-show="hud.use" class="btn gold" id="btnUse" type="button" @click="hud.command('walkUse')">{{ hud.use }}</button></div>
        <p v-show="!hud.device.touch" id="walkHint">{{ hud.device.pads ? '拖曳搖桿或點地面走路，走近東西會出現互動按鈕。' : 'WASD／方向鍵走路　Shift 跑　空白鍵跳　E 互動　Esc 結束' }}</p>
        <div class="actions">
          <button class="btn" id="btnWalkOutfit" type="button" @click="hud.command('toggleOutfit')">{{ outfitLabel }}</button>
          <button class="btn primary" id="btnWalkExit" type="button" @click="hud.command('walkEnd')">結束步行</button>
        </div>
      </div>
      <div v-show="hud.device.pads" class="pad pad-walk">
        <PadButton k="sink" label="跑">跑</PadButton>
        <PadButton k="rise" label="跳">跳</PadButton>
      </div>
    </div>
  </div>
</template>
