<script setup>
// 上方：鎮名與目前位置，右邊是系統鍵（下雪、自動旋轉、地圖、說明）和小地圖
import { computed, onMounted, ref } from 'vue'
import { useGameStore } from '../stores/game.js'
import { useHudStore } from '../stores/hud.js'

const game = useGameStore()
const hud = useHudStore()
const mini = ref(null)
const spinShown = computed(() => game.mode === 'world' && !hud.walking)

// 小地圖由 world 每隔一段時間畫上去
onMounted(() => hud.command('setMiniCanvas', mini.value))
</script>

<template>
  <div class="top">
    <div class="brand">
      <h1>雪光聖誕小鎮</h1>
      <p id="where">{{ hud.where }}</p>
    </div>
    <div class="sys">
      <div class="sys-row">
        <button class="btn" id="btnSnow" type="button" :aria-pressed="String(game.snow)" aria-label="下雪開關" @click="hud.command('toggleSnow')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/></svg>
          <span id="snowText">{{ game.snow ? '下雪中' : '沒下雪' }}</span>
        </button>
        <button v-show="spinShown" class="btn" id="btnSpin" type="button" :aria-pressed="String(hud.spin)" aria-label="自動旋轉" @click="hud.command('toggleSpin')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>
          <span>自動旋轉</span>
        </button>
        <button v-show="game.mode !== 'inside'" class="btn" id="btnMap" type="button" aria-label="地圖" @click="hud.command('openMap')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20zM9 4v13.5M15 6.5V20"/></svg>
          <span>地圖</span>
        </button>
        <button class="btn icon-only" id="btnHelp" type="button" aria-label="操作說明" @click="hud.command('openHelp')">?</button>
      </div>
      <button v-show="game.mode !== 'inside' && game.mode !== 'ride'" class="mini" id="miniBtn" type="button" aria-label="打開大地圖" @click="hud.command('openMap')"><canvas id="mini" ref="mini" width="336" height="276"></canvas></button>
    </div>
  </div>
</template>
