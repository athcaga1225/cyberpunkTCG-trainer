# 起始牌組結算修正（2026-12-08）

原工作分支：`fix/starter-rule-timing-dec08`，基於 `7c13738`。本紀錄的 A1～A4 與空搜尋修復已隨 `356fe01` 發布正式站，GitHub 驗證與 Pages 部署成功。下方保留首次推送失敗的處理經過；該權限問題已解決。

## 修正結果

- A1：Over the Edge 以所有友方 d20 可達到的門檻產生合法單位目標。兩顆 d20 的陣列順序不再改變選項。
- A2：Dexter、Heywood、Offduty 的 Play 能力加入待結算佇列，與支付觸發一起提供順序選擇，結算時才選目標。Offduty 先以就緒狀態登場，再由能力橫置自己與對手；無對手目標時仍橫置自己。既有腳本模式維持原行為。
- A3：四張 Embracing Power 程式在 `resolvingPrograms` 記錄結算中卡牌，效果完成後才進入棄牌區。完整對局守恆檢查已納入此記錄。無合法目標仍會完成；中途抽空判負則清理記錄至棄牌一次，保留終局卡牌守恆，不再繼續任何效果。
- A4：Field Operator、Minotaur、Chrome Fang 的登場能力先進佇列，條件及保護效果在實際結算時處理。
- 桌面操作：增加 Heywood、Offduty 的待結算選項，移除鏡像實戰中出牌前重複指定 Play 目標的流程。沒有調整桌面 CSS、尺寸或配置。
- 規則頁：1200px 以下的回合步驟改為直向，1201px 以上維持原四欄。直接修改原斷點，沒有再追加一批覆寫規則。

## 官方規則核對

來源：[官方 Comprehensive Rules](https://cyberpunktcg.com/comprehensive-rules)，透過網站使用的公開 API `https://api.netdeck.gg/api/cyberpunk/comprehensive-rules` 讀取。讀取日 2026-12-08；官方 `updated_at` 為 `2026-11-17T17:54:17.708Z`。

| 條目 | 本次確認 |
| --- | --- |
| 4.14.2 | 程式支付後、結算完成前，不在手牌、場地、棄牌或其他遊戲區域。 |
| 10.12～10.14.1 | 自己的多個待結算能力可選順序；完成目前效果後才處理新觸發。 |
| 10.15.1、10.16.1.1 | 額外條件在結算時檢查。 |
| 8.12.2 | 防守方可在對手攻擊的 React Step 呼叫傳奇；現有說明正確。 |
| 8.14.1、11.3.1.2 | Lag 禁止啟動需要橫置自身的能力；現有說明正確。Offduty 的 Play 橫置不是啟動橫置能力。 |

## 驗證入口

```sh
node scripts/audit-v3-starter-abilities.cjs --check
node tests/v3-starter-timing.test.js
for t in tests/*.test.js; do node "$t" || exit 1; done
```

瀏覽器測試使用既有 Playwright/Chromium 設定，透過 `V3_TEST_URL` 指定本機網站：

- `tests/v3-starter-timing.browser.cjs`：付款、順序、選目標與程式結算完成的真實按鈕操作。
- `tests/v3-rules-responsive.browser.cjs`：390～1440px 的 11 種寬度，驗證標題可讀與無水平溢出。
- `tests/v3-full-match.browser.cjs`：自然發牌、完整對局、跨區域卡牌守恆與重新開局。
- `tests/v3-embracing.browser.cjs`：既有 EP 能力選擇流程。

Node 完整對局覆蓋四種牌組配對各 100 場，已通過。新增正式回歸測試亦檢查兩種合法結算順序的不同抽牌結果、非法選項不修改原狀態、程式完成或抽空時只移入棄牌一次。

本次最終結果：21 個 Node 測試檔全部通過；4 種新結算瀏覽器場景、既有 EP 操作、4 場自然發牌完整瀏覽器對局與重新開局、11 種規則頁寬度及網站／對戰樣式隔離測試均通過。瀏覽器自然對局覆蓋 Heist 鏡像與 EP 對 Heist，Node 模擬則覆蓋全部四種配對。

## 保留事項

- `card-ability-inventory-2026-11-17.md/json` 保留為歷史盤點；其中待修狀態應以本紀錄及現行診斷結果更新理解。
- Claude 的四頁 CSS 元件整理尚未處理；首頁、人物主視覺與載入動畫維持。
- 不把 11 個案例通過視為官方完整遊戲認證；此處只修復交接列出的起始牌組結算缺口。
- 根目錄共用引擎、V2 回滾頁與正式站轉址未改動。

## 後續網站操作檢查與發布（同日）

首次發布時，確認 origin/main 為 `7c13738`，推送 `2888ec0` 遭 GitHub 403 拒絕。使用者調整 Repository access 並要求重試後，Cloud 確認具有寫入權限；以相同命令成功推送至 main，包含後續空搜尋修正的提交 `356fe01`。權限阻擋已解除。

網站檢查另外找到卡牌頁的載入狀態只認「有卡牌」與「可重載」，搜尋 0 筆時會重新藏起整個 `#betaCardCollection`，導致搜尋、清除與重設都無法操作。現在 CSS 與載入閘門都將 `.v3-no-results` 視為已完成狀態；不更改配色、配置或動畫。快取版本更新至 CSS 171、presentation JS 89。

新增 `tests/v3-site-operations.browser.cjs`，在 390／768／1440px 檢查：手機選單關閉及解除捲動鎖、選到最後一課、展開說明後捲至頁底、桌面固定目錄避開頁尾、零售系列／類型篩選、空搜尋後重設、卡牌彈窗關閉及焦點回復、規則搜尋及展開、水平溢出與根目錄轉址。待發布版本全部通過；既有 `v3-site-presentation.browser.cjs` 亦通過。一般訪客模式另驗證卡牌載入閘門與空搜尋恢復；現行正式站已獨立重現空搜尋隱藏篩選區的問題。
