<script setup>
// 室內操作列：標題、說明、吊飾色票、按鈕（內容由 world 寫進 hud.home）
import { ORNAMENTS } from '../data/ornaments.js'
import { useHudStore } from '../stores/hud.js'

const hud = useHudStore()
</script>

<template>
  <div class="mode" id="homeHud">
    <section class="card home-card">
      <h2 id="homeTitle">{{ hud.home.title }}</h2>
      <p id="homeHint">{{ hud.home.hint }}</p>
      <div v-show="hud.home.palette" class="palette" id="palette">
        <button v-for="o in ORNAMENTS" :key="o.k" type="button" class="swatch" :data-k="o.k" :aria-pressed="String(o.k === hud.home.sel)" @click="hud.command('selectOrnament', o.k)"><i :style="{ background: o.c }"></i>{{ o.name }}</button>
      </div>
      <div class="actions" id="homeActions">
        <button v-for="b in hud.home.buttons" :key="b.id" type="button" :class="['btn', b.cls]" :disabled="b.disabled" @click="hud.command('homeAction', b.id)">{{ b.label }}</button>
      </div>
    </section>
  </div>
</template>
