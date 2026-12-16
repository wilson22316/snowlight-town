# Snowlight Town（雪光聖誕小鎮）

用 three.js 做的 3D 聖誕小鎮：鳥瞰全鎮、自己走走、開車與雪橇、進屋布置聖誕樹、扮聖誕老人送禮、寫信給聖誕老人。

- 完整規格：`docs/spec.md`
- 分階段清單：`docs/roadmap.md`（一次只做一個階段，做完就打勾）
- 外觀與行為的依據：`reference/original.html`（最初的單一檔案版本，不要修改）

## 技術棧

- Vite + Vue 3（Composition API、`<script setup>`）+ Pinia
- three.js，固定 `three@0.147.0`（和原檔同版本；OrbitControls 從 `three/examples/jsm/controls/OrbitControls.js` 引入）
- JavaScript（暫不使用 TypeScript）
- 部署：GitHub（`wilson22316/snowlight-town`）→ Cloudflare Pages 自動部署到 snowlight-town.pages.dev

## 架構規則

- **3D 和介面分開**：`src/world/` 是純 JS 的 three.js 程式，不能 import Vue 或 Pinia；`src/ui/` 是 Vue 元件，不直接操作 three.js 物件。
- **兩邊透過 Pinia 溝通**：
  - `stores/game.js`：遊戲狀態與存檔（原檔的 `state`）。
  - `stores/hud.js`：畫面上要顯示的東西（位置文字、操作列、標籤、泡泡、視窗）。world 寫入、UI 讀取。
  - UI 的操作一律呼叫 `hud.command(名稱, ...參數)`，由 `world/control/commands.js` 的指令表交給 world 處理。
  - world 要開視窗時呼叫 `hud.openModal(kind, props)`（包在 `world/ui.js`），視窗內容在 `src/ui/dialogs/`。
  - world 拿 store 的方式：`main.js` 把 store 交給 `createWorld()`，world 內用 `core/state.js` 的 `state`（game）與 `hud`。
- **THREE 只有一個入口**：world 一律從 `world/core/three.js` 拿 `THREE`，它在建立任何顏色之前就設好色彩管理，外觀才會和原檔一樣。
- **建模順序不能亂動**：場景用固定種子的亂數（`makeRng(20261225)`）。`world/index.js` 的 `buildEverything()` 必須照原檔順序呼叫各區，換順序會讓樹、人、房子的位置和顏色全部改變。
- **參數不寫死**：可以調整的數字放 `src/config/`，依用途分檔（目前有 `movement.js`、`vehicles.js`、`camera.js`、`teleport.js`、`render.js`、`rooms.js`）。建模用的幾何尺寸可以留在各模型檔。
- **開發用調整面板**：開發模式（`import.meta.env.DEV`）時用 lil-gui 調 config 的數值；正式版不載入。主控台可用 `window.__snowlight` 查看場景。
- **內容資料另外放**：地點、麵包、樹種、吊飾、回信範本、人物造型（`wardrobe.js`）放在 `src/data/`，程式一律用 `key` 指地點；地點列、3D 標籤、大地圖都讀 `data/places.js`。
- **模型素材**：場景、建築、路人、店員用程式生成（three.js 基本幾何組合）。外部模型：玩家的角色和聖誕老人是 `src/assets/models/character_wardrobe.glb`（`world/characters/wardrobe.js`）；家裡的貓狗、雪橇的哈士奇、馴鹿是 `src/assets/models/animals/`（`world/characters/animalModels.js`）。都是開場載入一次，每個關節的零件併成一個網格、顏色寫進頂點色，同一種共用網格；不要每隻各載一份或各複製材質。載入失敗就用程式生成的造型。

## 工作方式

- 程式註解與介面文字使用繁體中文；場景內的名稱維持原檔用字。
- 手機和電腦都要能操作；改了介面要用 mobile 尺寸看過。
- 換行一律 LF；用 Python 寫檔要加 `newline='\n'`；commit 前 `git ls-files --eol | grep w/crlf` 必須是空的。
- 大的結構調整（換資料夾結構、加新套件）先說明理由，確認後再做。
- 規格有不清楚或彼此矛盾的地方，先提出來，不要自己猜。
- 驗證：`npm run build` 要成功；用 `.claude/launch.json` 的 `dev`（Vue 版）和 `original`（原檔，port 5180）兩個 preview 對照。瀏覽器面板隱藏時 requestAnimationFrame 會暫停，對照時要讓面板顯示中。
