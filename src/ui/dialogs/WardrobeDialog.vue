<script setup>
// 我的造型：選預設人物、換配件、改顏色。每一下都把整份造型交給 world 套到鎮上的角色；
// 面板停在畫面下方，量出蓋住多少交給 world，畫面往上推，角色留在上面露出來的地方
import { onMounted, onUnmounted, ref } from 'vue'
import { PALETTES, PRESETS, SLOTS, presetLook } from '../../data/wardrobe.js'
import { useGameStore } from '../../stores/game.js'
import { useHudStore } from '../../stores/hud.js'

const game = useGameStore()
const hud = useHudStore()
const tab = ref('parts')
const root = ref(null)
const presetKeys = Object.keys(PRESETS).filter(k => k !== 'santa')

const send = look => hud.command('setLook', look)
const pickPreset = k => send(presetLook(k))
const pickSlot = (key, node) => send({ ...game.look, slots: { ...game.look.slots, [key]: node } })
const pickColor = sw => send({ ...game.look, colors: { ...game.look.colors, ...sw } })
const isPreset = k => JSON.stringify(presetLook(k)) === JSON.stringify(game.look)
const swatchOn = sw => Object.entries(sw).every(([m, c]) => game.look.colors[m] === c)

let sheet = null, ro = null
function measure() {
  if (sheet) hud.command('setViewInset', (window.innerHeight - sheet.getBoundingClientRect().top) / window.innerHeight)
}
onMounted(() => {
  sheet = root.value.closest('.sheet')
  measure()
  if (window.ResizeObserver) { ro = new ResizeObserver(measure); ro.observe(sheet) }
  window.addEventListener('resize', measure)
})
onUnmounted(() => {
  if (ro) ro.disconnect()
  window.removeEventListener('resize', measure)
  hud.command('closeWardrobe')
})
</script>

<template>
  <div ref="root" class="wardrobe">
    <div class="chips presets" role="group" aria-label="人物">
      <button v-for="k in presetKeys" :key="k" type="button" class="chip" :aria-current="String(isPreset(k))" @click="pickPreset(k)">{{ PRESETS[k].label }}</button>
    </div>
    <div class="wardrobe-tabs" role="tablist">
      <button type="button" role="tab" class="chip" :aria-selected="String(tab === 'parts')" @click="tab = 'parts'">配件</button>
      <button type="button" role="tab" class="chip" :aria-selected="String(tab === 'colors')" @click="tab = 'colors'">顏色</button>
    </div>
    <div v-if="tab === 'parts'" role="tabpanel">
      <div v-for="s in SLOTS" :key="s.key" class="wardrobe-row">
        <span>{{ s.label }}</span>
        <div class="chips">
          <button v-if="s.none" type="button" class="chip" :aria-current="String(game.look.slots[s.key] === null)" @click="pickSlot(s.key, null)">{{ s.none }}</button>
          <button v-for="o in s.options" :key="o.node" type="button" class="chip" :aria-current="String(game.look.slots[s.key] === o.node)" @click="pickSlot(s.key, o.node)">{{ o.label }}</button>
        </div>
      </div>
    </div>
    <div v-else role="tabpanel">
      <div v-for="p in PALETTES" :key="p.key" class="wardrobe-row">
        <span>{{ p.label }}</span>
        <div class="dots">
          <button v-for="(sw, i) in p.swatches" :key="i" type="button" class="dot" :style="{ background: Object.values(sw)[0] }" :aria-pressed="String(swatchOn(sw))" :aria-label="`${p.label}第 ${i + 1} 色`" @click="pickColor(sw)"></button>
        </div>
      </div>
    </div>
    <div class="actions">
      <button class="btn" type="button" @click="hud.command('turnAround')">轉身看看</button>
      <button class="btn gold" type="button" @click="hud.closeModal()">完成</button>
    </div>
  </div>
</template>
