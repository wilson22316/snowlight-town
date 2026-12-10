// 畫面上要顯示的東西：world 寫入、UI 讀取；UI 的操作透過 command 交給 world
import { defineStore } from 'pinia'

let world = null // world 的指令表（world/control/commands.js），由 main.js 接上
let toastId = 0

/** main.js 建好 world 之後呼叫 */
export function connectWorld(commands) {
  world = commands
}

export const useHudStore = defineStore('hud', {
  state: () => ({
    loading: true, // 一打開時的載入畫面
    loadText: '正在鏟雪、掛燈、烤一百種麵包…',
    device: { touch: false, pads: false }, // 主要用手指操作／要顯示搖桿與按鈕（world 啟動時寫入）
    view: { w: 1, h: 1 }, // 3D 畫面大小（CSS 像素）
    where: '全鎮', // 鎮名下面的位置文字
    area: 'town', // 目前的地點（data/places.js 的 key），情境卡與地點列照著顯示
    walking: false, // 角色可以操作（戶外，或走進屋裡）
    look: false, // 鏡頭拉遠了或沒跟著角色：出現情境卡、地名標籤、「回到我」
    room: null, // 走進去的屋裡：'home'（我的家）或店的 key（data/shops.js），不在屋裡是 null
    toast: null, // 畫面上方的短訊息 { text, id }
    fade: false, // 轉場黑幕
    drive: { key: 'car', name: '復古小紅車', auto: false }, // 駕駛中的交通工具
    mission: { on: false, text: '', canJump: false }, // 送禮任務
    use: null, // 步行時走近東西出現的互動按鈕文字，沒有是 null
    rideName: '', // 正在搭的遊樂設施名稱
    home: { title: '我的家', hint: '', palette: true, sel: 'red', buttons: [] }, // 室內操作列 buttons: [{ id, label, cls, disabled }]
    labels: [], // 地名標籤 [{ key, name, minor, on, x, y }]（x, y 是畫面上的中心點）
    bubbles: [], // 頭上的對話泡泡 [{ id, text, on, x, y }]（x 是中心，y 是泡泡底部的錨點）
    tooltip: null, // 滑鼠滑過 3D 物件的提示 { text, x, y }
    modal: null, // 打開的視窗 { kind, props, at }
    tray: [], // 麵包托盤（BREADS 的索引）
    inputReset: 0, // 每次清空按住的按鍵就加一，按鈕與搖桿照著放開
  }),
  actions: {
    /** 交給 world 執行的操作（指令清單見 world/control/commands.js） */
    command(name, ...args) {
      if (world && world[name]) return world[name](...args)
    },
    showToast(text) {
      this.toast = { text, id: ++toastId }
    },
    openModal(kind, props = {}) {
      if (world) world.resetInput()
      this.tooltip = null
      this.modal = { kind, props, at: performance.now() }
    },
    closeModal() {
      if (!this.modal) return
      this.modal = null
      if (document.activeElement) document.activeElement.blur()
    },
  },
})
