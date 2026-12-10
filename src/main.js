// 程式進入點：組裝 Vue 介面、Pinia 和 3D 世界
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { useGameStore } from './stores/game.js'
import { connectWorld, useHudStore } from './stores/hud.js'
import './style.css'
import { createWorld } from './world/index.js'

const pinia = createPinia()
const app = createApp(App).use(pinia)

// world 不能 import Vue 或 Pinia，所以由這裡把 store 交給它
const world = createWorld({
  container: document.querySelector('#app'),
  stage: document.querySelector('#stage'),
  stores: { game: useGameStore(pinia), hud: useHudStore(pinia) },
})
connectWorld(world.commands)
app.mount('#ui') // 元件掛載時會呼叫 world 的指令（例如交出小地圖 canvas），所以要在 world 接上之後

// 開發模式才載入 lil-gui 調整面板；正式版 build 時這段會整個被移除
if (import.meta.env.DEV) {
  window.__snowlight = world.debug // 除錯用：在瀏覽器主控台查看場景
  import('./dev/devPanel.js').then(({ createDevPanel }) => createDevPanel({ onChange: () => world.debug.applyRender && world.debug.applyRender() }))
}
