// 開發用調整面板（只在 npm run dev 時載入）：自動列出 config 的數值，改了就即時套用
// 步行、駕駛、鏡頭、傳送、屋裡的數值用到時直接讀 config，改了馬上生效（禮物袋外觀要重新整理）；繪製數值要呼叫 onChange 套到 renderer
import GUI from 'lil-gui'
import { cameraConfig } from '../config/camera.js'
import { WALK } from '../config/movement.js'
import { renderConfig } from '../config/render.js'
import { roomConfig } from '../config/rooms.js'
import { teleportConfig } from '../config/teleport.js'
import { VEH, VEH_BOX } from '../config/vehicles.js'

// 面板上的分組：資料夾名稱 → config
const groups = {
  步行: WALK,
  駕駛: VEH,
  交通工具碰撞: VEH_BOX,
  鏡頭: cameraConfig,
  傳送: teleportConfig,
  屋裡: roomConfig,
  繪製: renderConfig,
}

/**
 * 建立調整面板
 * @param {object} options
 * @param {(config: object) => void} options.onChange 某個 config 的數值改變時呼叫，傳入那個 config
 */
export function createDevPanel({ onChange }) {
  // 分組預設收合，手機上才不會蓋住整個畫面
  const gui = new GUI({ title: '開發調整面板', closeFolders: true })
  gui.close()
  Object.assign(gui.domElement.style, { left: '8px', right: 'auto', top: '96px' }) // 放在鎮名下面，不蓋住右上角的按鈕
  for (const [title, config] of Object.entries(groups)) {
    addFolder(gui, title, config).onChange(() => onChange(config))
  }
}

// 依數值型別加上對應的控制項；物件（例如每種交通工具）變成子資料夾
function addFolder(parent, title, config) {
  const folder = parent.addFolder(title)
  for (const [key, value] of Object.entries(config)) {
    if (typeof value === 'object') {
      addFolder(folder, key, value)
    } else if (typeof value === 'string' && value.startsWith('#')) {
      folder.addColor(config, key)
    } else {
      folder.add(config, key)
    }
  }
  return folder
}
