<script setup>
// 視窗外框：標題、關閉鈕、內容（依 hud.modal.kind 換對應的 dialogs/ 元件）
import { computed, nextTick, ref, watch } from 'vue'
import { BREADS } from '../data/breads.js'
import { SPECIES } from '../data/trees.js'
import { useHudStore } from '../stores/hud.js'
import BakeryDialog from './dialogs/BakeryDialog.vue'
import HelpDialog from './dialogs/HelpDialog.vue'
import LetterDialog from './dialogs/LetterDialog.vue'
import LetterHistoryDialog from './dialogs/LetterHistoryDialog.vue'
import MapDialog from './dialogs/MapDialog.vue'
import MissionDoneDialog from './dialogs/MissionDoneDialog.vue'
import ReplyDialog from './dialogs/ReplyDialog.vue'
import TreeDialog from './dialogs/TreeDialog.vue'

const hud = useHudStore()
const closeBtn = ref(null)

const KINDS = {
  help: { title: () => '怎麼玩', comp: HelpDialog },
  map: { title: () => '小鎮地圖', comp: MapDialog, wide: true },
  bakery: { title: () => `百種麵包店・${BREADS.length} 種`, comp: BakeryDialog, wide: true },
  letter: { title: () => '寫信給聖誕老人', comp: LetterDialog },
  letterHistory: { title: () => '我的回信', comp: LetterHistoryDialog },
  reply: { title: () => '聖誕老人的回信', comp: ReplyDialog },
  tree: { title: p => SPECIES[p.species].name, comp: TreeDialog },
  missionDone: { title: () => '任務完成！', comp: MissionDoneDialog },
}
const kind = computed(() => hud.modal && KINDS[hud.modal.kind])

watch(() => hud.modal && hud.modal.at, async at => {
  if (!at) return
  await nextTick()
  if (closeBtn.value) closeBtn.value.focus({ preventScroll: true })
})

/* 手機點 3D 物件打開視窗時，避免同一下觸控又點到視窗裡的東西 */
function guard(e) {
  if (hud.modal && performance.now() - hud.modal.at < 320) { e.preventDefault(); e.stopPropagation() }
}
</script>

<template>
  <div v-if="kind" id="modal" class="modal" @click.capture="guard" @click.self="hud.closeModal()">
    <div id="sheet" :class="['sheet', { wide: kind.wide }]" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">
      <header><h2 id="sheetTitle">{{ kind.title(hud.modal.props) }}</h2><button id="btnClose" ref="closeBtn" class="btn icon-only" type="button" aria-label="關閉" @click="hud.closeModal()">✕</button></header>
      <div id="sheetBody" :key="hud.modal.at" class="sheet-body"><component :is="kind.comp" v-bind="hud.modal.props" /></div>
    </div>
  </div>
</template>
