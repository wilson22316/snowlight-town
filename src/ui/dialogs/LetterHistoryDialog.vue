<script setup>
// 我的回信：列出寄過的信，點了打開回信
import { computed } from 'vue'
import { useGameStore } from '../../stores/game.js'
import { useHudStore } from '../../stores/hud.js'

const game = useGameStore()
const hud = useHudStore()
const rows = computed(() => game.letters.map((l, i) => ({ l, i })).reverse())
</script>

<template>
  <template v-if="!game.letters.length">
    <p>還沒有回信。先寫一封給聖誕老人吧。</p>
    <div class="actions"><button class="btn gold" type="button" @click="hud.openModal('letter')">寫信</button></div>
  </template>
  <template v-else>
    <p class="muted">回信只保留到你離開這個頁面為止。</p>
    <div class="actions"><button v-for="{ l, i } in rows" :key="i" class="btn" type="button" @click="hud.openModal('reply', { letter: l })">第 {{ i + 1 }} 封：給{{ l.name }}</button></div>
  </template>
</template>
