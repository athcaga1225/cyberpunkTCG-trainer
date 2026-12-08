# Loading 動畫保留與停用（2026-12-08）

使用者要求目前教學與卡牌頁不再出現 Loading，但特別確認：**動畫本身要完整留在 JS，未來仍可使用**。

## 目前行為

- `v3/index.html` 的 `<head>` 定義 `window.NCT_FEATURES={loadingScreen:false}`。
- `v3/site-presentation.js` 開頭將模式同步到 body；原本完整的 HUD HTML、進度計算、requestAnimationFrame、載入狀態判斷與閘門程式都保留在檔案末段，只在功能開啟時執行。
- 所有 Loading 的 CSS 圖形、掃描動畫、進度條與原有 HTML 素材保留，沒有刪除或改成只有截圖。
- 預設模式不加載入閘門，不等進度條或固定動畫時間，也不在背景偷偷跑隱藏動畫。
- 真的還在取得卡牌資料時顯示簡短的資料狀態；載入失敗仍顯示錯誤與「重新載入」，不影響原有重試功能。

## 未來重新使用

如要恢復目前兩頁的原動畫，將頭內的 `loadingScreen:false` 改為 `loadingScreen:true`，更新 HTML／快取並重新載入。這必須在頭內決定，僅在已載入頁面的 console 改值不會自動重新執行已略過的初始化。

若要用在其他流程，可從 `site-presentation.js` 末段的「Preserved loading animation」區段擷取 HUD 與 `gate` 實作；例如真正需要等待的對戰初始化、牌組載入或資源預載。這些未來流程尚未新增。

## 驗證

- 新增 `tests/v3-loading-mode.browser.cjs`：一般訪客模式下，手機／桌面都沒有可見 HUD、沒有 `.is-determinate` 進度執行；延遲載入仍可見資料狀態；503 失敗仍提供重試。
- 測試明確重新啟用開關，確認保留的 JS 動畫實際執行並走到 100，再顯示教學內容。
- `tests/v3-catalogue-stability.browser.cjs` 的原進場檢查改成明確 opt-in，繼續保護原動畫不發生雙重進場；預設列表仍保持穩定。
- 既有手機／平板／桌面網站操作檢查及 22 個 Node 測試通過。
- 版本：presentation JS 93、presentation CSS 173。對戰引擎與頁面配置未改動。
