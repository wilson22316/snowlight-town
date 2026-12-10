<script setup>
// 送禮任務完成
import { useHudStore } from '../../stores/hud.js'

const hud = useHudStore()
function toTown() { hud.closeModal(); hud.command('goToArea', 'town') }
</script>

<template>
  <p>呵呵呵！六戶人家的禮物都在天亮前送到了。</p>
  <p class="muted">想再玩一次，回到地面後按「聖誕老人送禮」就會重新開始。</p>
  <div class="actions">
    <button class="btn gold" type="button" @click="hud.closeModal()">繼續兜風</button>
    <button class="btn" type="button" @click="toTown">回到全鎮</button>
  </div>
</template>
