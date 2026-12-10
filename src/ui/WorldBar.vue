<script setup>
// 鳥瞰時的下方面板：情境卡（可以把角色傳送過去）、角色與交通工具、地點列
import { computed } from 'vue'
import { PLACES, placeByKey } from '../data/places.js'
import { useHudStore } from '../stores/hud.js'

const hud = useHudStore()
const place = computed(() => placeByKey(hud.area) || PLACES[0])
const chips = PLACES.filter(p => p.chip)
// 小地點（麵包店、郵局、我的家）也算在所屬的地點列項目裡
const current = key => key === hud.area || (key === 'downtown' && (hud.area === 'bakery' || hud.area === 'post')) || (key === 'residential' && hud.area === 'home')
</script>

<template>
  <div class="mode" id="worldHud">
    <section class="card" id="card">
      <h2 id="cardTitle">{{ place.title || place.name }}</h2>
      <p id="cardDesc">{{ place.desc }}</p>
      <div class="actions" id="cardActions">
        <button v-for="a in place.actions" :key="a.label" type="button" :class="['btn', { gold: a.gold }]" @click="hud.command('runCard', a.cmd, a.args)">{{ a.label }}</button>
        <button v-if="place.key !== 'town'" class="btn" type="button" @click="hud.command('runCard', 'teleportTo', [place.key])">傳送到這裡</button>
      </div>
    </section>
    <div class="dock" role="group" aria-label="角色與交通工具">
      <button class="role" type="button" data-role="santa" @click="hud.command('startRole', 'santa')">
        <svg viewBox="0 0 32 24"><path d="M5 18C7 8 13 3 21 4c4 .6 5 3.400 6 7l-3 1c-1-3-2-4-4-3 2 3 3 6 3 9z" fill="#d6394c"/><rect x="3" y="17" width="22" height="5" rx="2.500" fill="#f6f4ee"/><circle cx="26.500" cy="13" r="3.200" fill="#f6f4ee"/></svg>
        <span>聖誕老人<br class="sm">送禮</span>
      </button>
      <button class="role" type="button" data-role="car" @click="hud.command('startRole', 'car')">
        <svg viewBox="0 0 32 24"><path d="M3 17v-4c0-1.500 1-2.500 3-3l3-5c.5-.8 1.2-1 2-1h9c1 0 1.800.4 2.400 1.200L26 10c2.500.5 3.500 1.500 3.500 3.500V17z" fill="#d6394c"/><path d="M11 6h4v4h-6.500zM17 6h3.500l2.800 4H17z" fill="#cfe9ff"/><circle cx="9" cy="18" r="3.200" fill="#10162e" stroke="#f1f5ff"/><circle cx="23" cy="18" r="3.200" fill="#10162e" stroke="#f1f5ff"/></svg>
        <span>復古<br class="sm">小紅車</span>
      </button>
      <button class="role" type="button" data-role="sled" @click="hud.command('startRole', 'sled')">
        <svg viewBox="0 0 32 24"><path d="M2 20h17c4 0 5-2 5-4" fill="none" stroke="#ffc96e" stroke-width="2" stroke-linecap="round"/><path d="M4 11v9M13 15v5M3 15h14" fill="none" stroke="#c98b52" stroke-width="2"/><path d="M20 6l2 3 3-3 .5 5c2 .5 4 1.500 4.500 3.500l-4 .5c-2 2.500-6 2-7-1.500z" fill="#c7d0e6"/><circle cx="23" cy="11" r="1" fill="#10162e"/></svg>
        <span>哈士奇<br class="sm">雪橇</span>
      </button>
      <button class="role" type="button" data-role="sleigh" @click="hud.command('startRole', 'sleigh')">
        <svg viewBox="0 0 32 24"><path d="M2 10c1 5 4 7 8 7h6l1-6h-6c-1 2-4 2-4-3z" fill="#d6394c"/><path d="M2 21h14c3 0 4-1.500 4-3" fill="none" stroke="#ffc96e" stroke-width="2" stroke-linecap="round"/><path d="M22 14c0-3 1-4 3-4l1-2 3 1.500-1 2-1.500.5-.5 3-1.500 4h-1.200l.5-3.500-1 3.500h-1.200z" fill="#b97a4a"/><path d="M26 8c-2-1-2-3-1.500-5M26.500 8c1-2 3-2 3.500-4M25 6l-2-1" fill="none" stroke="#f0dfb8" stroke-width="1.300" stroke-linecap="round"/></svg>
        <span>飛天馴鹿<br class="sm">雪橇</span>
      </button>
      <button class="role" type="button" data-role="walk" @click="hud.command('startRole', 'walk')">
        <svg viewBox="0 0 32 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="17" cy="4.6" r="2.8" fill="#f0c4a2"/><path d="M14.2 3.8c.6-2.6 4.8-3 5.800-.2z" fill="#d6394c"/><path d="M17 8.4l-1.500 5.600M17 8.400l2.600 4.800M15.500 14l-2.800 6.400M15.500 14l3.400 2.400 1.200 4M13.600 10.600l-2.400 2.800" stroke="#2f6fb0" stroke-width="2.500"/><path d="M12.200 21h-2.400M20 20.600h2.600" stroke="#ffc96e" stroke-width="2"/></svg>
        <span>回到<br class="sm">人物</span>
      </button>
    </div>
    <nav class="chips" id="chips" aria-label="地點">
      <button v-for="c in chips" :key="c.key" type="button" class="chip" :data-k="c.key" :aria-current="String(current(c.key))" @click="hud.command('goToArea', c.key)">{{ c.chip }}</button>
    </nav>
  </div>
</template>
