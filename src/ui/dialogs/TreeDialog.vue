<script setup>
// 挑聖誕樹：畫一張樹的小圖，選好就交給 world 把樹送回家
import { onMounted, ref } from 'vue'
import { SPECIES } from '../../data/trees.js'
import { useHudStore } from '../../stores/hud.js'

const props = defineProps({ idx: Number, species: String, height: Number })
const hud = useHudStore()
const sp = SPECIES[props.species]
const canvas = ref(null)

function drawTreeIcon(ctx) {
  ctx.fillStyle = '#6d4a30'; ctx.fillRect(80, 180, 16, 34)
  sp.tiers.forEach(([r, h, b], i) => {
    const base = 196 - (b - 0.13) * 206, top = base - h * 206, w = r * 200
    ctx.fillStyle = i % 2 ? sp.c2 : sp.c
    ctx.beginPath(); ctx.moveTo(88 - w, base); ctx.lineTo(88, top); ctx.lineTo(88 + w, base); ctx.quadraticCurveTo(88, base + 12, 88 - w, base); ctx.fill()
    ctx.fillStyle = '#eef3ff'
    ctx.beginPath(); ctx.moveTo(88 - w * 0.38, top + (base - top) * 0.38); ctx.lineTo(88, top); ctx.lineTo(88 + w * 0.38, top + (base - top) * 0.38); ctx.quadraticCurveTo(88, top + (base - top) * 0.28, 88 - w * 0.38, top + (base - top) * 0.38); ctx.fill()
  })
}
onMounted(() => drawTreeIcon(canvas.value.getContext('2d')))
function take() { hud.closeModal(); hud.command('takeTree', props.idx) }
</script>

<template>
  <div class="tree-card">
    <canvas ref="canvas" width="176" height="224"></canvas>
    <div>
      <dl class="facts"><dt>高度</dt><dd>約 {{ height.toFixed(1) }} 公尺</dd><dt>針葉</dt><dd>{{ sp.needle }}</dd><dt>香味</dt><dd>{{ sp.scent }}</dd></dl>
      <p>{{ sp.note }}</p>
    </div>
  </div>
  <div class="actions">
    <button class="btn gold" type="button" @click="take">就帶這棵回家</button>
    <button class="btn" type="button" @click="hud.closeModal()">再看看</button>
  </div>
</template>
