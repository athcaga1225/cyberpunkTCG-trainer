// Retail stats and rules: retail-official-verification.json. Sell icons checked on retail-art.
(function(root){
  const cards = [
  {
    "name": "Rockn' Rockerboy",
    "nameZh": "搖滾小子",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "ROCKER"
    ],
    "cost": 5,
    "power": 8,
    "ram": 1,
    "sellTag": false,
    "abilityZh": "無額外規則能力。（風味文字：為了某件事，無論是什麼，都要吶喊到聲嘶力竭。）",
    "officialRulesEnglish": "[Flavor] Scream your throat raw for something. Anything.",
    "retailImageUrl": "v3/retail-art/052.webp"
  },
  {
    "name": "Riding Nomad",
    "nameZh": "馳騁的遊牧民",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "NOMAD"
    ],
    "cost": 5,
    "power": 4,
    "ram": 4,
    "sellTag": false,
    "adrenaline": true,
    "abilityZh": "【腎上腺素（Adrenaline）】（此單位在打出的當回合便可攻擊。）",
    "officialRulesEnglish": "{Adrenaline} (This Unit can attack the turn it's played.)",
    "retailImageUrl": "v3/retail-art/087.webp"
  },
  {
    "name": "Delamain: Rideshare AI",
    "nameZh": "德拉曼：共乘人工智慧",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "AI"
    ],
    "cost": 3,
    "power": 0,
    "ram": 3,
    "sellTag": false,
    "entryEffect": "draw-two",
    "abilityZh": "【打出（Play）】抽 2 張牌。（戰力為 0 的單位無法奪取委託骰。）",
    "officialRulesEnglish": "{Play} Draw 2. (Units with power 0 don't steal Gigs.)",
    "retailImageUrl": "v3/retail-art/111.webp"
  },
  {
    "name": "Modded Muramasa",
    "nameZh": "改造村正",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "VEHICLE"
    ],
    "cost": 5,
    "power": 4,
    "ram": 2,
    "sellTag": false,
    "endReadyIfBehind": true,
    "abilityZh": "回合結束時，若你的街頭聲望低於對手，重置此單位。",
    "officialRulesEnglish": "At the end of your turn, if you have less Street Cred than a Rival, ready this Unit.",
    "retailImageUrl": "v3/retail-art/121.webp"
  },
  {
    "name": "NetWatch Netdriver",
    "nameZh": "衛網監理網路驅動器",
    "type": "Gear",
    "color": "Blue",
    "tags": [
      "CYBERWARE",
      "NETRUNNER",
      "NETWATCH"
    ],
    "cost": 3,
    "power": 2,
    "ram": 2,
    "sellTag": true,
    "spendEffect": "draw-one",
    "abilityZh": "（裝備至友方單位或正面朝上的傳奇角色。）裝備此卡的單位或傳奇角色被橫置時，抽一張牌。",
    "officialRulesEnglish": "(Equip to a friendly Unit or face-up Legend.) When this Unit or Legend is spent, draw 1.",
    "retailImageUrl": "v3/retail-art/129.webp"
  }
];
  const byName = new Map(cards.map(card=>[card.name,card]));
  if(typeof module!=='undefined' && module.exports) module.exports=byName;
  else root.NCTExtraCards=byName;
})(globalThis);
