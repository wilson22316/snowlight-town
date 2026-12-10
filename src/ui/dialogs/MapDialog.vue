<script setup>
// 小鎮地圖：底圖和位置記號由 world 畫（drawMap），地名按鈕點了就飛過去或走過去
import { onMounted, ref } from 'vue'
import { MAP, PLACES } from '../../data/places.js'
import { useHudStore } from '../../stores/hud.js'

const hud = useHudStore()
const canvas = ref(null)
const pins = PLACES.filter(p => p.pin).map(p => ({ key: p.key, name: p.chip, left: `${((p.pin[0] - MAP.x0) / MAP.w) * 100}%`, top: `${((p.pin[1] - MAP.z0) / MAP.h) * 100}%` }))
onMounted(() => hud.command('drawMap', canvas.value))
function go(key) { hud.closeModal(); hud.command('goToArea', key) }
</script>

<template>
  <div class="map-wrap">
    <canvas ref="canvas" :width="MAP.w * 4" :height="MAP.h * 4"></canvas>
    <button v-for="p in pins" :key="p.key" class="pin" type="button" :style="{ left: p.left, top: p.top }" @click="go(p.key)">{{ p.name }}</button>
  </div>
  <p class="muted">{{ hud.walking ? '點地名就直接走到那裡（小島要搭雪橇）。' : '點地名飛過去。' }}綠色箭頭是你現在的位置；紅、灰、棕色圓點是三台交通工具。</p>
</template>
