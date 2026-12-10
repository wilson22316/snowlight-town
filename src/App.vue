<script setup>
// 介面的最外層：版面跟原檔一樣（標籤、對話泡泡、提示、HUD、黑幕、視窗、載入畫面），各區塊交給 src/ui/ 的元件
import { useGameStore } from './stores/game.js'
import { useHudStore } from './stores/hud.js'
import DriveBar from './ui/DriveBar.vue'
import HomeBar from './ui/HomeBar.vue'
import HoverTip from './ui/HoverTip.vue'
import LoadingScreen from './ui/LoadingScreen.vue'
import ModalSheet from './ui/ModalSheet.vue'
import PlaceLabels from './ui/PlaceLabels.vue'
import RideBar from './ui/RideBar.vue'
import SpeechBubbles from './ui/SpeechBubbles.vue'
import ToastMessage from './ui/ToastMessage.vue'
import TopBar from './ui/TopBar.vue'
import WalkBar from './ui/WalkBar.vue'
import WorldBar from './ui/WorldBar.vue'

const game = useGameStore()
const hud = useHudStore()
</script>

<template>
  <PlaceLabels />
  <SpeechBubbles />
  <HoverTip />

  <div class="hud" id="hud">
    <TopBar />
    <ToastMessage />
    <div class="bottom">
      <WorldBar v-show="game.mode === 'world' && !hud.walking" />
      <DriveBar v-show="game.mode === 'drive'" />
      <WalkBar v-show="hud.walking" />
      <RideBar v-show="game.mode === 'ride'" />
      <HomeBar v-if="game.mode === 'inside' && !hud.walking" />
    </div>
  </div>

  <div id="fade" :class="{ on: hud.fade }"></div>
  <ModalSheet />
  <LoadingScreen />
</template>
