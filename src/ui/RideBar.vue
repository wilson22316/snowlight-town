<script setup>
// 搭遊樂設施時：設施名稱與「下來」
import { useHudStore } from '../stores/hud.js'

const hud = useHudStore()
</script>

<template>
  <div class="mode" id="rideHud">
    <div class="ridebar"><p id="rideName">{{ hud.rideName }}</p><button class="btn primary" id="btnRideExit" type="button" @click="hud.command('stopRide')">下來</button></div>
  </div>
</template>
