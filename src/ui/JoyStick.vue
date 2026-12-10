<script setup>
// 手機搖桿：拖曳的方向交給 world（x 往右、z 往前），推不到一點點當作沒推
import { ref, watch } from 'vue'
import { useHudStore } from '../stores/hud.js'

const hud = useHudStore()
const base = ref(null)
const kx = ref(0)
const ky = ref(0)
let stickId = null
let cx = 0, cy = 0, R = 1

function move(e) {
  let dx = e.clientX - cx, dy = e.clientY - cy
  const l = Math.hypot(dx, dy)
  if (l > R) { dx *= R / l; dy *= R / l }
  kx.value = dx
  ky.value = dy
  if (Math.min(1, l / R) < 0.14) { hud.command('setStick', 0, 0); return }
  hud.command('setStick', dx / R, -dy / R)
}
function reset() {
  stickId = null
  kx.value = 0
  ky.value = 0
}
function down(e) {
  e.preventDefault()
  stickId = e.pointerId
  try { base.value.setPointerCapture(e.pointerId) } catch (err) { /* 合成事件沒有 capture */ }
  const r = base.value.getBoundingClientRect()
  cx = r.left + r.width / 2; cy = r.top + r.height / 2; R = r.width / 2 - 14
  move(e)
}
function up(e) {
  if (e.pointerId !== stickId) return
  reset()
  hud.command('stickReset')
}
// world 清空按鍵時（開視窗、上車…）搖桿也回到中間
watch(() => hud.inputReset, reset)
</script>

<template>
  <div ref="base" class="stick" id="stick" role="group" aria-label="移動搖桿" @pointerdown="down" @pointermove="e => e.pointerId === stickId && move(e)" @pointerup="up" @pointercancel="up" @lostpointercapture="up" @contextmenu.prevent>
    <i id="stickKnob" :style="{ '--kx': `${kx.toFixed(1)}px`, '--ky': `${ky.toFixed(1)}px` }"></i>
  </div>
</template>
