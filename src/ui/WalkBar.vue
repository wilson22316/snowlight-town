<script setup>
// 戶外和走進屋裡的操作列（只有這一套）：左邊搖桿（觸控或小螢幕才有）、中間互動鈕與說明、右邊「跑」「跳」
// 拉遠看的時候（hud.look）上面多出情境卡、聖誕老人與交通工具、地點列，中間換成「回到我」；手機收起搖桿和按鈕，畫面留給小鎮
// 在我的家裡，中間換成布置聖誕樹的面板；在店裡，「看全鎮」換成「出門」
import { computed } from 'vue'
import { useGameStore } from '../stores/game.js'
import { useHudStore } from '../stores/hud.js'
import HomeBar from './HomeBar.vue'
import JoyStick from './JoyStick.vue'
import PadButton from './PadButton.vue'
import WorldBar from './WorldBar.vue'

const game = useGameStore()
const hud = useHudStore()
const looking = computed(() => hud.look && !hud.room)
const pads = computed(() => hud.device.pads && !looking.value)
const outfitLabel = computed(() => (game.outfit === 'santa' ? '換回我的造型' : '換聖誕老人裝'))
const hint = computed(() => {
  if (hud.device.pads) return hud.room ? '拖曳搖桿或點地板走路，走到門口就出門。' : '拖曳搖桿或點地面走路，走近東西會出現互動按鈕。'
  return hud.room ? 'WASD／方向鍵走路　Shift 跑　E 互動　走到門口或 Esc 出門' : 'WASD／方向鍵走路　Shift 跑　空白鍵跳　E 互動　滾輪拉遠看全鎮'
})
</script>

<template>
  <div class="mode" id="walkHud">
    <WorldBar v-if="looking" />
    <div class="walkbar">
      <JoyStick v-show="pads" />
      <div class="walk-center">
        <div v-if="!looking" class="walk-use"><button v-show="hud.use" class="btn gold" id="btnUse" type="button" @click="hud.command('walkUse')">{{ hud.use }}</button></div>
        <HomeBar v-if="hud.room === 'home'" />
        <div v-else-if="looking" class="actions">
          <button class="btn gold" id="btnRecenter" type="button" @click="hud.command('walkView')">回到我</button>
        </div>
        <template v-else>
          <p v-show="!hud.device.touch" id="walkHint">{{ hint }}</p>
          <div class="actions">
            <button class="btn" id="btnWardrobe" type="button" @click="hud.command('openWardrobe')">我的造型</button>
            <button class="btn" id="btnWalkOutfit" type="button" @click="hud.command('toggleOutfit')">{{ outfitLabel }}</button>
            <button v-if="hud.room" class="btn primary" id="btnRoomExit" type="button" @click="hud.command('leaveRoom')">出門</button>
            <button v-else class="btn primary" id="btnZoomOut" type="button" @click="hud.command('walkView')">看全鎮</button>
          </div>
        </template>
      </div>
      <div v-show="pads" class="pad pad-walk">
        <PadButton k="sink" label="跑">跑</PadButton>
        <PadButton k="rise" label="跳">跳</PadButton>
      </div>
    </div>
  </div>
</template>
