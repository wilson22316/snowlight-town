<script setup>
// 聖誕老人的回信：在 claude.ai 裡請 Claude 代筆（window.claude），不在就用郵局小精靈的範本
import { onMounted, onUnmounted, ref } from 'vue'
import { cannedReply, REPLY_NOTES, santaPrompt } from '../../data/letters.js'
import { useGameStore } from '../../stores/game.js'
import { useHudStore } from '../../stores/hud.js'

const props = defineProps({ letter: { type: Object, required: true } })
const game = useGameStore()
const hud = useHudStore()
const paper = ref(''), note = ref('')
const ac = new AbortController()
const wait = s => new Promise(r => setTimeout(r, s * 1000))

function useTemplate(why) {
  game.setReply(props.letter, cannedReply(props.letter), 'elf')
  paper.value = props.letter.reply
  note.value = why || REPLY_NOTES.elf
}

async function writeReply() {
  const letter = props.letter
  let sample = null
  try { sample = window.claude && window.claude.use ? await window.claude.use('sample') : null } catch (e) { sample = null }
  if (ac.signal.aborted) return
  if (!sample) { await wait(0.9); if (!ac.signal.aborted) useTemplate(); return }
  note.value = REPLY_NOTES.claude
  try {
    const r = await sample(santaPrompt(letter), { signal: ac.signal, modelTier: 'quick', cache: false, onText: ({ text }) => { if (!ac.signal.aborted) paper.value = text } })
    if (ac.signal.aborted) return
    game.setReply(letter, r.text.trim(), 'claude')
    paper.value = letter.reply
  } catch (e) {
    if (ac.signal.aborted) return
    useTemplate(e && e.code === 'rate_limited' ? '郵局現在太忙，晚點再寄一封看看。這封先用小精靈準備的範本。' : '')
  }
}

onMounted(() => {
  if (props.letter.reply) { paper.value = props.letter.reply; note.value = REPLY_NOTES[props.letter.by]; return }
  paper.value = '聖誕老人正戴上老花眼鏡讀你的信…'
  writeReply()
})
onUnmounted(() => ac.abort())
</script>

<template>
  <div class="paper">{{ paper }}</div>
  <p class="muted">{{ note }}</p>
  <div class="actions">
    <button class="btn gold" type="button" @click="hud.closeModal()">收好回信</button>
    <button class="btn" type="button" @click="hud.openModal('letter')">再寫一封</button>
  </div>
</template>
