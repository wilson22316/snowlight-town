<script setup>
// 開車、駕雪橇時的操作列：送禮任務卡、左右轉、自動駕駛／換裝／下車、前進後退（飛天雪橇多了升降）
import { computed } from 'vue'
import { useGameStore } from '../stores/game.js'
import { useHudStore } from '../stores/hud.js'
import PadButton from './PadButton.vue'

const game = useGameStore()
const hud = useHudStore()
const flying = computed(() => hud.drive.key === 'sleigh')
const outfitLabel = computed(() => (game.outfit === 'santa' ? '換回我的造型' : '換聖誕老人裝'))
</script>

<template>
  <div class="mode" id="driveHud">
    <section v-show="hud.mission.on" class="card mission" id="missionBox">
      <h2>聖誕老人送禮任務</h2>
      <p id="missionText">{{ hud.mission.text }}</p>
      <div class="actions">
        <button v-show="hud.mission.canJump" class="btn gold" id="btnJump" type="button" @click="hud.command('jumpChimney')">跳進煙囪</button>
        <button class="btn primary" id="btnFlyNext" type="button" @click="hud.command('flyNext')">自動飛到下一戶</button>
        <button class="btn" id="btnQuitMission" type="button" @click="hud.command('quitMission')">結束任務</button>
      </div>
    </section>
    <div class="drivebar">
      <div class="pad pad-left">
        <PadButton k="left" label="左轉">◀</PadButton>
        <PadButton k="right" label="右轉">▶</PadButton>
      </div>
      <div class="drive-center">
        <p id="vehName">{{ hud.drive.name }}</p>
        <div class="actions">
          <button class="btn" id="btnAuto" type="button" :aria-pressed="String(hud.drive.auto)" @click="hud.command('toggleAuto')">{{ hud.drive.auto ? '自動駕駛中' : '自動駕駛' }}</button>
          <button class="btn" id="btnOutfit" type="button" @click="hud.command('toggleOutfit')">{{ outfitLabel }}</button>
          <button class="btn primary" id="btnExit" type="button" @click="hud.command('exitDrive')">{{ hud.drive.key === 'car' ? '下車' : '下雪橇' }}</button>
        </div>
      </div>
      <div class="pad pad-right" :class="{ flying }" id="padRight">
        <PadButton k="up" label="前進">▲</PadButton>
        <PadButton k="down" label="煞車或倒車">▼</PadButton>
        <PadButton v-show="flying" k="rise" label="上升">升</PadButton>
        <PadButton v-show="flying" k="sink" label="下降">降</PadButton>
      </div>
    </div>
  </div>
</template>
