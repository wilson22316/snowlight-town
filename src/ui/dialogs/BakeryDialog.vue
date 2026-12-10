<script setup>
// 百種麵包目錄：分類、搜尋、今日推薦，點麵包放上托盤（托盤在 hud.tray，關掉視窗也留著）
import { computed, ref } from 'vue'
import { BREAD_DATA, BREADS } from '../../data/breads.js'
import { useHudStore } from '../../stores/hud.js'

const hud = useHudStore()
const cats = ['全部', ...BREAD_DATA.map(d => d[0])]
const cat = ref('全部')
const q = ref('')
const list = computed(() => {
  const s = q.value.trim()
  return BREADS.map((br, i) => ({ br, i })).filter(({ br }) => !((cat.value !== '全部' && br.cat !== cat.value) || (s && !br.name.includes(s))))
})

function toggle(i) {
  const k = hud.tray.indexOf(i)
  if (k >= 0) hud.tray.splice(k, 1); else hud.tray.push(i)
}
function special() {
  const picks = new Set()
  while (picks.size < 3) picks.add(Math.floor(Math.random() * BREADS.length))
  picks.forEach(i => { if (!hud.tray.includes(i)) hud.tray.push(i) })
  hud.showToast(`今日推薦：${Array.from(picks, i => BREADS[i].name).join('、')}`)
}
function checkout() {
  hud.showToast(`店員把 ${hud.tray.length} 個麵包裝進紙袋：聖誕快樂！`)
  hud.tray.splice(0)
  hud.closeModal()
}
</script>

<template>
  <div class="bread-tools">
    <input v-model="q" class="field" type="search" placeholder="找麵包，例如：紅豆、可頌" aria-label="搜尋麵包">
    <button v-for="c in cats" :key="c" class="btn" type="button" :aria-pressed="String(c === cat)" @click="cat = c">{{ c }}</button>
    <button class="btn gold" type="button" @click="special">今日推薦</button>
  </div>
  <ul class="bread-grid">
    <li v-for="{ br, i } in list" :key="i"><button class="bread" type="button" :aria-pressed="String(hud.tray.includes(i))" @click="toggle(i)"><small>{{ i + 1 }}</small><span>{{ br.name }}</span></button></li>
    <li v-if="!list.length" class="muted">沒有找到，換個關鍵字試試。</li>
  </ul>
  <div class="tray">
    <template v-if="hud.tray.length">
      <p>托盤上有 {{ hud.tray.length }} 個：{{ hud.tray.map(i => BREADS[i].name).join('、') }}</p>
      <div class="actions"><button class="btn primary" type="button" @click="checkout">結帳打包</button></div>
    </template>
    <template v-else>托盤是空的。點麵包放上來。</template>
  </div>
</template>
