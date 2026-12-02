# NIGHT CITY TRAINING V4（前端）

V4 只換前端：視覺、版面、互動。規則引擎、卡牌與牌組資料沿用 V3，不在這裡修改。

- 原始碼：`v4-app/`（本資料夾）
- 打包結果：`../v4/`，由 GitHub Actions（`.github/workflows/build-v4.yml`）自動產生並提交，GitHub Pages 直接以 `/v4/` 提供，**不要手動編輯 `v4/`**。
- 設計規範：見「NIGHT CITY TRAINING V4 設計規範」文件；色彩、字級、間距在 `src/styles/tokens.css`。

## 資料

`npm run data` 執行 `scripts/build-v4-data.mjs`，從 V3 現有的 `starter-decks.js`、`beta-cards.json`、`v3/battle-preview.js`（Beta 卡圖網址）產生 `public/data/cards.json`。來源資料更新後重跑即可，V4 不另外維護卡牌資料。

## 開發

```sh
cd v4-app
npm install
npm run dev     # 本機預覽
npm run build   # 輸出到 ../v4
```

原始碼只用瀏覽器原生 ES 模組、沒有套件依賴，Vite 只負責打包。

## 分工

| 範圍 | 檔案 |
| --- | --- |
| 版面與元件樣式 | `src/styles/` |
| 頁面切換、導覽 | `src/main.js` |
| 新手教學與 12 個小練習 | `src/learn.js`、`src/data/lessons.js` |
| 卡牌介紹 | `src/decks.js`、`src/cards.js` |
| 規則資料 | `index.html` 的 `#rules`、`src/rules.js`、`src/data/terms.js` |
| 進入對戰 | `src/battle.js`（V4 對戰桌面完成前連到 V3 對戰頁） |

`src/learn.js` 裡的練習是 UI 示意，數值照 V3 課程內容寫死；正式版應改由 V3 規則引擎判定結果。
