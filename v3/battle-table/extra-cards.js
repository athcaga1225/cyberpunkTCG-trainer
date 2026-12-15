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
  },
  {
    "name": "6th Street Recruits",
    "nameZh": "六街遊俠新兵",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "6TH STREET",
      "GANGER"
    ],
    "cost": 4,
    "power": 6,
    "ram": 1,
    "sellTag": false,
    "friendlyD6Boost": true,
    "abilityZh": "每當一個友方單位奪取一顆六面委託骰（d6），使一顆委託骰的點數最多提高 6。",
    "officialRulesEnglish": "When a friendly Unit steals a d6, increase a Gig by up to 6.",
    "retailImageUrl": "v3/retail-art/006.webp"
  },
  {
    "name": "Kerry Eurodyne: The Last Rockerboy",
    "nameZh": "凱瑞・歐羅迪恩：最後的搖滾客",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "ROCKER",
      "SAMURAI"
    ],
    "cost": 4,
    "power": 5,
    "ram": 1,
    "sellTag": false,
    "spendEffect": "draw-two-at-eight",
    "abilityZh": "【橫置（Spend）】如果你控制至少一顆點數為 8 以上的委託骰，抽 2 張牌。",
    "officialRulesEnglish": "{Spend} If you control a Gig with 8+ value, draw 2.",
    "retailImageUrl": "v3/retail-art/012.webp"
  },
  {
    "name": "Valentino Guerrera",
    "nameZh": "瓦倫提諾幫戰士",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "GANGER",
      "VALENTINO"
    ],
    "cost": 3,
    "power": 4,
    "ram": 2,
    "sellTag": false,
    "attackReadyBlockersAhead": true,
    "abilityZh": "如果你的街頭聲望高於對手，此單位可以攻擊具有【攔截（Blocker）】能力且處於就緒狀態的單位。",
    "officialRulesEnglish": "If you have more ☆ (Street Cred) than a Rival, this Unit can attack ready Units with {Blocker}.",
    "retailImageUrl": "v3/retail-art/021.webp"
  },
  {
    "name": "Maelstrom Goons",
    "nameZh": "漩戰幫小嘍囉",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "GANGER",
      "MAELSTROM"
    ],
    "cost": 3,
    "power": 3,
    "ram": 2,
    "sellTag": false,
    "equippedStealDiscard": true,
    "abilityZh": "每當此單位奪取委託骰時，若它有裝備，一名對手棄 1 張牌。",
    "officialRulesEnglish": "When this Unit steals a Gig, if it's equipped, a Rival discards 1.",
    "retailImageUrl": "v3/retail-art/049.webp"
  },
  {
    "name": "Nadia: Fighting Through Grief",
    "nameZh": "娜迪亞：走出悲傷",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "MEDTECH",
      "TRAUMA TEAM"
    ],
    "cost": 6,
    "power": 8,
    "ram": 2,
    "sellTag": false,
    "earlyGigAttackBehind": true,
    "abilityZh": "若對手控制的委託骰數量比你多，此單位在打出的當回合便可攻擊對手的委託區。",
    "officialRulesEnglish": "If a Rival controls more Gigs than you, this Unit can attack their Gig area the turn it's played.",
    "retailImageUrl": "v3/retail-art/083.webp"
  },
  {
    "name": "Japantown Jonin",
    "nameZh": "日本街上忍",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "TYGER CLAWS"
    ],
    "cost": 2,
    "power": 0,
    "ram": 2,
    "sellTag": false,
    "entryEffect": "boost-friendly",
    "abilityZh": "【打出（Play）】本回合使一個友方單位戰力 +2。（戰力為 0 的單位無法奪取委託骰。）",
    "officialRulesEnglish": "{Play} Give a friendly Unit +2 power this turn. (Units with power 0 don't steal Gigs.)",
    "retailImageUrl": "v3/retail-art/010.webp"
  },
  {
    "name": "All is Lost",
    "nameZh": "一切盡失",
    "type": "Program",
    "color": "Red",
    "tags": [
      "ZETATECH"
    ],
    "cost": 1,
    "power": null,
    "ram": 2,
    "sellTag": true,
    "programEffect": "trash-unit",
    "abilityZh": "將牌庫頂的 3 張牌置入棄牌區。從這些牌中選擇一張單位牌加入手牌。",
    "officialRulesEnglish": "Trash 3. Add a Unit from among them to your hand.",
    "retailImageUrl": "v3/retail-art/027.webp"
  },
  {
    "name": "(Don't Fear) The Reaper",
    "nameZh": "（別怕）死神",
    "type": "Program",
    "color": "Green",
    "tags": [
      "SAMURAI"
    ],
    "cost": 7,
    "power": null,
    "ram": 3,
    "sellTag": true,
    "programEffect": "spend-all-defeat",
    "abilityZh": "橫置所有對手單位。然後擊敗 1 個已橫置的單位。",
    "officialRulesEnglish": "Spend all rival Units. Then, defeat a spent Unit.",
    "retailImageUrl": "v3/retail-art/098.webp"
  },
  {
    "name": "Wild in the Streets",
    "nameZh": "街頭狂放",
    "type": "Program",
    "color": "Green",
    "tags": [
      "GANGER"
    ],
    "cost": 5,
    "power": null,
    "ram": 4,
    "sellTag": true,
    "programEffect": "defeat-spent",
    "abilityZh": "擊敗 1 個已橫置的單位。",
    "officialRulesEnglish": "Defeat a spent Unit.",
    "retailImageUrl": "v3/retail-art/105.webp"
  },
  {
    "name": "Hacked Corpo",
    "nameZh": "遭駭入的企業人士",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "AI",
      "CORPO"
    ],
    "cost": 4,
    "power": 3,
    "ram": 1,
    "sellTag": false,
    "entryEffect": "trash-program",
    "abilityZh": "【打出（Play）】將牌庫頂端 3 張牌棄置，並從其中選擇 1 張程式加入手牌。",
    "officialRulesEnglish": "{Play} Trash 3. Add a Program from among them to your hand.",
    "retailImageUrl": "v3/retail-art/114.webp"
  },
  {
    "name": "Les Élémens",
    "nameZh": "元素",
    "type": "Program",
    "color": "Blue",
    "tags": [
      "CORPO"
    ],
    "cost": 5,
    "power": null,
    "ram": 4,
    "sellTag": true,
    "programEffect": "bottom-lowest",
    "abilityZh": "將對手戰力最低的一個單位放到其牌庫底部。（若並列，選擇其中一個。）",
    "officialRulesEnglish": "Bottom-deck a Rival's lowest-power Unit. (If there are multiple, choose 1.)",
    "retailImageUrl": "v3/retail-art/133.webp"
  },
  {
    "name": "Trust No One",
    "nameZh": "別相信任何人",
    "type": "Program",
    "color": "Blue",
    "tags": [
      "BRAINDANCE"
    ],
    "cost": 1,
    "power": null,
    "ram": 1,
    "sellTag": true,
    "programEffect": "lower-three",
    "abilityZh": "使一個委託骰的數值降低最多 3。若你控制點數為 1 的委託骰，抽一張牌。",
    "officialRulesEnglish": "Decrease a Gig by up to 3. Then, if you control a min Gig, draw 1.",
    "retailImageUrl": "v3/retail-art/139.webp"
  }
];
  const byName = new Map(cards.map(card=>[card.name,card]));
  if(typeof module!=='undefined' && module.exports) module.exports=byName;
  else root.NCTExtraCards=byName;
})(globalThis);
