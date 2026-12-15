# 自訂 AI 牌組串接

對戰頁載入 extra-cards.js、report-core.js 並完成 RETAIL 初始化後，在建立對戰時傳入選定的牌組。沿用組牌器的英文全名與張數格式。

```js
const state = NCTV3StarterMatch.fresh('theHeist', {
  scenario: 'random', aiMode: 'mirror', randomizeLegends: true,
  opponentDeck: { legends: selected.legends, cards: selected.cards },
  retail: RETAIL
});
```

玩家使用自訂牌組時，接著照舊呼叫 NCTReportCore.applyCustom 設定玩家。選擇起始對手時只傳 opponentDeckKey，省略 opponentDeck。驗證失敗會拋出錯誤，請在替換目前牌局前顯示原因。

回報時保留 state.ai.practiceBot.customDeck，decks.opponentDeckKey 與 decks.choice.ai 都用 custom。自訂 AI 開局不經過隨機挑選起始牌組的流程。引擎沿用原有 opponentTurn 與防守流程，採有限步驟的決策，每回合不會窮舉全部連招。
