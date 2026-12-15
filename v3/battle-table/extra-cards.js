// 127: retail-art/127.webp and retail-172-audit.json. Other retail stats and rules: retail-official-verification.json. Sell icons checked on retail-art.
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
  },
  {
    "name": "La Llorona: Ghost of the Past",
    "nameZh": "拉・尤羅娜：昔日亡魂",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "GANGER",
      "VALENTINO"
    ],
    "cost": 3,
    "power": 3,
    "ram": 1,
    "sellTag": false,
    "blocker": true,
    "blockEffect": "increase",
    "abilityZh": "【攔截（Blocker）】你可以將此單位橫置，改由它承受對手單位的攻擊。每當此單位使用【攔截（Blocker）】，使一顆委託骰的點數最多提高 3。",
    "officialRulesEnglish": "{Blocker} (You may spend this Unit to redirect a rival Unit's attack to it instead.) When this Unit uses {Blocker}, increase a Gig by up to 3.",
    "retailImageUrl": "v3/retail-art/013.webp"
  },
  {
    "name": "Royce: Don't Call Me Simon",
    "nameZh": "羅伊斯：別叫我賽門",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "GANGER",
      "MAELSTROM"
    ],
    "cost": 5,
    "power": 4,
    "ram": 2,
    "sellTag": false,
    "entryEffect": "defeat-small",
    "abilityZh": "【打出（Play）】擊敗一個戰力 2 以下的對手單位。如果你的街頭聲望高於對手，改為擊敗一個戰力 3 以下的對手單位。",
    "officialRulesEnglish": "{Play} Defeat a rival Unit with power 2 or less. If you have more ☆ (Street Cred) than a Rival, defeat a rival Unit with power 3 or less instead.",
    "retailImageUrl": "v3/retail-art/016.webp"
  },
  {
    "name": "Screw: Lovelorn Fool",
    "nameZh": "史克魯：為愛所困的傻瓜",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "GANGER",
      "MAELSTROM"
    ],
    "cost": 5,
    "power": 7,
    "ram": 2,
    "sellTag": false,
    "defeatEffect": "recover-unit",
    "abilityZh": "【被擊敗（Defeated）】從自己的棄牌區選擇另一張單位牌加入手牌。",
    "officialRulesEnglish": "{Defeated} Add another Unit from your trash to your hand.",
    "retailImageUrl": "v3/retail-art/018.webp"
  },
  {
    "name": "Augmented Negotiators",
    "nameZh": "義體強化談判員",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "ARASAKA",
      "CORPO"
    ],
    "cost": 3,
    "power": 2,
    "ram": 1,
    "sellTag": false,
    "blocker": true,
    "blockEffect": "discard",
    "abilityZh": "【攔截（Blocker）】你可以橫置此單位，改由其承受對手單位的攻擊。每當此單位使用【攔截（Blocker）】，一名對手棄 1 張牌。",
    "officialRulesEnglish": "{Blocker} (You may spend this Unit to redirect a rival Unit's attack to it instead.) When this Unit uses {Blocker}, a Rival discards 1.",
    "retailImageUrl": "v3/retail-art/043.webp"
  },
  {
    "name": "Jackie Welles: Ride or Die Choom",
    "nameZh": "阿傑・威爾斯：生死與共的兄弟",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "MERC",
      "VALENTINO"
    ],
    "cost": 6,
    "power": 8,
    "ram": 2,
    "sellTag": false,
    "attackEffect": "even-power",
    "defeatEffect": "odd-draw",
    "abilityZh": "【攻擊（Attack）】你每控制一顆點數為偶數的友方委託骰，本回合此單位戰力便 +2。【被擊敗（Defeated）】你每控制一顆點數為奇數的友方委託骰，抽 1 張牌。",
    "officialRulesEnglish": "{Attack} Give this Unit +2 power this turn for each friendly Gig with an even value. {Defeated} Draw 1 for each friendly Gig with an odd value.",
    "retailImageUrl": "v3/retail-art/048.webp"
  },
  {
    "name": "MaxTac Suppression Team",
    "nameZh": "鎮靜特勤組鎮壓小隊",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "NCPD"
    ],
    "cost": 5,
    "power": 7,
    "ram": 1,
    "sellTag": false,
    "suppressEarlyAttack": true,
    "abilityZh": "對手單位不能在打出的當回合攻擊。",
    "officialRulesEnglish": "Rival Units can't attack the turn they're played.",
    "retailImageUrl": "v3/retail-art/050.webp"
  },
  {
    "name": "Sketchy Ripper",
    "nameZh": "可疑神機醫",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "GANGER",
      "RIPPERDOC",
      "SCAVENGER"
    ],
    "cost": 2,
    "power": 0,
    "ram": 2,
    "sellTag": false,
    "attackEffect": "gear-search",
    "abilityZh": "【攻擊（Attack）】查看牌庫頂的 3 張牌，展示其中一張裝備牌並加入手牌。其餘置於牌庫底。（戰力為 0 的單位無法奪取委託骰。）",
    "officialRulesEnglish": "{Attack} Search the top 3 cards of your deck. Reveal a Gear and add it to your hand. Bottom-deck the rest. (Units with power 0 don't steal Gigs.)",
    "retailImageUrl": "v3/retail-art/054.webp"
  },
  {
    "name": "Maelstrom Zealots",
    "nameZh": "漩戰幫狂信徒",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "GANGER",
      "MAELSTROM"
    ],
    "cost": 4,
    "power": 0,
    "ram": 1,
    "sellTag": false,
    "defeatWinner": true,
    "abilityZh": "每當此單位在戰鬥中落敗時，擊敗與它交戰的對手單位。（戰力為 0 的單位無法奪取委託骰。）",
    "officialRulesEnglish": "When this Unit loses a fight, defeat the opposing rival Unit. (Units with power 0 don't steal Gigs.)",
    "retailImageUrl": "v3/retail-art/079.webp"
  },
  {
    "name": "MaxTac Squadron",
    "nameZh": "鎮靜特勤組小隊",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "NCPD"
    ],
    "cost": 3,
    "power": 4,
    "ram": 3,
    "sellTag": false,
    "endReadyLegend": true,
    "abilityZh": "在你的回合結束時，若此單位處於已橫置狀態，重置 1 名友方正面朝上的傳奇角色。",
    "officialRulesEnglish": "At the end of your turn, if this Unit is spent, ready a friendly face-up Legend.",
    "retailImageUrl": "v3/retail-art/082.webp"
  },
  {
    "name": "Tyger's Whisper",
    "nameZh": "虎鉤眾的低語",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "FIXER",
      "TYGER CLAWS"
    ],
    "cost": 2,
    "power": 0,
    "ram": 1,
    "sellTag": false,
    "entryEffect": "free-call",
    "abilityZh": "【打出（Play）】你可以免費呼叫 1 名傳奇角色。（每回合只能呼叫 1 次傳奇角色。）（戰力為 0 的單位無法奪取委託骰。）",
    "officialRulesEnglish": "{Play} You may Call a Legend for free. (You can only Call a Legend once per turn.) (Units with power 0 don't steal Gigs.)",
    "retailImageUrl": "v3/retail-art/090.webp"
  },
  {
    "name": "Valentino Street Racer",
    "nameZh": "瓦倫提諾街頭車手",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "VALENTINO",
      "VEHICLE"
    ],
    "cost": 3,
    "power": 3,
    "ram": 2,
    "sellTag": false,
    "entryEffect": "give-adrenaline",
    "abilityZh": "【打出（Play）】本回合使另一個費用為 5 或以下的友方單位獲得【腎上腺素（Adrenaline）】。（具有【腎上腺素（Adrenaline）】的單位在打出的當回合便可攻擊。）",
    "officialRulesEnglish": "{Play} Give another friendly Unit with cost 5 or less {Adrenaline} this turn. (A Unit with Adrenaline can attack the turn it's played.)",
    "retailImageUrl": "v3/retail-art/091.webp"
  },
  {
    "name": "Wraith Marauders",
    "nameZh": "魑魅掠奪者",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "GANGER",
      "NOMAD",
      "RAFFEN SHIV"
    ],
    "cost": 5,
    "power": 4,
    "ram": 2,
    "sellTag": false,
    "readyOnStealMatch": true,
    "abilityZh": "當此單位奪取委託骰時，重置另一個戰力等於該委託骰數值的友方單位。",
    "officialRulesEnglish": "When this Unit steals a Gig, ready another friendly Unit with power equal to the Gig's value.",
    "retailImageUrl": "v3/retail-art/092.webp"
  },
  {
    "name": "Jacked-In Voodoo Boy",
    "nameZh": "連線中的巫毒仔",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "NETRUNNER",
      "VOODOO BOYS"
    ],
    "cost": 2,
    "power": 2,
    "ram": 2,
    "sellTag": false,
    "requiresProgram": true,
    "abilityZh": "除非你在本回合打出過程式，否則此單位無法攻擊。",
    "officialRulesEnglish": "This Unit can't attack unless you played a Program this turn.",
    "retailImageUrl": "v3/retail-art/115.webp"
  },
  {
    "name": "Modded Kusanagi",
    "nameZh": "改造草薙",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "TYGER CLAWS",
      "VEHICLE"
    ],
    "cost": 6,
    "power": 8,
    "ram": 2,
    "sellTag": false,
    "adrenaline": true,
    "endReturn": true,
    "abilityZh": "【腎上腺素（Adrenaline）】此單位在打出的當回合便可攻擊。回合結束時將其返回持有者手牌。",
    "officialRulesEnglish": "{Adrenaline} (This Unit can attack the turn it's played.) At the end of your turn, return this Unit to its owner's hand.",
    "retailImageUrl": "v3/retail-art/120.webp"
  },
  {
    "name": "Rita Wheeler: No Stupid Questions",
    "nameZh": "麗塔・惠勒：沒有蠢問題",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "GANGER",
      "MOX"
    ],
    "cost": 4,
    "power": 4,
    "ram": 2,
    "sellTag": false,
    "blocker": true,
    "spendEffect": "first-loot",
    "abilityZh": "【攔截（Blocker）】可以橫置此單位，將對手單位的攻擊轉向此單位。每回合第一次橫置此單位時，抽一張牌，再棄一張牌。",
    "officialRulesEnglish": "{Blocker} (You may spend this Unit to redirect a rival Unit's attack to it instead.) The first time this Unit is spent each turn, draw 1, then discard 1.",
    "retailImageUrl": "v3/retail-art/125.webp"
  },
  {
    "name": "Gilded Matón",
    "nameZh": "鍍金打手",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "GANGER",
      "VALENTINO"
    ],
    "cost": 4,
    "power": 3,
    "ram": 2,
    "sellTag": false,
    "entryEffect": "trade-gear",
    "abilityZh": "【打出（Play）】你可以擊敗一張友方裝備牌。若如此做，擊敗一個費用為 3 以下的對手單位。",
    "officialRulesEnglish": "{Play} You may defeat a friendly Gear. If you do, defeat a rival Unit with cost 3 or less.",
    "retailImageUrl": "v3/retail-art/045.webp"
  },
  {
    "name": "Hanako Arasaka: In a Gilded Cage",
    "nameZh": "荒坂華子：金籠之中",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "ARASAKA",
      "CORPO",
      "NETRUNNER"
    ],
    "cost": 4,
    "power": 1,
    "ram": 2,
    "sellTag": false,
    "entryEffect": "gig-search",
    "abilityZh": "【打出（Play）】查看牌庫頂的 4 張牌。你可以展示任意張費用等於某顆友方委託骰點數的牌，並將它們加入手牌。其餘置於牌庫底。",
    "officialRulesEnglish": "{Play} Search the top 4 cards of your deck. Reveal any number of cards with cost equal to any friendly Gig values and add them to your hand. Bottom-deck the rest.",
    "retailImageUrl": "v3/retail-art/046.webp"
  },
  {
    "name": "Trauma Team Operatives",
    "nameZh": "創傷小組隊員",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "MEDTECH",
      "TRAUMA TEAM"
    ],
    "cost": 6,
    "power": 7,
    "ram": 2,
    "sellTag": false,
    "discount": "trashUnits",
    "abilityZh": "棄牌區中每有一張單位牌，打出此單位的費用便減少 1 €$，最低為 1 €$。",
    "officialRulesEnglish": "Play this Unit for -1 €$ for each Unit in your trash, to a minimum of 1 €$.",
    "retailImageUrl": "v3/retail-art/056.webp"
  },
  {
    "name": "MaxTac Heavy",
    "nameZh": "鎮靜特勤組重裝兵",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "NCPD"
    ],
    "cost": 7,
    "power": 8,
    "ram": 3,
    "sellTag": false,
    "discount": "rivalUnits",
    "abilityZh": "打出此單位時，對手每有 1 個單位，支付費用便減少 1 €$，但最低仍須支付 1 €$。",
    "officialRulesEnglish": "Play this Unit for -1 €$ for each of a Rival’s Units, to a minimum of 1 €$.",
    "retailImageUrl": "v3/retail-art/081.webp"
  },
  {
    "name": "Riot Shield",
    "nameZh": "防暴盾牌",
    "type": "Gear",
    "color": "Green",
    "tags": [
      "WEAPON"
    ],
    "cost": 2,
    "power": 1,
    "ram": 2,
    "sellTag": true,
    "blocker": true,
    "soloTax": 2,
    "abilityZh": "（裝備至友方單位或正面朝上的傳奇角色。）【攔截（Blocker）】（你可以橫置此單位，將對手單位的攻擊改為以此單位為目標。）對手使用【獨武俠（Go Solo）】時，必須額外支付 2 €$。",
    "officialRulesEnglish": "(Equip to a friendly Unit or face-up Legend.) {Blocker} (You may spend this Unit to redirect a rival Unit's attack to it instead.) Rivals must pay +2 €$ to use {Go Solo}.",
    "retailImageUrl": "v3/retail-art/094.webp"
  },
  {
    "name": "Zetatech Berserk",
    "nameZh": "ZETA科技狂暴系統",
    "type": "Gear",
    "color": "Green",
    "tags": [
      "CYBERWARE",
      "ZETATECH"
    ],
    "cost": 6,
    "power": 3,
    "ram": 2,
    "sellTag": true,
    "discount": "legends",
    "abilityZh": "打出此裝備時，你每控制 1 名正面朝上的傳奇角色，支付費用便減少 1 €$，但最低仍須支付 1 €$。",
    "officialRulesEnglish": "Play this Gear for -1 €$ for each friendly face-up Legend, to a minimum of 1 €$.",
    "retailImageUrl": "v3/retail-art/096.webp"
  },
  {
    "name": "Peace Offering",
    "nameZh": "和平獻禮",
    "type": "Program",
    "color": "Green",
    "tags": [
      "BRAINDANCE"
    ],
    "cost": 1,
    "power": null,
    "ram": 1,
    "sellTag": true,
    "programEffect": "copy-gig",
    "abilityZh": "你可以將 1 個委託骰的數值設為與另一個委託骰相同。然後，若你控制一組數值相同的委託骰，抽 1 張牌。",
    "officialRulesEnglish": "You may set a Gig's value to the value of another Gig. Then, if you control a value-pair, draw 1.",
    "retailImageUrl": "v3/retail-art/101.webp"
  },
  {
    "name": "Maman Brigitte: Spirit of Death",
    "nameZh": "碧姬娘娘：死亡之靈",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "MYSTIC",
      "NETRUNNER",
      "VOODOO BOYS"
    ],
    "cost": 5,
    "power": 3,
    "ram": 4,
    "sellTag": false,
    "entryEffect": "discard-two-bottom",
    "abilityZh": "【打出（Play）】你可以棄掉 2 張程式牌。若如此做，將 1 個未裝備任何裝備的對手單位放到其牌庫底部。",
    "officialRulesEnglish": "{Play} You may discard 2 Programs. If you do, bottom-deck a rival unequipped Unit.",
    "retailImageUrl": "v3/retail-art/118.webp"
  },
  {
    "name": "Placide: Voodoo Sentinel",
    "nameZh": "普拉西德：巫毒哨兵",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "GANGER",
      "NETRUNNER",
      "VOODOO BOYS"
    ],
    "cost": 8,
    "power": 10,
    "ram": 2,
    "sellTag": false,
    "entryEffect": "discard-bottom",
    "attackEffect": "discard-bottom",
    "abilityZh": "【打出（Play）】【攻擊（Attack）】可以棄掉一張程式。若如此做，將一個對手單位放到其牌庫底部。",
    "officialRulesEnglish": "{Play} {Attack} You may discard 1 Program. If you do, bottom-deck a rival Unit.",
    "retailImageUrl": "v3/retail-art/123.webp"
  },
  {
    "name": "Three Mouths, One Desire",
    "nameZh": "三張嘴，一個慾望",
    "type": "Program",
    "color": "Blue",
    "tags": [
      "BRAINDANCE",
      "DOLL"
    ],
    "cost": 2,
    "power": null,
    "ram": 3,
    "sellTag": true,
    "programEffect": "min-search",
    "abilityZh": "查看牌庫頂三張牌，將其中一張加入手牌。你每控制一個點數為 1 的委託骰，可以額外加入一張。其餘放到牌庫底部。",
    "officialRulesEnglish": "Search the top 3 cards of your deck. Add 1 to your hand. You may add 1 more for each friendly min Gig. Bottom-deck the rest.",
    "retailImageUrl": "v3/retail-art/137.webp"
  },
  {
    "name": "Unlikely Bond",
    "nameZh": "意想不到的羈絆",
    "type": "Program",
    "color": "Blue",
    "tags": [
      "MAELSTROM",
      "MOX"
    ],
    "cost": 4,
    "power": null,
    "ram": 2,
    "sellTag": true,
    "programEffect": "bottom-pair",
    "abilityZh": "將一個就緒狀態的友方單位放到其牌庫底部。若如此做，將一個已橫置的對手單位放到其牌庫底部。",
    "officialRulesEnglish": "Bottom-deck a ready friendly Unit. If you do, bottom-deck a spent rival Unit.",
    "retailImageUrl": "v3/retail-art/140.webp"
  },
  {
    "name": "Adam Smasher: Ender of Legends",
    "nameZh": "亞當・碎骨：傳奇終結者",
    "type": "Legend",
    "color": "Red",
    "tags": [
      "ARASAKA",
      "MERC"
    ],
    "cost": 9,
    "power": 9,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "goSolo": true,
    "legendEffect": "smasher",
    "entryEffect": "defeat-any",
    "abilityZh": "【獨武俠（Go Solo）】支付這張傳奇角色的費用，將其以重置狀態作為單位打出。本回合可以攻擊；離開戰場時，將其移出遊戲。【打出（Play）】擊敗一個對手單位。",
    "officialRulesEnglish": "{Go Solo} (Pay this Legend's cost to play it as a ready Unit. It can attack this turn. If it leaves the field, remove it from the game.) {Play} Defeat a rival Unit.",
    "retailImageUrl": "v3/retail-art/001.webp"
  },
  {
    "name": "V: Streetkid",
    "nameZh": "V：街頭小子",
    "type": "Legend",
    "color": "Red",
    "tags": [
      "MERC"
    ],
    "cost": 5,
    "power": 6,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "goSolo": true,
    "legendEffect": "streetkid",
    "abilityZh": "【呼叫（Call）】將牌庫頂的 3 張牌置入棄牌區，然後從自己的棄牌區選擇 1 張具有「幻舞（BRAINDANCE）」類別的程式牌加入手牌。【獨武俠（Go Solo）】支付這張傳奇角色的費用，將其以重置狀態作為單位打出。本回合可以攻擊；離開戰場時，將其移出遊戲。",
    "officialRulesEnglish": "{Call} Trash 3. Then, add 1 BRAINDANCE Program from your trash to your hand. {Go Solo} (Pay this Legend's cost to play it as a ready Unit. It can attack this turn. If it leaves the field, remove it from the game.)",
    "retailImageUrl": "v3/retail-art/005A.jpg"
  },
  {
    "name": "Animals Wrecker",
    "nameZh": "蠻獸派破壞者",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "ANIMAL",
      "GANGER"
    ],
    "cost": 6,
    "power": 10,
    "ram": 3,
    "sellTag": false,
    "abilityZh": "無額外卡牌能力。（風味文字：要像他們一樣粉碎骨頭，可得消耗不少能量。）",
    "officialRulesEnglish": "[Flavour Text] Takes a lot of juice to break bones like they do.",
    "retailImageUrl": "v3/retail-art/007.webp"
  },
  {
    "name": "Octant",
    "nameZh": "八旋翼無人機",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "DRONE",
      "MILITECH",
      "ZETATECH"
    ],
    "cost": 7,
    "power": 8,
    "ram": 4,
    "sellTag": false,
    "discount": "highGigs",
    "abilityZh": "你每控制一顆點數為 8 以上的友方委託骰，打出此單位的費用便減少 1 歐元，最低為 1 歐元。",
    "officialRulesEnglish": "Play this Unit for -1 €$ for each friendly Gig with 8+ value, to a minimum of 1 €$.",
    "retailImageUrl": "v3/retail-art/015.webp"
  },
  {
    "name": "V: Roamer of the Badlands",
    "nameZh": "V：惡地漫遊者",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "MERC",
      "NOMAD"
    ],
    "cost": 5,
    "power": 6,
    "ram": 2,
    "sellTag": false,
    "boostStolen": true,
    "endHighDraw": true,
    "abilityZh": "每當此單位奪取一顆委託骰時，使該委託骰點數最多提高 5。在你的回合結束時，如果你控制至少兩顆點數為 8 以上的委託骰，抽 1 張牌。",
    "officialRulesEnglish": "When this Unit steals a Gig, increase it by up to 5. At the end of your turn, if you control 2 or more Gigs with 8+ value, draw 1.",
    "retailImageUrl": "v3/retail-art/020.webp"
  },
  {
    "name": "Bonnie and Clyde",
    "nameZh": "雌雄大盜",
    "type": "Program",
    "color": "Red",
    "tags": [
      "BRAINDANCE"
    ],
    "cost": 3,
    "power": null,
    "ram": 3,
    "sellTag": true,
    "programEffect": "defeat-four",
    "abilityZh": "擊敗一個戰力 4 以下的對手單位。如果對手控制的委託骰數量比你至少多 2 顆，你可以改為擊敗兩個符合條件的單位。",
    "officialRulesEnglish": "Defeat a rival Unit with power 4 or less. You may defeat 2 instead if a Rival controls at least 2 Gigs more than you.",
    "retailImageUrl": "v3/retail-art/029.webp"
  },
  {
    "name": "Carnage at the Colosseum",
    "nameZh": "競技場大屠殺",
    "type": "Program",
    "color": "Red",
    "tags": [
      "BRAINDANCE",
      "EXTREME"
    ],
    "cost": 6,
    "power": null,
    "ram": 3,
    "sellTag": true,
    "discount": "highGigs",
    "programEffect": "defeat-weaker",
    "abilityZh": "你每控制一顆點數為 8 以上的友方委託骰，打出此程式牌的費用便減少 1 歐元，最低為 1 歐元。擊敗一個戰力低於某個友方單位的對手單位。",
    "officialRulesEnglish": "Play this Program for -1 €$ for each friendly Gig with 8+ value, to a minimum of 1 €$. Defeat a rival Unit with less power than a friendly Unit.",
    "retailImageUrl": "v3/retail-art/030.webp"
  },
  {
    "name": "Caliber: Totentanz's Top Dog",
    "nameZh": "卡利柏：死之舞的頭號打手",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "GANGER",
      "MAELSTROM"
    ],
    "cost": 5,
    "power": 5,
    "ram": 2,
    "sellTag": false,
    "entryEffect": "defeat-cheap",
    "defeatEffect": "matching-discard",
    "abilityZh": "【打出（Play）】擊敗一個費用為 2 以下的對手單位。【被擊敗（Defeated）】一名對手棄 1 張牌。如果棄掉的牌費用等於某顆友方委託骰的點數，該對手再棄 1 張牌。",
    "officialRulesEnglish": "{Play} Defeat a rival Unit with cost 2 or less. {Defeated} A Rival discards 1. If the card's cost equals the value of a friendly Gig, that Rival discards 1 more.",
    "retailImageUrl": "v3/retail-art/044.webp"
  },
  {
    "name": "Saul Bright: Stormrider",
    "nameZh": "索爾・布萊特：風暴騎士",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "ALDECALDO",
      "NOMAD"
    ],
    "cost": 8,
    "power": 14,
    "ram": 2,
    "sellTag": false,
    "attackAura": 2,
    "endReadyThree": true,
    "abilityZh": "其他友方單位攻擊時，戰力 +2。在你的回合結束時，重置最多 3 個友方單位。",
    "officialRulesEnglish": "Other friendly Units have +2 power while attacking. At the end of your turn, ready up to 3 friendly Units.",
    "retailImageUrl": "v3/retail-art/089.webp"
  },
  {
    "name": "Sasha Yakovleva: Won't Let You Down",
    "nameZh": "莎夏・雅科夫列娃：絕不讓你失望",
    "type": "Legend",
    "color": "Blue",
    "tags": [
      "MAINE'S CREW",
      "MERC",
      "NETRUNNER"
    ],
    "cost": 5,
    "power": 0,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "goSolo": true,
    "legendEffect": "sasha",
    "attackEffect": "reveal-power",
    "defeatEffect": "rival-discard",
    "abilityZh": "【獨武俠（Go Solo）】【攻擊（Attack）】展示牌庫頂端的 1 張牌，並將其加入手牌。本回合此單位獲得等同該牌費用的戰力加成。\n【被擊敗（Defeated）】對手棄掉 1 張手牌。",
    "officialRulesEnglish": "{Go Solo} {Attack} Reveal the top card of your deck and add it to your hand. This Unit gains power equal to that card's cost this turn. {Defeated} A Rival discards 1.",
    "retailImageUrl": "v3/retail-art/109.webp"
  },
  {
    "name": "Misty Olszewski: Mender of Broken Spirits",
    "nameZh": "迷霧・奧爾謝夫斯基：療癒破碎心靈",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "MYSTIC"
    ],
    "cost": 3,
    "power": 0,
    "ram": 2,
    "sellTag": false,
    "cannotAttack": true,
    "endGuess": true,
    "abilityZh": "此單位無法攻擊。在你的回合結束時，選擇一種卡牌類型，然後展示牌庫頂端的 1 張牌。若該牌屬於所選類型，將其加入手牌並重置 1 枚歐元籌碼；否則將其棄置。（單位、裝備與程式皆為卡牌類型。）",
    "officialRulesEnglish": "This Unit can't attack. At the end of your turn, choose a card type. Then, reveal the top card of your deck. If it's the chosen type, add it to your hand and ready 1 Eddie. Otherwise, trash it. (Unit, Gear, and Program are card types.)",
    "retailImageUrl": "v3/retail-art/119.webp"
  },
  {
    "name": "Chrome Reverie",
    "nameZh": "鉻金綺夢",
    "type": "Program",
    "color": "Blue",
    "tags": [
      "BRAINDANCE"
    ],
    "cost": 3,
    "power": null,
    "ram": 1,
    "sellTag": true,
    "programEffect": "lock-attack",
    "abilityZh": "一個對手單位直到你的下個回合前都無法攻擊。若你控制點數為 1 的委託骰，可以免費呼叫一名傳奇角色。（每回合只能呼叫一次。）",
    "officialRulesEnglish": "A rival Unit can't attack until your next turn. If you control a min Gig, you may Call a Legend for free. (You can only Call a Legend once per turn.)",
    "retailImageUrl": "v3/retail-art/131.webp"
  },
  {
    "name": "Pyramid Song",
    "nameZh": "金字塔之歌",
    "type": "Program",
    "color": "Blue",
    "tags": [
      "BRAINDANCE"
    ],
    "cost": 3,
    "power": null,
    "ram": 3,
    "sellTag": true,
    "programEffect": "pyramid",
    "abilityZh": "選擇一項；若友方四面骰是點數為 1 的委託骰，改為兩項都選：本回合一個對手單位戰力 -4；或將一個戰力為 0 的對手單位放到其牌庫底部。",
    "officialRulesEnglish": "Choose one effect. If a friendly d4 is a min Gig, choose both instead. Give a rival Unit -4 power this turn. // Bottom-deck a rival Unit with power 0.",
    "retailImageUrl": "v3/retail-art/135.webp"
  },
  {
    "name": "Towerfall",
    "nameZh": "高塔崩塌",
    "type": "Program",
    "color": "Blue",
    "tags": [
      "BRAINDANCE"
    ],
    "cost": 6,
    "power": null,
    "ram": 4,
    "sellTag": true,
    "programEffect": "towerfall",
    "abilityZh": "選擇一項；若你的街頭聲望低於對手，改為兩項都選：本回合所有對手單位戰力 -5；或將所有戰力為 0 的對手單位放到其牌庫底部。",
    "officialRulesEnglish": "Choose one effect. If you have less ☆ (Street Cred) than a Rival, choose both instead. Give all rival Units -5 power this turn. // Bottom-deck all rival Units with power 0.",
    "retailImageUrl": "v3/retail-art/138.webp"
  },
  {
    "name": "Dexter DeShawn: Off the Grid",
    "nameZh": "德克斯特・德尚：銷聲匿跡",
    "type": "Legend",
    "color": "Red",
    "tags": [
      "FIXER"
    ],
    "cost": null,
    "power": null,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "legendEffect": "dexter-grid",
    "callMode": "boost",
    "spendGig": 2,
    "abilityZh": "【呼叫（Call）】選擇一項效果：本回合一個友方單位戰力 +2；或抽 1 張牌。【橫置（Spend）】使一顆委託骰的點數最多提高 2。",
    "officialRulesEnglish": "{Call} Choose one effect. Give a friendly Unit +2 power this turn. // Draw 1. {Spend}: Increase a Gig by up to 2.",
    "retailImageUrl": "v3/retail-art/002.webp"
  },
  {
    "name": "Royce: Psycho on the Edge",
    "nameZh": "羅伊斯：瀕臨瘋狂",
    "type": "Legend",
    "color": "Red",
    "tags": [
      "MAELSTROM",
      "GANGER"
    ],
    "cost": 6,
    "power": 6,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "legendEffect": "royce",
    "goSolo": true,
    "ownGearBonus": 2,
    "abilityZh": "【獨武俠（Go Solo）】支付這張傳奇角色的費用，將其以重置狀態作為單位打出。本回合可以攻擊；離開戰場時，將其移出遊戲。在你的回合中，此傳奇角色每裝備一張裝備卡，戰力便 +2。",
    "officialRulesEnglish": "{Go Solo} (Pay this Legend's cost to play it as a ready Unit. It can attack this turn. If it leaves the field, remove it from the game.) During your turn, this Legend has +2 power for each of its equipped Gear.",
    "retailImageUrl": "v3/retail-art/004.webp"
  },
  {
    "name": "Deadman Transmitter",
    "nameZh": "死亡訊號發射器",
    "type": "Gear",
    "color": "Red",
    "tags": [
      "CYBERWARE",
      "TRAUMA TEAM"
    ],
    "cost": 3,
    "power": 1,
    "ram": 3,
    "sellTag": true,
    "preventDefeat": true,
    "abilityZh": "（裝備給友方單位或正面朝上的傳奇角色。）如果裝備此卡的單位即將被擊敗，改為擊敗裝備在該單位上的「死亡訊號發射器」。",
    "officialRulesEnglish": "(Equip to a friendly Unit or face-up Legend.) If this Unit would be defeated, defeat its \"DEADMAN TRANSMITTER\" instead.",
    "retailImageUrl": "v3/retail-art/024.webp"
  },
  {
    "name": "Muamar Reyes: El Capitán",
    "nameZh": "穆阿瑪・雷耶斯：酋長",
    "type": "Legend",
    "color": "Yellow",
    "tags": [
      "FIXER"
    ],
    "cost": null,
    "power": null,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "legendEffect": "muamar",
    "callMode": "protect",
    "spendGig": 1,
    "abilityZh": "【呼叫（Call）】選擇一項效果：本回合一個友方單位不會在戰鬥中被擊敗；或抽 1 張牌。【橫置（Spend）】將一顆委託骰的點數調整 1。",
    "officialRulesEnglish": "{Call} Choose one effect. A friendly Unit can't be defeated in a fight this turn. // Draw 1. {Spend} Adjust a Gig by 1.",
    "retailImageUrl": "v3/retail-art/038.webp"
  },
  {
    "name": "Rogue Amendiares: Preem Solo",
    "nameZh": "若惡・阿曼迪亞蕾絲：頂尖獨武俠",
    "type": "Legend",
    "color": "Yellow",
    "tags": [
      "MERC"
    ],
    "cost": 7,
    "power": 7,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "legendEffect": "rogue",
    "goSolo": true,
    "abilityZh": "【獨武俠（Go Solo）】支付此傳奇角色的費用，將其作為重置狀態的單位打出。本回合可以攻擊；離開戰場時將其移出遊戲。每當友方傳奇角色奪取委託骰時，若該骰點數為偶數，抽 1 張牌；若為奇數，則一名對手棄 1 張牌。",
    "officialRulesEnglish": "{Go Solo} (Pay this Legend's cost to play it as a ready Unit. It can attack this turn. If it leaves the field, remove it from the game.) When a friendly Legend steals a Gig, if its value is even, draw 1. If its value is odd, a Rival discards 1.",
    "retailImageUrl": "v3/retail-art/040.webp"
  },
  {
    "name": "Adrenaline Converter",
    "nameZh": "腎上腺素轉換器",
    "type": "Gear",
    "color": "Yellow",
    "tags": [
      "CYBERWARE",
      "MEDTECH"
    ],
    "cost": 2,
    "power": 3,
    "ram": 4,
    "sellTag": true,
    "catchupSpeed": true,
    "abilityZh": "（裝備給友方單位或正面朝上的傳奇角色。）若對手控制的委託骰比你至少多 2 顆，裝備此卡的單位便具有【腎上腺素（Adrenaline）】。（該單位可以在打出的當回合攻擊。）",
    "officialRulesEnglish": "(Equip to a friendly Unit or face-up Legend.) If a Rival controls at least 2 more Gigs than you, this Unit has {Adrenaline}. (This Unit can attack the turn it's played.)",
    "retailImageUrl": "v3/retail-art/059.webp"
  },
  {
    "name": "Gorilla Arms",
    "nameZh": "大猩猩手臂",
    "type": "Gear",
    "color": "Yellow",
    "tags": [
      "CYBERWARE"
    ],
    "cost": 4,
    "power": 3,
    "ram": 3,
    "sellTag": true,
    "extraSteal": true,
    "abilityZh": "（裝備給友方單位或正面朝上的傳奇角色。）每回合此單位第一次奪取至少一顆委託骰時，再奪取一顆對手委託骰，其點數不得與任何友方委託骰相同。",
    "officialRulesEnglish": "(Equip to a friendly Unit or face-up Legend.) The first time this Unit steals 1 or more Gigs each turn, steal a rival Gig with a value not shared by a friendly Gig.",
    "retailImageUrl": "v3/retail-art/060.webp"
  },
  {
    "name": "Padre: Man of the Cross",
    "nameZh": "神父：信仰十字架之人",
    "type": "Legend",
    "color": "Green",
    "tags": [
      "FIXER",
      "GANGER",
      "VALENTINO"
    ],
    "cost": null,
    "power": null,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "legendEffect": "padre",
    "callMode": "spend",
    "spendCopy": true,
    "abilityZh": "【呼叫（Call）】選擇一項效果：橫置一個對手單位；或抽 1 張牌。【橫置（Spend）】將一名玩家控制的一顆委託骰點數，設定為另一名玩家所控制的一顆委託骰的點數。",
    "officialRulesEnglish": "{Call} Choose one effect. Spend a rival Unit. // Draw 1. {Spend} Set a player's Gig to the same value as another player's Gig.",
    "retailImageUrl": "v3/retail-art/074.webp"
  },
  {
    "name": "Judy Álvarez: Braindance Maestro",
    "nameZh": "茱蒂・艾法瑞茲：幻舞大師",
    "type": "Legend",
    "color": "Blue",
    "tags": [
      "GANGER",
      "MOX",
      "TECHIE"
    ],
    "cost": null,
    "power": null,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "legendEffect": "judy",
    "abilityZh": "當你打出幻舞程式時，本回合使 1 個友方單位戰力 +1。\n【橫置（Spend）】將牌庫頂端的 1 張牌棄置。若該牌是程式，你可以將其加入手牌。",
    "officialRulesEnglish": "When you play a BRAINDANCE Program, give a friendly Unit +1 power this turn. {Spend} Trash the top card of your deck. If it's a Program, you may add it to your hand.",
    "retailImageUrl": "v3/retail-art/108.webp"
  },
  {
    "name": "Wakako Okada: Peace and Harmony",
    "nameZh": "岡田和歌子：和平與和諧",
    "type": "Legend",
    "color": "Blue",
    "tags": [
      "FIXER",
      "TYGER CLAWS"
    ],
    "cost": null,
    "power": null,
    "ram": 2,
    "sellTag": true,
    "isLegend": true,
    "legendEffect": "wakako",
    "callMode": "weaken",
    "spendGig": -2,
    "abilityZh": "【呼叫（Call）】選擇一項效果：本回合使 1 個對手單位戰力 -2；或抽 1 張牌。\n【橫置（Spend）】使 1 個委託骰的數值降低最多 2。",
    "officialRulesEnglish": "{Call} Choose one effect. Give a rival Unit -2 power this turn. // Draw 1. {Spend}: Decrease a Gig by up to 2.",
    "retailImageUrl": "v3/retail-art/110.webp"
  },
  {
    "nameZh": "銀手強尼：戰鬥永不止息",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "MERC",
      "ROCKER",
      "SAMURAI"
    ],
    "abilityZh": "每回合此單位第一次贏得戰鬥時，將其重置。此單位與具有「企業人員（CORPO）」類別的單位戰鬥時，必定獲勝。",
    "name": "Johnny Silverhand: Never Stop Fighting",
    "cost": 6,
    "power": 8,
    "ram": 2,
    "officialRulesEnglish": "The first time this Unit wins a fight each turn, ready it. This Unit wins all fights against CORPO Units.",
    "winsCorpo": true,
    "readyFirstWin": true,
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/011.webp"
  },
  {
    "nameZh": "毀滅的慾望",
    "type": "Program",
    "color": "Red",
    "tags": [
      "GANGER"
    ],
    "abilityZh": "本回合下一次有友方單位以至少高出對手 3 點的戰力贏得戰鬥時，該單位也會奪取一顆委託骰。",
    "name": "Appetite for Destruction",
    "cost": 3,
    "power": null,
    "ram": 4,
    "officialRulesEnglish": "The next time a friendly Unit wins a fight by 3+ power this turn, it also steals a Gig.",
    "programEffect": "appetite",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/028.webp"
  },
  {
    "nameZh": "亞當・碎骨：鋼鐵凌駕血肉",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "ARASAKA",
      "MERC"
    ],
    "abilityZh": "【打出（Play）】擊敗場上所有其他單位。",
    "name": "Adam Smasher: Metal Over Meat",
    "cost": 9,
    "power": 15,
    "ram": 6,
    "officialRulesEnglish": "{Play} Defeat all other Units.",
    "entryEffect": "wipe-others",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/041.webp"
  },
  {
    "nameZh": "維克・威科特：拋開幻想",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "RIPPERDOC"
    ],
    "abilityZh": "每回合你打出的第一張「義體（CYBERWARE）」裝備牌，費用減少 3 €$，最低為 1 €$。",
    "name": "Viktor Vektor: Drop Your Illusions",
    "cost": 5,
    "power": 5,
    "ram": 2,
    "officialRulesEnglish": "Play your first CYBERWARE Gear each turn for -3 €$, to a minimum of 1 €$.",
    "cyberDiscount": 3,
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/057.webp"
  },
  {
    "nameZh": "黑藍寶石秀場盜錄",
    "type": "Program",
    "color": "Yellow",
    "tags": [
      "BRAINDANCE"
    ],
    "abilityZh": "變賣你牌庫頂的一張牌。如果你同時控制一顆偶數點數與一顆奇數點數的委託骰，抽 2 張牌。",
    "name": "Bootleg Black Sapphire Show",
    "cost": 5,
    "power": null,
    "ram": 4,
    "officialRulesEnglish": "Sell the top card of your deck. If you control a Gig with an even value and a Gig with an odd value, draw 2.",
    "programEffect": "bootleg",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/066.webp"
  },
  {
    "nameZh": "承受餘波",
    "type": "Program",
    "color": "Yellow",
    "tags": [
      "PLAN"
    ],
    "abilityZh": "每位玩家各自擊敗一個自己控制的單位。",
    "name": "Live with the Aftermath",
    "cost": 3,
    "power": null,
    "ram": 3,
    "officialRulesEnglish": "Each player defeats one of their Units.",
    "programEffect": "aftermath",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/068.webp"
  },
  {
    "nameZh": "安全限制解除",
    "type": "Program",
    "color": "Yellow",
    "tags": [
      "QUICKHACK"
    ],
    "abilityZh": "【快速反應（Quick）】本回合下一次友方單位在戰鬥中落敗時，擊敗與它交戰的對手單位。",
    "name": "Safety Override",
    "cost": 2,
    "power": null,
    "ram": 3,
    "officialRulesEnglish": "{Quick} The next time a friendly Unit loses a fight this turn, defeat the opposing rival Unit.",
    "programEffect": "safety",
    "quick": true,
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/069.webp"
  },
  {
    "nameZh": "荒坂華子：皇帝之女",
    "type": "Legend",
    "color": "Green",
    "tags": [
      "ARASAKA",
      "CORPO",
      "NETRUNNER"
    ],
    "abilityZh": "【橫置（Spend）】交換一顆友方委託骰與一顆對手委託骰。你的回合開始時，你每控制一對點數相同的友方委託骰，抽 1 張牌。",
    "name": "Hanako Arasaka: Daughter of the Emperor",
    "cost": null,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "{Spend} Swap a friendly Gig with a rival Gig. At the start of your turn, draw 1 for each friendly value-pair of Gigs.",
    "isLegend": true,
    "legendEffect": "hanako",
    "spendSwap": true,
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/072.webp"
  },
  {
    "nameZh": "太平洲竄網使",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "NETRUNNER"
    ],
    "abilityZh": "【打出（Play）】若你的街頭聲望為偶數，選擇 1 個對手單位；該單位在你的下個回合前無法重置。",
    "name": "Pacifica Netrunner",
    "cost": 4,
    "power": 1,
    "ram": 2,
    "officialRulesEnglish": "{Play} If your Street Cred is an even number, a rival Unit can't ready until your next turn.",
    "entryEffect": "lock-ready",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/084.webp"
  },
  {
    "nameZh": "佩佩・納哈羅：連上兩班",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "VALENTINO"
    ],
    "abilityZh": "【攻擊（Attack）】若你控制一組數值相同的委託骰，可重置傳奇區中最多 2 名友方傭兵傳奇角色。",
    "name": "Pepe Najarro: Working Doubles",
    "cost": 4,
    "power": 6,
    "ram": 2,
    "officialRulesEnglish": "{Attack} If you control a value-pair of Gigs, ready up to 2 MERC Legends in your Legends area.",
    "attackEffect": "ready-merc",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/086.webp"
  },
  {
    "nameZh": "小田三太夫：華子的護衛",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "ARASAKA",
      "CORPO"
    ],
    "abilityZh": "【打出（Play）】你每控制一組數值相同的委託骰，便橫置 1 個對手單位。此單位在打出的當回合便可攻擊對手單位。",
    "name": "Sandayu Oda: Hanako's Guardian",
    "cost": 7,
    "power": 8,
    "ram": 2,
    "officialRulesEnglish": "{Play} Spend a rival Unit for each friendly value-pair of Gigs. This Unit can attack rival Units the turn it's played.",
    "entryEffect": "pair-spend",
    "earlyUnitAttack": true,
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/088.webp"
  },
  {
    "nameZh": "記憶復發",
    "type": "Program",
    "color": "Green",
    "tags": [
      "BRAINDANCE"
    ],
    "abilityZh": "橫置 1 個對手單位。該單位在你的下個回合前無法重置。若你的街頭聲望為偶數，抽 1 張牌。",
    "name": "Memory Relapse",
    "cost": 4,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "Spend a rival Unit. It can't ready until your next turn. If your Street Cred is an even number, draw 1.",
    "programEffect": "memory",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/100.webp"
  },
  {
    "nameZh": "燒腦",
    "type": "Program",
    "color": "Green",
    "tags": [
      "QUICKHACK"
    ],
    "abilityZh": "【快速反應（Quick）】本回合中，1 個友方單位與對手單位戰鬥時，你每控制 1 名正面朝上的傳奇角色，該單位戰力便 +1。",
    "name": "Synapse Burnout",
    "cost": 1,
    "power": null,
    "ram": 1,
    "officialRulesEnglish": "{Quick} A friendly Unit has +1 power for each friendly face-up Legend while fighting rival Units this turn.",
    "programEffect": "synapse",
    "quick": true,
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/102.webp"
  },
  {
    "nameZh": "取得控制權",
    "type": "Program",
    "color": "Green",
    "tags": [
      "QUICKHACK"
    ],
    "abilityZh": "【快速反應（Quick）】本回合 1 個對手單位奪取的委託骰數量減少 1。若該單位具有 AI、無人機或載具標籤，抽 1 張牌。",
    "name": "Take Control",
    "cost": 2,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "{Quick} A rival Unit steals 1 fewer Gig this turn. If that Unit is an AI, DRONE, or VEHICLE, draw 1.",
    "programEffect": "control",
    "quick": true,
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/103.webp"
  },
  {
    "nameZh": "梅若迪絲・史陶特：冷酷企業人",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "CORPO",
      "MILITECH"
    ],
    "abilityZh": "【攔截（Blocker）】此單位與傳奇角色戰鬥時，戰力 +2。每當對手調整或交換一顆以上的友方委託骰時，你可以從自己的棄牌區選擇一張卡加入手牌。",
    "name": "Meredith Stout: Stone Cold Corpo",
    "cost": 4,
    "power": 5,
    "ram": 1,
    "officialRulesEnglish": "{Blocker} This Unit has +2 power while fighting a Legend. When a Rival adjusts or swaps 1 or more friendly Gigs, you may add a card from your trash to your hand.",
    "blocker": true,
    "legendFighter": true,
    "recoverOnGig": true,
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/014.webp"
  },
  {
    "nameZh": "引爆",
    "type": "Program",
    "color": "Red",
    "tags": [
      "QUICKHACK"
    ],
    "abilityZh": "【快速反應（Quick）】擊敗一張戰力 2 以下的對手裝備牌。",
    "name": "Detonate",
    "cost": 1,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "{Quick} Defeat a rival Gear with power 2 or less.",
    "programEffect": "detonate",
    "quick": true,
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/031.webp"
  },
  {
    "nameZh": "神機錯亂",
    "type": "Program",
    "color": "Yellow",
    "tags": [
      "QUICKHACK"
    ],
    "abilityZh": "【快速反應（Quick）】本回合一個已裝備的單位，每裝備一張裝備牌便獲得 +3 戰力。如果該單位奪取委託骰或參與戰鬥，在本回合結束時擊敗它。",
    "name": "Cyberpsychosis",
    "cost": 3,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "{Quick} Give an equipped Unit +3 power this turn for each of its equipped Gears. If that Unit steals or fights, defeat it at the end of this turn.",
    "programEffect": "cyber",
    "quick": true,
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/067.webp"
  },
  {
    "nameZh": "帕娜・帕瑪：家族的力量",
    "type": "Unit",
    "color": "Green",
    "tags": [
      "ALDECALDO",
      "MERC",
      "NOMAD"
    ],
    "abilityZh": "在你的回合中，你可以免費呼叫一名傳奇角色。【攻擊（Attack）】棄掉 1 張牌。若如此做，每有一名友方正面朝上的傳奇角色，便抽 1 張牌。",
    "name": "Panam Palmer: Strength Through Family",
    "cost": 6,
    "power": 6,
    "ram": 4,
    "officialRulesEnglish": "During your turn, you may Call a Legend for free. {Attack} Discard 1. If you do, draw 1 for each friendly face-up Legend.",
    "freeCallAura": true,
    "attackEffect": "discard-legends",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/085.webp"
  },
  {
    "nameZh": "山丘上的愚者",
    "type": "Program",
    "color": "Green",
    "tags": [
      "MERC"
    ],
    "abilityZh": "展示牌庫頂端的 2 張牌。由對手選擇讓你將這些牌加入手牌，或將其棄置。若將其棄置，則抽 2 張牌。",
    "name": "Fool on the Hill",
    "cost": 2,
    "power": null,
    "ram": 3,
    "officialRulesEnglish": "Reveal the top 2 cards of your deck. A Rival chooses whether you add them to your hand or trash them. If you trash them, draw 2.",
    "programEffect": "fool",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/099.webp"
  },
  {
    "nameZh": "夜曲 OP55 N1",
    "type": "Program",
    "color": "Blue",
    "tags": [
      "ARASAKA",
      "PLAN"
    ],
    "abilityZh": "若你的合事佬區為空，打出此程式只需 1 €$。選擇一項：抽兩張牌；使一個單位直到你的下個回合前無法攻擊；或本回合一名友方傳奇角色使用【獨武俠（Go Solo）】的費用減少 2 €$，最低 1 €$。",
    "name": "Nocturne OP55 N1",
    "cost": 3,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "If your fixer area is empty, play this Program for 1 €$. Choose one effect. Draw 2. // A Unit can't attack until your next turn. // A friendly Legend may use {Go Solo} for -2 €$ this turn, to a minimum of 1 €$.",
    "programEffect": "nocturne",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/134.webp"
  },
  {
    "nameZh": "銀手強尼：搖滾叛逆者",
    "type": "Legend",
    "color": "Red",
    "tags": [
      "MERC",
      "ROCKER",
      "SAMURAI"
    ],
    "abilityZh": "支付 2 歐元並【橫置（Spend）】：一個友方單位在打出的當回合，可以攻擊已橫置的對手單位。如果該單位具有「搖滾客（ROCKER）」類別，本回合戰力再 +2。你每控制一顆點數為 8 以上的友方委託骰，此能力的費用便減少 1 歐元。",
    "name": "Johnny Silverhand: Rocking Renegade",
    "cost": null,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "2 €$, {Spend} A friendly Unit can attack spent rival Units the turn it's played. If it's a ROCKER Unit, also give it +2 power this turn. This effect costs -1 €$ for each friendly Gig with 8+ value.",
    "abilityKey": "johnny",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/003.webp",
    "isLegend": true,
    "legendEffect": "johnny"
  },
  {
    "nameZh": "El Sombrerón：緩慢的復仇",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "GANGER",
      "VALENTINO"
    ],
    "abilityZh": "【攻擊（Attack）】你可以支付 2 歐元。若如此做，本回合此單位獲得的額外戰力，等同於你控制的一顆已達面數上限的委託骰點數。",
    "name": "El Sombrerón: La Venganza Lenta",
    "cost": 5,
    "power": 4,
    "ram": 4,
    "officialRulesEnglish": "{Attack} You may pay 2 €$. If you do, this Unit gains power equal to a friendly max Gig this turn.",
    "abilityKey": "sombreron",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/009.webp"
  },
  {
    "nameZh": "荒坂賴宣：鋼鐵之龍",
    "type": "Unit",
    "color": "Red",
    "tags": [
      "ARASAKA",
      "CORPO"
    ],
    "abilityZh": "【打出（Play）】你可以從手牌或棄牌區免費打出一張費用 4 以下的單位牌；該單位本回合可以攻擊對手單位。每回合第一次有「荒坂（ARASAKA）」單位被擊敗時，抽 1 張牌。",
    "name": "Yorinobu Arasaka: Steel Dragon",
    "cost": 7,
    "power": 9,
    "ram": 3,
    "officialRulesEnglish": "{Play} You may play a Unit with cost 4 or less from your hand or trash for free. It can attack rival Units this turn. The first time an ARASAKA Unit is defeated each turn, draw 1.",
    "abilityKey": "steel",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/022.webp"
  },
  {
    "nameZh": "槍口外交",
    "type": "Program",
    "color": "Red",
    "tags": [
      "GANGER",
      "PLAN"
    ],
    "abilityZh": "讓一個友方單位獲得下列兩項效果。如果你的街頭聲望低於對手，則改由對手為你選擇其中一項：① 該單位本回合下一次攻擊時，可以攻擊處於重置狀態的單位；② 本回合該單位戰力 +3。",
    "name": "Gunpoint Diplomacy",
    "cost": 4,
    "power": null,
    "ram": 3,
    "officialRulesEnglish": "Give a friendly Unit these effects. If you have less ☆ (Street Cred) than a Rival, they instead choose one effect for you. The next time this Unit attacks this turn, it may attack ready Units. // Give this Unit +3 power this turn.",
    "abilityKey": "diplomacy",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/032.webp",
    "programEffect": "diplomacy"
  },
  {
    "nameZh": "傻傻：漩戰幫槍手",
    "type": "Legend",
    "color": "Yellow",
    "tags": [
      "GANGER",
      "MAELSTROM"
    ],
    "abilityZh": "【呼叫（Call）】你可以擊敗一張友方裝備牌。若如此做，抽 2 張牌；否則抽 1 張牌。【快速反應（Quick）】支付 1 歐元並【橫置（Spend）】：本回合一個友方單位每裝備一張裝備牌，戰力便 +1。",
    "name": "Dum Dum: Maelstrom Triggerman",
    "cost": null,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "{Call} You may defeat a friendly Gear. If you do, draw 2. Otherwise, draw 1. {Quick} 1 €$, {Spend} Give a friendly Unit +1 power this turn for each of its equipped Gear.",
    "abilityKey": "dum",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/036.webp",
    "isLegend": true,
    "legendEffect": "dum"
  },
  {
    "nameZh": "凱瑞・歐羅迪恩：吉他、態度、觀眾",
    "type": "Legend",
    "color": "Yellow",
    "tags": [
      "ROCKER",
      "SAMURAI"
    ],
    "abilityZh": "每當你從合事佬區擲入一顆委託骰時，可以忽略結果並重新擲骰一次。每當你擲出一顆委託骰的最小或最大點數時，抽 1 張牌；如果那是二十面骰（d20），則改為抽 3 張。",
    "name": "Kerry Eurodyne: Axe, Attitude, Audience",
    "cost": null,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "When you roll in a Gig from your fixer area, you may ignore the result and reroll it once. When you roll a min or max value on a Gig, draw 1. If it's a d20, draw 3 instead.",
    "abilityKey": "kerry",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/037.webp",
    "isLegend": true,
    "legendEffect": "kerry"
  },
  {
    "nameZh": "大河・瓦德：追查中的警探",
    "type": "Legend",
    "color": "Yellow",
    "tags": [
      "NCPD"
    ],
    "abilityZh": "【快速反應（Quick）】【橫置（Spend）】從手牌免費打出一張費用 2 以下的裝備牌。每當一個裝備了裝備牌的友方單位被擊敗時，查看牌庫頂的 2 張牌，並將其中 1 張置入棄牌區。",
    "name": "River Ward: Detective on the Hunt",
    "cost": null,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "{Quick} {Spend} Play a Gear with cost 2 or less from your hand for free. When a friendly equipped Unit is defeated, search the top 2 cards of your deck and trash 1.",
    "abilityKey": "river",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/039.webp",
    "isLegend": true,
    "legendEffect": "river"
  },
  {
    "nameZh": "艾特・坎寧安：魔偶之母",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "MERC",
      "NETRUNNER"
    ],
    "abilityZh": "每當一個已裝備的友方單位或傳奇角色橫置時，抽 1 張牌。當對手單位即將奪取委託骰時，你可以棄掉 1 張費用等於該骰點數的牌。若如此做，該委託骰便不會被奪取。",
    "name": "Alt Cunningham: Mother of Daemons",
    "cost": 7,
    "power": 8,
    "ram": 3,
    "officialRulesEnglish": "When a friendly equipped Unit or Legend is spent, draw 1. When a rival Unit would steal a Gig, you may discard 1 with cost equal to that Gig's value. If you do, the Gig isn't stolen.",
    "abilityKey": "mother",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/042.webp"
  },
  {
    "nameZh": "維克・威科特：可能會有點刺痛",
    "type": "Unit",
    "color": "Yellow",
    "tags": [
      "RIPPERDOC"
    ],
    "abilityZh": "【打出（Play）】從你的棄牌區免費打出一張費用為 2 以下的「義體（CYBERWARE）」裝備牌。該裝備只能裝備給另一個友方單位。",
    "name": "Viktor Vektor: You Might Feel a Little Pinch",
    "cost": 3,
    "power": 3,
    "ram": 2,
    "officialRulesEnglish": "{Play} Play a CYBERWARE Gear with cost 2 or less from your trash for free. Equip it only to another friendly Unit.",
    "abilityKey": "pinch",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/058.webp"
  },
  {
    "nameZh": "聖物：實驗性生物晶片",
    "type": "Gear",
    "color": "Yellow",
    "tags": [
      "ARASAKA",
      "CYBERWARE"
    ],
    "abilityZh": "【被擊敗（Defeated）】從你的棄牌區免費打出另一張費用為 9 以下的單位牌。然後，將此單位置於牌庫底。",
    "name": "The Relic: Experimental Biochip",
    "cost": 5,
    "power": 3,
    "ram": 4,
    "officialRulesEnglish": "{Defeated} Play another Unit with cost 9 or less from your trash for free. Then, bottom-deck this Unit.",
    "abilityKey": "relic",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/063.webp"
  },
  {
    "nameZh": "大劫案",
    "type": "Program",
    "color": "Yellow",
    "tags": [
      "MERC"
    ],
    "abilityZh": "將牌庫頂的 4 張牌置入棄牌區。從這些牌中選一張裝備牌加入手牌。如果該裝備牌的費用等於某顆友方委託骰的點數，你可以改為免費打出該裝備牌。",
    "name": "The Heist",
    "cost": 2,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "Trash 4. Add a Gear from among them to your hand. If that Gear's cost equals the value of a friendly Gig, you may play it for free instead.",
    "abilityKey": "heist",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/070.webp",
    "programEffect": "heist"
  },
  {
    "nameZh": "武村吾郎：復仇保鑣",
    "type": "Legend",
    "color": "Green",
    "tags": [
      "ARASAKA",
      "CORPO"
    ],
    "abilityZh": "【快速反應（Quick）】支付 1 €$ 並【橫置（Spend）】：使一個費用為 4 以下的友方單位在本回合獲得【攔截（Blocker）】。若你控制一對點數相同的委託骰，該單位本回合戰力也 +1。每當友方單位使用【攔截（Blocker）】時，你可以棄 1 張牌；若如此做，抽 1 張牌。",
    "name": "Goro Takemura: Vengeful Bodyguard",
    "cost": null,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "{Quick} 1 €$, {Spend} Give a friendly Unit with cost 4 or less {Blocker} this turn. If you control a value-pair of Gigs, also give it +1 power this turn. When a friendly Unit uses {Blocker}, you may discard 1. If you do, draw 1.",
    "abilityKey": "guard",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/071.webp",
    "isLegend": true,
    "legendEffect": "guard"
  },
  {
    "nameZh": "阿傑・威爾斯：媽媽的心頭肉",
    "type": "Legend",
    "color": "Green",
    "tags": [
      "MERC"
    ],
    "abilityZh": "【獨武俠（Go Solo）】支付此傳奇角色的費用，將其作為重置狀態的單位打出。本回合可以攻擊；離開戰場時將其移出遊戲。當一個友方單位即將被擊敗時，你可以支付 1 €$，改為擊敗此傳奇角色。（將其移出遊戲。）",
    "name": "Jackie Welles: Mama's Favorite",
    "cost": 6,
    "power": 8,
    "ram": 2,
    "officialRulesEnglish": "{Go Solo} (Pay this Legend's cost to play it as a ready Unit. It can attack this turn. If it leaves the field, remove it from the game.) If a friendly Unit would be defeated, you may pay 1 €$ to defeat this Legend instead. (Remove it from the game.)",
    "abilityKey": "mama",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/073.webp",
    "isLegend": true,
    "legendEffect": "mama",
    "goSolo": true
  },
  {
    "nameZh": "帕娜・帕瑪：遊牧騎兵",
    "type": "Legend",
    "color": "Green",
    "tags": [
      "ALDECALDO",
      "MERC",
      "NOMAD"
    ],
    "abilityZh": "支付 2 €$ 並【橫置（Spend）】：將此傳奇角色上的一張裝備牌移至一個尚未裝備的友方單位。若如此做，重置該單位。在你的回合結束時，若至少 5 個友方單位或傳奇角色已裝備，重置這些已裝備的角色。",
    "name": "Panam Palmer: Nomad Cavalry",
    "cost": null,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "2 €$, {Spend} Move a Gear from this Legend to an unequipped friendly Unit. If you do, ready that Unit. At the end of your turn, if 5 or more friendly Units and/or Legends are equipped, ready them.",
    "abilityKey": "cavalry",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/075.webp",
    "isLegend": true,
    "legendEffect": "cavalry"
  },
  {
    "nameZh": "守望：帕娜的贈禮",
    "type": "Gear",
    "color": "Green",
    "tags": [
      "WEAPON"
    ],
    "abilityZh": "（裝備至友方單位或正面朝上的傳奇角色。）【快速反應（Quick）】支付 1 €$ 並【橫置（Spend）】：棄掉 1 張手牌。擊敗 1 個已橫置、費用不高於該棄牌費用的對手單位。",
    "name": "Overwatch: Panam's Gift",
    "cost": 4,
    "power": 4,
    "ram": 4,
    "officialRulesEnglish": "(Equip to a friendly Unit or face-up Legend.) {Quick} 1 €$, {Spend} Discard 1. Defeat a spent rival Unit with cost equal to or less than the discarded card's cost.",
    "abilityKey": "overwatch",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/093.webp"
  },
  {
    "nameZh": "我們必須團結一致",
    "type": "Program",
    "color": "Green",
    "tags": [
      "ALDECALDO",
      "NOMAD"
    ],
    "abilityZh": "若對手控制的委託骰數量至少比你多 2 個，打出此程式只需支付 3 €$。從你的棄牌區免費打出最多 2 個費用為 3 或以下的單位。",
    "name": "We Gotta Live Together",
    "cost": 5,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "If a Rival controls at least 2 more Gigs than you, play this Program for 3 €$. Play up to 2 Units with cost 3 or less from your trash for free.",
    "abilityKey": "together",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/104.webp",
    "programEffect": "together"
  },
  {
    "nameZh": "艾特・坎寧安：弒魂者設計者",
    "type": "Legend",
    "color": "Blue",
    "tags": [
      "MERC",
      "NETRUNNER"
    ],
    "abilityZh": "【橫置（Spend）】本回合你打出的下一張程式，你每控制 1 顆點數為 1 的委託骰，支付費用便減少 1 €$，但最低仍須支付 1 €$。\n支付 1 €$ 並【橫置（Spend）】：從棄牌區打出 1 張程式，結算後將其放到牌庫底部。（仍須支付該程式的費用。）",
    "name": "Alt Cunningham: Soulkiller Architect",
    "cost": null,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "{Spend} Your next Program this turn plays for -1 €$ for each friendly min Gig, to a minimum of 1 €$. 1 €$, {Spend} Play a Program from your trash. Bottom-deck it after you play it. (You still pay its cost.)",
    "abilityKey": "soul",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/106.webp",
    "isLegend": true,
    "legendEffect": "soul"
  },
  {
    "nameZh": "伊芙琳・帕克：美麗謎團",
    "type": "Legend",
    "color": "Blue",
    "tags": [
      "DOLL"
    ],
    "abilityZh": "當友方企業或幫派成員單位奪取至少 1 個委託骰時，重置 1 枚歐元籌碼。\n支付 1 €$ 並【橫置（Spend）】：1 個對手單位在下回合若能攻擊，就必須攻擊。",
    "name": "Evelyn Parker: Beautiful Enigma",
    "cost": null,
    "power": null,
    "ram": 2,
    "officialRulesEnglish": "When a friendly CORPO or GANGER Unit steals 1 or more Gigs, ready 1 Eddie. 1 €$, {Spend} A rival Unit must attack next turn if it can.",
    "abilityKey": "evelynP",
    "sellTag": true,
    "retailImageUrl": "v3/retail-art/107.webp",
    "isLegend": true,
    "legendEffect": "evelynP"
  },
  {
    "nameZh": "茱蒂・艾法瑞茲：無庸置疑",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "GANGER",
      "MOX",
      "TECHIE"
    ],
    "abilityZh": "支付 1 €$ 並【橫置（Spend）】：展示牌庫頂端的 1 張牌。你可以免費打出該牌；若不打出，則將其加入手牌。",
    "name": "Judy Álvarez: Nothing to Doubt",
    "cost": 6,
    "power": 6,
    "ram": 5,
    "officialRulesEnglish": "1 €$, {Spend} Reveal the top card of your deck. You may play it for free. Otherwise, add it to your hand.",
    "abilityKey": "judyTop",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/116.webp"
  },
  {
    "nameZh": "莉姿・薇姿：精緻武器",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "ROCKER"
    ],
    "abilityZh": "【打出（Play）】你可以從手牌或棄牌區免費打出 1 張費用為 3 或以下的程式。打出該程式後，將其置於牌庫底部。\n【攔截（Blocker）】",
    "name": "Lizzy Wizzy: Delicate Weapon",
    "cost": 5,
    "power": 2,
    "ram": 2,
    "officialRulesEnglish": "{Play} You may play a Program with cost 3 or less from your hand or trash for free. Bottom-deck it after you play it. {Blocker}",
    "abilityKey": "lizzy",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/117.webp",
    "blocker": true
  },
  {
    "nameZh": "茉刺盟煽動者",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "GANGER",
      "MOX"
    ],
    "abilityZh": "【打出（Play）】一個對手單位在下回合若能攻擊，就必須攻擊。【攔截（Blocker）】可以橫置此單位，將對手單位的攻擊轉向此單位。",
    "name": "Mox Inciters",
    "cost": 3,
    "power": 2,
    "ram": 2,
    "officialRulesEnglish": "{Play} A rival Unit must attack next turn if it can. {Blocker} (You may spend this Unit to redirect a rival Unit's attack to it instead.)",
    "abilityKey": "mox",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/122.webp",
    "blocker": true
  },
  {
    "nameZh": "若惡・阿曼迪亞蕾絲：來生女王",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "FIXER",
      "MERC"
    ],
    "abilityZh": "每回合第一次有另一個友方單位奪取數值低於其戰力的委託骰時，重置兩枚歐元籌碼。【快速反應（Quick）】支付 2 €$ 並【橫置（Spend）】：本回合使一個對手單位的戰力減少等同此單位戰力的數值。",
    "name": "Rogue Amendiares: Queen of the Afterlife",
    "cost": 5,
    "power": 4,
    "ram": 2,
    "officialRulesEnglish": "The first time another friendly Unit steals a Gig with value less than its power each turn, ready 2 Eddies. {Quick} 2 €$, {Spend} A rival Unit loses power equal to this Unit's power this turn.",
    "abilityKey": "queen",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/126.webp"
  },
  {
    "nameZh": "西流區竄網使",
    "type": "Unit",
    "color": "Blue",
    "tags": [
      "NETRUNNER"
    ],
    "abilityZh": "【打出（Play）】直到你的下個回合，對手傳奇角色無法奪取數值低於其戰力的友方委託骰。",
    "name": "Westbrook Netrunner",
    "cost": 4,
    "power": 5,
    "ram": 2,
    "officialRulesEnglish": "{Play} Until your next turn, rival Legends can't steal friendly Gigs with value less than their power.",
    "abilityKey": "westbrook",
    "sellTag": false,
    "retailImageUrl": "v3/retail-art/127.webp"
  }
];
  const byName = new Map(cards.map(card=>[card.name,card]));
  if(typeof module!=='undefined' && module.exports) module.exports=byName;
  else root.NCTExtraCards=byName;
})(globalThis);
