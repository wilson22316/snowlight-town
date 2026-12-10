# Snowlight Town 規格

> 狀態：階段 0（把原檔搬成 Vue 架構）完成。內容與行為以 `reference/original.html` 為準，這份文件記錄它有什麼、程式放在哪裡。
> 最後更新：2026-12-10

## 1. 定位

- 一座可以鳥瞰、也可以自己走進去的 3D 聖誕小鎮，重點是氛圍和「點什麼都有反應」。
- 沒有勝負；送禮任務也沒有失敗或懲罰。
- 手機與電腦都要能玩。

## 2. 地點

地點資料在 `src/data/places.js`（`PLACES`），地點列、3D 地名標籤、大地圖、情境卡都讀這份。

| key | 名稱 | 內容 | 情境卡按鈕 |
| --- | --- | --- | --- |
| town | 全鎮鳥瞰 | 起始畫面 | 聖誕老人送禮、回我的家 |
| downtown | 市中心 | 巨大聖誕樹廣場、商店街、行人 | 換聖誕樹燈色、看 100 種麵包、寫信給聖誕老人 |
| bakery | 百種麵包店 | 門口階梯擺 100 種麵包 | 打開麵包目錄 |
| post | 聖誕老人郵局 | 小精靈分信、紅色郵筒 | 寫信給聖誕老人、讀回信 |
| gingerbread | 超巨大薑餅屋 | 糖霜屋頂、薑餅人 | 讓薑餅人跳舞 |
| residential | 住宅區 | 褐石公寓、防火梯、水塔 | 進我家 |
| home | 我的家 | 可進入的室內 | 進我家 |
| lake | 湖邊小屋 | 結冰湖面、溜冰的人、營火 | 駕哈士奇雪橇 |
| farm | 聖誕樹農場 | 六個樹種 | 挑一棵聖誕樹 |
| ski | 聖誕滑雪場 | 雪道、纜椅、滑雪旅館 | 跟著滑雪者下山 |
| park | 聖誕遊樂園 | 摩天輪、旋轉木馬、雲霄飛車 | 搭摩天輪、搭雲霄飛車 |
| island | 企鵝燈塔島 | 燈塔、冰屋、企鵝；只有飛天雪橇到得了 | 讓企鵝滑一下、飛雪橇過去 |

## 3. 操作模式

`game.mode`：`world`（鳥瞰或步行）、`drive`（駕駛）、`ride`（搭乘）、`inside`（室內）。

- **鳥瞰**：拖曳旋轉、滾輪或雙指縮放、右鍵或雙指平移；點地名飛過去；自動旋轉。
- **自己走走**：WASD／方向鍵、Shift 跑、空白鍵跳；手機用左下搖桿與「跑」「跳」按鈕，也可以點地面走過去。走近東西出現互動按鈕（或按 E）。數值在 `config/movement.js`。
- **交通工具**：復古小紅車（環狀路）、哈士奇雪橇（湖邊雪道）、飛天馴鹿雪橇（空白鍵升、Shift 降）；都有自動駕駛。數值在 `config/vehicles.js`。
- **搭乘**：跟著滑雪者下山（含纜椅）、摩天輪、雲霄飛車。
- **室內（我的家）**：選吊飾點聖誕樹掛上、幫我掛 6 個、點蠟燭、戳小貓、跟小狗玩、開關彩燈、清空吊飾（要再按一次確認）。

## 4. 活動

- **聖誕老人送禮**：換上聖誕老人裝、搭飛天雪橇，到六戶人家上空跳進煙囪；屋裡放三份禮物、可以偷吃餅乾，再爬回煙囪。六戶送完出現「任務完成」視窗。
- **寫信給聖誕老人**：填名字、願望、想說的話，投進郵筒後鏡頭飛到郵局、播寄信動畫，再打開回信。
  - 在 claude.ai 裡（有 `window.claude`）請 Claude 扮聖誕老人代筆，提示詞在 `data/letters.js` 的 `santaPrompt`。
  - 不在 claude.ai 時，用 `cannedReply` 的 3 種內建範本；被限流時也改用範本並說明。
  - 回信只保留到離開頁面為止，不存檔。
- **挑聖誕樹**：農場每棵樹都能點，看高度、針葉、香味；選好就送回家，家裡的樹換成那個品種。
- **百種麵包店**：分類、搜尋、今日推薦（隨機 3 個），點麵包放上托盤，結帳打包。

## 5. 存檔

`localStorage` 的 `snowlight-xmas-town-v1`，只存：下雪開關、家裡的聖誕樹、吊飾、彩燈開關（`stores/game.js` 的 `save()`）。讀取時只接受格式正確的欄位。

## 6. 程式結構

```
src/
  main.js            組裝 Pinia、world、Vue（world 接上後才掛載 Vue）
  config/            可調數字：movement（步行）、vehicles（駕駛、碰撞框）、render（曝光、解析度上限）
  data/              內容：places、breads、trees、ornaments、letters
  stores/            game（遊戲狀態與存檔）、hud（畫面顯示與 command 轉接）
  dev/devPanel.js    lil-gui 調整面板（只在開發模式載入）
  ui/                Vue 元件：TopBar、WorldBar、WalkBar、DriveBar、RideBar、HomeBar、JoyStick、PadButton、
                     PlaceLabels、SpeechBubbles、HoverTip、ToastMessage、LoadingScreen、ModalSheet、dialogs/*
  world/
    index.js         createWorld()、buildEverything()（建模順序同原檔）、主迴圈
    ui.js            world 要介面做事的出口（toast、開視窗）
    core/            three 入口、舞台（scene/camera/renderer/controls）、store 連線、tween、碰撞、可點物件
    build/           共用形狀、材質、貼圖、合併幾何
    terrain/         道路路線、天空與燈光、地面與海、森林
    zones/           各區建模與動畫（downtown/ 底下分廣場、商店、麵包店、郵局）
    characters/      人、動物、薑餅人等角色
    vehicles/        三種交通工具與駕駛
    walk/            步行角色、碰撞、跟拍鏡頭
    interior/        室內、寵物、門與轉場、聖誕老人進屋、室內操作列
    activities/      送禮任務、搭乘、寄信
    control/         模式切換、鏡頭、地點、地名標籤、點擊、按鍵、地圖、指令表（commands.js）
    effects/         下雪、粒子、對話泡泡
```

## 7. 畫面位置的分工

地名標籤、對話泡泡、滑鼠提示每幀都在動：world 把 3D 座標投影成畫面座標寫進 hud（`labels`、`bubbles`、`tooltip`），Vue 元件量自己的寬度後限制在畫面內、避開 HUD 區塊，再直接設定 `transform`。
