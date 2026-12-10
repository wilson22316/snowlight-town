<script setup>
// 一打開時的載入畫面：蓋好小鎮後淡出，0.7 秒後移除
import { ref, watch } from 'vue'
import { useHudStore } from '../stores/hud.js'

const hud = useHudStore()
const shown = ref(true)
watch(() => hud.loading, v => { if (!v) setTimeout(() => { shown.value = false }, 700) })
</script>

<template>
  <div v-if="shown" id="loading" :class="{ done: !hud.loading }"><strong>雪光聖誕小鎮</strong><span id="loadText">{{ hud.loadText }}</span></div>
</template>
