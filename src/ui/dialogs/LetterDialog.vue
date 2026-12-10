<script setup>
// 寫信給聖誕老人：檢查名字和內容，投進郵筒後交給 world 播寄信動畫
import { ref } from 'vue'
import { useGameStore } from '../../stores/game.js'
import { useHudStore } from '../../stores/hud.js'

const game = useGameStore()
const hud = useHudStore()
const name = ref(''), wish = ref(''), body = ref(''), err = ref('')
const nameEl = ref(null), wishEl = ref(null)

function submit() {
  const letter = { name: name.value.trim(), wish: wish.value.trim(), body: body.value.trim(), reply: '', by: '' }
  if (!letter.name) { err.value = '請寫上你的名字，聖誕老人才知道回給誰。'; nameEl.value.focus(); return }
  if (!letter.wish && !letter.body) { err.value = '寫一個願望，或跟聖誕老人說句話吧。'; wishEl.value.focus(); return }
  hud.command('sendLetter', letter)
}
</script>

<template>
  <form class="paper-form" novalidate @input="err = ''" @submit.prevent="submit">
    <label>你的名字<input id="letterName" ref="nameEl" v-model="name" class="field" maxlength="20" placeholder="例如：小雪"></label>
    <label>今年的聖誕願望<input id="letterWish" ref="wishEl" v-model="wish" class="field" maxlength="60" placeholder="一個願望就好"></label>
    <label>想對聖誕老人說的話<textarea id="letterBody" v-model="body" class="field" maxlength="500" placeholder="今年過得怎麼樣？"></textarea></label>
    <p class="err" role="alert">{{ err }}</p>
    <div class="actions">
      <button class="btn primary" type="submit">投進郵筒</button>
      <button v-if="game.letters.length" class="btn" type="button" @click="hud.openModal('letterHistory')">讀回信（{{ game.letters.length }}）</button>
    </div>
  </form>
</template>
