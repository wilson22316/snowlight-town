# Snowlight Town

雪光聖誕小鎮：用 three.js 做的 3D 聖誕小鎮，線上版在 https://snowlight-town.pages.dev 。

## 開發

```bash
npm install
npm run dev      # 開發伺服器（含 lil-gui 調整面板）
npm run build    # 正式版輸出到 dist/
```

- 技術：Vite + Vue 3 + Pinia + three.js 0.147.0。
- `reference/original.html`：最初的單一檔案版本（從 claude.ai artifact 下載，three.js r147 從 CDN 載入），瀏覽器直接開啟即可。Vue 版以它為外觀與行為的依據。
- 架構與規則見 `CLAUDE.md`，規格見 `docs/spec.md`，進度見 `docs/roadmap.md`。
