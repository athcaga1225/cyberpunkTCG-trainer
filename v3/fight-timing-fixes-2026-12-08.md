# 交戰結算與抽空勝負修正（2026-12-08）

基準：已發布的 `356fe01`。工作分支：`fix/fight-trigger-order-dec08`。本批只改對戰引擎、腳本快取版本、測試及交接紀錄，沒有修改 CSS、UI 腳本或版面。

## 問題與修正

舊版在比較戰力後，立即執行 Satori 的獲勝抽牌，再擊敗敗方單位。若抽牌造成判負，敗方甚至仍留在場上；若雙方還有抽牌觸發，可能判錯勝者。

可重現案例：回合玩家以 Dexter 攻擊對手裝有 Satori 的 Minotaur，雙方牌庫皆空、聲望差至少 10。Dexter 落敗。舊版先讓 Satori 控制者抽牌判負，錯誤讓回合玩家獲勝；正確結果是先擊敗 Dexter，再優先結算回合玩家的 Dexter 被擊敗能力，回合玩家因抽空而判負。兩個攻守方向均重現，測試在修正前會失敗。

現在獲勝抽牌只加入待結算佇列，先完成實體交戰結果與敗方離場，再依既有佇列優先順序結算全部觸發能力。抽空仍立即結束遊戲，並停止尚未執行的能力。

## 官方依據

2026-12-08 重新讀取官方 [Comprehensive Rules](https://cyberpunktcg.com/comprehensive-rules) 使用的公開 API；官方版本 `updated_at` 仍為 `2026-11-17T17:54:17.708Z`。

- [11.4.2.2.1](https://cyberpunktcg.com/comprehensive-rules#rule-9a3478c9-92ea-4810-a6ab-e1e997d1c89f)：交戰相關觸發先成為待結算能力。
- [11.4.2.3](https://cyberpunktcg.com/comprehensive-rules#rule-0a4cf151-3a9e-4ad2-b10e-55cbcf4d32ab)：敗方被擊敗，被擊敗能力成為待結算能力。
- [11.4.3](https://cyberpunktcg.com/comprehensive-rules#rule-e0ec75bd-9621-4285-9b84-75c1cc31b56d)：交戰結束後才結算待結算能力。
- [10.13](https://cyberpunktcg.com/comprehensive-rules#rule-7efe9c08-6370-57fd-8f25-cdba7841252c)：雙方同時有待結算能力時，回合玩家先結算自己的能力。

舊的 `embracing-power-audit-2026-11-09.md` 與測試曾把錯誤順序當成預期，本批明確更正。

## 驗證

- 新增 `tests/v3-fight-timing.test.js` 並加入 CI。受控案例使用雙方實際 40 張主牌清單，所有檢查保留卡牌數與唯一身分，並非宣稱重播自然起手。
- 覆蓋雙方攻守、雙方空牌庫的勝者、單／雙 Satori、多抽一張時抽空、平手、Reboot 保護、T-Bug 被擊敗後私看及免費呼叫選擇。
- 新增 `tests/v3-fight-timing.browser.cjs`，透過真實攻擊、能力確認與結束反應按鈕，確認兩個方向的勝者、敗方已離場與終局操作鎖定。
- 既有 22 個 Node 測試檔通過；四種起始牌組配對各 100 場完整模擬通過。
- `mirror-combat.js` 快取版本從 8 升為 9。A1～A4 與本批修正不等於完整官方卡池已全部驗證。
