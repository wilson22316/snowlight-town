// 遊戲狀態與存檔（原檔的 state）：world 寫入、UI 讀取
import { defineStore } from 'pinia'
import { cleanLook, presetLook } from '../data/wardrobe.js'

const STORE_KEY = 'snowlight-xmas-town-v1'
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

export const useGameStore = defineStore('game', {
  state: () => ({
    mode: 'world', // world | drive | ride | inside
    busy: false, // 轉場、跳煙囪等動畫進行中，暫停操作
    snow: !REDUCED,
    outfit: 'traveler', // traveler（我的造型）| santa（聖誕老人裝）
    look: presetLook(), // 我的造型 { slots, colors }（見 data/wardrobe.js）；由 world 的 setLook 改
    tree: { species: 'nordmann', scale: 1, fromFarm: false }, // 家裡的聖誕樹（species 是 data/trees.js 的 key）
    ornaments: [], // 掛在家裡聖誕樹上的吊飾 {type, hf（高度比例）, a（角度）}
    treeLights: true,
    candles: [false, false, false, false, false, false],
    letters: [], // 寄給聖誕老人的信與回信（不存檔，重新整理就消失）
    cookies: 0, // 聖誕老人偷吃了幾塊餅乾
  }),
  actions: {
    /** 讀取存檔（只接受格式正確的欄位） */
    loadSaved() {
      let data = null
      try { data = JSON.parse(window.localStorage.getItem(STORE_KEY) || 'null') } catch (e) { data = null }
      if (!data || typeof data !== 'object') return
      if (typeof data.snow === 'boolean') this.snow = data.snow
      if (typeof data.treeLights === 'boolean') this.treeLights = data.treeLights
      if (data.tree && typeof data.tree.species === 'string') this.tree = data.tree
      if (data.look) this.look = cleanLook(data.look)
      if (Array.isArray(data.ornaments)) {
        this.ornaments = data.ornaments.filter(o => o && typeof o.type === 'string' && Number.isFinite(o.hf) && Number.isFinite(o.a)).slice(0, 120)
      }
    },
    /** 寫好回信（介面的回信視窗呼叫）；by 是 claude 或 elf（內建範本） */
    setReply(letter, text, by) {
      letter.reply = text
      letter.by = by
    },
    /** 存檔：下雪、聖誕樹、吊飾、彩燈、我的造型 */
    save() {
      const snapshot = { snow: this.snow, tree: this.tree, ornaments: this.ornaments, treeLights: this.treeLights, look: this.look }
      try { window.localStorage.setItem(STORE_KEY, JSON.stringify(snapshot)) } catch (e) { /* 私密視窗等情況就不存 */ }
    },
  },
})
