/* Rules walkthrough (beta). Text is condensed from the site's rules and
 * reference pages; rulings follow the official English rules. */
(()=>{'use strict';
const ART='../retail-art/';
/* Same dice as the battle table (v3/battle-table/table.js). */
const SHAPE={4:'20,4 37,35 3,35',6:'6,6 34,6 34,34 6,34',8:'20,2 38,20 20,38 2,20',10:'20,2 37,16 20,38 3,16',12:'20,2 38,15 31,37 9,37 2,15',20:'20,2 37,11 37,29 20,38 3,29 3,11'};
const FACET={10:'M3,16 L20,31 L37,16 M20,31 L20,38'};
const die=(s,val='',cls='')=>`<span class="die d${s} ${cls}"><svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="${SHAPE[s]}"/>${FACET[s]?`<path class="facet" d="${FACET[s]}"/>`:''}</svg><b>${val||'d'+s}</b></span>`;
/* Mini board: the same zones as on the table, labelled the way the table labels them. */
const zone=(label,inner,cls='',count='')=>`<section class="zone ${cls}"><h3>${label}${count?`<span>${count}</span>`:''}</h3><div class="zone-body">${inner}</div></section>`;
const board=(...z)=>`<div class="board">${z.join('')}</div>`;
/* go-solo style: one faint field, real cards with a small tag under each. */
const field=(label,inner,foot='',cls='')=>`<section class="field ${cls}"><h3>${label}</h3><div class="field-body">${inner}</div>${foot?`<p class="field-foot">${foot}</p>`:''}</section>`;
/* A small card whose RAM mark is shown through a magnifier. */
const lens=(no,tag,cls)=>mini(no,tag,cls).replace('</span><em>',`<span class="lens" style="background-image:url(${ART}${no}.webp)"></span></span><em>`);
const mini=(no,tag='',cls='',spot)=>`<span class="mini ${cls}"><span class="mini-card"><img src="${ART}${no}.webp" alt="" width="733" height="1024">${spot?`<span class="spot" style="left:${spot[0]}%;top:${spot[1]}%;width:${spot[2]}%;height:${spot[3]}%"></span>`:''}</span>${tag?`<em>${tag}</em>`:''}</span>`;
const gig=vals=>vals.map(([s,v])=>die(s,v,'is-gig')).join('');
const dice=(cls='')=>[4,6,8,10,12,20].map(s=>die(s,'',cls)).join('');
const backs=(n,cls='')=>Array.from({length:n},()=>`<span class="cb ${cls}"></span>`).join('');
const group=(inner,label)=>`<div class="v-group"><div class="v-set">${inner}</div>${label?`<small>${label}</small>`:''}</div>`;
const grow=b=>b&&[b[0]-2,b[1]-1.4,b[2]+4,b[3]+2.8];
const card=(no,sp,cls='',spot=grow(sp))=>`<div class="v-card ${cls}"><div class="cam"><img src="${ART}${no}.webp" alt="" width="733" height="1024">${spot?`<span class="spot" style="left:${spot[0]}%;top:${spot[1]}%;width:${spot[2]}%;height:${spot[3]}%"></span>`:''}</div></div>`;
/* Scene: a small table drawn on a 326-wide grid; every piece is placed by its centre.
 * What is written here is the end state; tour-motion.js plays the way there. */
const SW=326,CR=1024/733;
const scene=(name,h,...it)=>`<div class="scene" data-demo="${name}" style="aspect-ratio:${SW}/${h}">${it.map(f=>f(h)).join('')}</div>`;
const at=(x,y,w,hh,h)=>`left:${(x-w/2)/SW*100}%;top:${(y-hh/2)/h*100}%;width:${w/SW*100}%;height:${hh/h*100}%`;
const art=no=>no==='L'||no==='N'?`<img src="../battle-table/art/back-${no==='L'?'legend':'normal'}.webp" alt="">`:`<img src="${ART}${no}.webp" alt="">`;
const box=b=>b?`<span class="spot" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%"></span>`:'';
const pc=(k,no,x,y,w,o={})=>h=>`<span class="pc ${o.cls||''}" data-k="${k}" style="${at(x,y,w,w*CR,h)}${o.rot?`;--r:${o.rot}deg`:''}">${o.under?`<span class="flip"><span>${art(no)}</span><span class="is-back">${art(o.under)}</span></span>`:art(no)}${box(o.spot)}</span>`;
const pd=(k,sides,val,x,y,w,cls='')=>h=>`<span class="pd" data-k="${k}" style="${at(x,y,w,w,h)}">${die(sides,val,'is-gig '+cls)}</span>`;
const tx=(k,t,x,y,cls='')=>h=>`<span class="tx ${cls}" data-k="${k}" style="left:${x/SW*100}%;top:${y/h*100}%">${t}</span>`;
const raw=t=>()=>t;
const turn=(on,body)=>`<div class="turn"><p class="phase">${['重置','抽牌','擲骰','主要階段'].map((t,i)=>`<span class="${i===on?'is-on':''}">${t}</span>`).join('')}</p>${body}</div>`;
const flow=on=>`<ol class="flow">${[['重置','開始階段'],['抽牌','開始階段'],['取得委託骰','開始階段'],['主要階段','變賣・出牌・呼叫・能力・攻擊']].map(([t,s],i)=>`<li class="${i===on?'is-on':''}"><b>0${i+1}</b><span>${t}<br><small>${s}</small></span></li>`).join('')}</ol>`;
const kw=rows=>`<ul class="kw">${rows.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;

/* Spotlight boxes on 043 (left, top, width, height in %). */
const A={cost:[3.5,3.5,17.5,10.5],type:[80,3.6,14.5,4.2],ram:[82,8.3,10.5,7],name:[9.5,57.5,73,6],tags:[10,68.3,32,3.6],kw:[9.5,72.4,19,3.8],effect:[9.5,72,80,16.5],power:[82,88.5,14,7.5],no:[3,89,12,8],sell:[7.5,16,11.5,6],legendType:[76,3.6,17.5,4.2],programType:[73.5,3.6,18.5,4.2]};

const CH=['目標','準備','讀卡面','卡牌類型','回合','資源','攻擊','時機'];
/* Guides: names follow the site's card list; portraits (faces/) are cropped from
 * their cards chosen by the user: 058, B157, 075, B159. */
const WHO={
 vik:{name:'維克・威科特',face:'vik'},
 judy:{name:'茱蒂・艾法瑞茲',face:'judy'},
 panam:{name:'帕娜・琵爾莫',face:'panam'},
 johnny:{name:'銀手強尼',face:'johnny'},
};
const S=[
 // 目標
 {c:0,t:'勝利看骰子的「數量」',v:field('你的委託區',gig([[4,3],[6,5],[8,2],[10,7],[12,4],[6,6],[8,1]]),'<b>7</b> 顆 → 獲勝'),
  x:'自己回合開始時，委託區有至少 <b>7 顆委託骰</b>就獲勝。看的是骰子幾顆，不是點數多大。'},
 {c:0,t:'點數加總是街頭聲望',v:field('你的委託區',gig([[4,2],[6,4],[8,6]]),'2 + 4 + 6 = <b>12</b> 街頭聲望'),
  x:'三顆骰子擲出 2、4、6：<b>街頭聲望</b>是 12，但委託骰只有 3 顆。聲望常是卡牌能力的條件。'},
 {c:0,t:'沒牌可抽就輸',v:field('你的牌庫','<span class="cb is-empty is-big"></span>','要抽牌，但只剩 <b>0</b> 張 → 對手獲勝'),x:'需要抽牌時牌庫沒牌可抽，<b>對手立即獲勝</b>。'},
 {c:0,t:'加時賽',v:field('雙方的合事佬區','<span class="zone-empty">空・沒有骰子</span>','連續兩回合開始時都是空的 → <b>加時賽</b>'),x:'合事佬區連續兩個回合開始時都是空的，就進入<b>加時賽</b>；任何時候有至少 7 顆委託骰立即獲勝。'},
 // 準備
 {c:1,t:'每人帶上桌',v:field('每人帶上桌',`<div class="row">${mini('071')}${mini('075')}${mini('001')}<span class="cb deck"></span></div><div class="row">${[4,6,8,10,12,20].map(n=>die(n,'','is-gig is-mini')).join('')}</div>`,'3 張傳奇　＋　40–50 張主牌組　＋　6 顆委託骰'),
  x:'3 張<b>不同角色</b>的傳奇卡、40～50 張主牌組、d4～d20 各一顆。主牌組裡同名同副標題最多 3 張。'},
 {c:1,t:'RAM 決定能放哪些顏色',v:field('傳奇區',`<div class="cols">${lens('071','綠 2','g')}${lens('075','綠 2','g')}${lens('001','紅 2','r')}<p class="span2">綠色卡<br>RAM ≤ <b class="g">4</b></p><p>紅色卡<br>RAM ≤ <b>2</b></p></div>`,'藍色、黃色卡 RAM 上限 0，不能放'),
  x:'三張傳奇卡的 RAM 依顏色相加，就是主牌組該色卡的<b>單張上限</b>：綠色卡 RAM 不超過 4、紅色不超過 2，藍黃不能放。'},
 {c:1,t:'決定先後手',v:field('擲 d20',`${group(die(20,17,'is-lg'),'你')}${group(die(20,9,'is-lg is-dim'),'對手')}`),x:'用隨機方式（例如擲 d20）決定由誰選擇先後手。'},
 {c:1,t:'開局擺放',v:`<div class="stack">${field('傳奇區',backs(3,'is-legend'))}${field('合事佬區',`<div class="row">${[4,6,8,10,12,20].map(n=>die(n,'','is-gig is-mini')).join('')}</div>`)}</div>`,x:'洗勻主牌組，3 張傳奇卡隨機蓋放；六顆委託骰放進合事佬區。'},
 {c:1,t:'先手限制、起始手牌',v:field('先手的傳奇區',`${backs(2,'is-legend is-spent')}${backs(1,'is-legend')}`,'第一回合不重置・各抽 <b>6</b> 張'),x:'先手最左 2 張傳奇開局已使用。各抽 6 張，先手先決定是否調度。'},
 // 讀卡面
 {c:2,t:'費用',v:card('043',A.cost,'is-zoom'),x:'以單位卡「義體強化談判員」為例。左上角是<b>費用</b>：打出這張卡要付的 <i>€$</i>。'},
 {c:2,t:'類型',v:card('043',A.type,'is-zoom'),x:'右上角標示<b>類型</b>：單位、裝備、程式或傳奇。'},
 {c:2,t:'RAM',v:card('043',A.ram,'is-zoom'),x:'<b>RAM</b> 是組牌門檻：不能超過傳奇卡提供的同色上限。出牌時不消耗 RAM。'},
 {c:2,t:'卡名',v:card('043',A.name,'is-zoom'),x:'同名同副標題的卡，主牌組<b>最多 3 張</b>。'},
 {c:2,t:'標籤',v:card('043',A.tags,'is-zoom'),x:'<b>標籤</b>是陣營與身分；有些能力只對特定標籤生效。'},
 {c:2,t:'關鍵字',v:card('043',A.kw,'is-zoom'),x:'<b>關鍵字</b>，例如攔截（Blocker），後面「攻擊」章節會講。'},
 {c:2,t:'能力',v:card('043',A.effect,'is-zoom'),x:'<b>能力</b>就是卡牌效果。卡面文字和教學說明不同時，以卡面為準。'},
 {c:2,t:'戰力',v:card('043',A.power,'is-zoom'),x:'<b>戰力</b>是交戰時比較的數值，也決定攻擊委託區能搶幾顆骰子。'},
 {c:2,t:'卡號',v:card('043',A.no,'is-zoom'),x:'<b>卡號</b>是系列與編號，查卡或比對版本時用。'},
 // 卡牌類型
 {c:3,t:'傳奇卡 LEGEND',v:card('001',A.legendType),x:'每副牌 3 張，開局蓋著放。決定 <b>RAM</b>；可以<b>呼叫</b>翻開，也能橫置來付錢。'},
 {c:3,t:'單位卡 UNIT',v:card('043',A.type),x:'出牌後<b>留在場上</b>，可以交戰，也能攻擊對手委託區搶骰子。'},
 {c:3,t:'裝備卡 GEAR',v:card('061',A.type),x:'裝在己方角色或符合條件的傳奇上，<b>強化角色</b>。例如「喜呂志光學義眼」。'},
 {c:3,t:'程式卡 PROGRAM',v:card('031',A.programType),x:'支付費用、結算效果，<b>通常結算後放入棄牌區</b>。'},
 // 回合
 {c:4,t:'重置',v:turn(0,field('你的牌',scene('ready',136,pc('c','L',55,54,70),pc('c','043',163,54,70),pc('c','N',271,54,70),tx('t','傳奇',55,124),tx('t','單位',163,124),tx('t','歐元',271,124)),'已使用 → <b>就緒</b>')),x:'回合開始，把自己<b>已使用</b>的卡牌重置成就緒。'},
 {c:4,t:'抽牌',v:turn(1,field('抽 1 張',scene('draw',160,pc('deck','N',84,64,88,{cls:'is-deck'}),pc('card','061',242,64,88,{under:'N'}),tx('t','主牌組',84,146),tx('t','手牌',242,146)))),x:'從主牌組<b>抽 1 張</b>。'},
 {c:4,t:'取得委託骰',v:turn(2,field('擲 1 顆',scene('roll',196,tx('t','合事佬區',163,8),pd('gone',4,'',28,46,40,'is-ghost'),...[6,8,10,12,20].map((n,k)=>pd('rest',n,'',82+k*54,46,40)),tx('t','你的委託區',163,98),pd('die',4,3,163,152,66)))),x:'從合事佬區選 1 顆骰子擲出，放進自己的委託區；<b>d20 必須最後才擲</b>。'},
 {c:4,t:'主要階段',v:turn(3,field('做什麼、什麼順序，都由你決定',kw([['變賣','有 €$ 標記的手牌換成錢'],['出牌','付 €$ 打出'],['呼叫','付 1 €$ 翻開傳奇'],['攻擊','搶骰子，或跟單位交戰']]))),x:'接著是主要階段：可以<b>變賣、出牌、呼叫與攻擊</b>。'},
 // 資源
 {c:5,t:'變賣換 €$',v:field('變賣',scene('sell',182,raw(`<span class="slot" data-k="slot" style="${at(78,72,100,100*CR,182)}">有 €$ 標記<br>的手牌</span>`),pc('sold','N',248,72,100,{under:'061'}),raw(`<span class="pc mark" data-k="mark" style="${at(78,72,100,100*CR,182)}">${box(A.sell)}</span>`),tx('t','手牌',78,164),tx('money','歐元區・<b class="y">1 €$</b>',248,164))),
  x:'出牌要付 <i>€$</i>。費用下方有 <i>€$</i> 標記的牌可以變賣：每回合<b>最多 1 張</b>，面朝下放到歐元區，之後每回合提供 1 <i>€$</i>。'},
 {c:5,t:'傳奇卡也能付錢',v:field('傳奇區',scene('pay',160,pc('p1','L',66,66,92,{rot:90}),tx('m','各付<b class="y">1 €$</b>',163,66,'is-each'),pc('p2','001',260,66,92,{rot:90,spot:A.sell}),tx('t','蓋著',66,148),tx('t','翻開・有 €$',260,148)),'橫置一張就緒傳奇 = <b class="y">1 €$</b>'),
  x:'橫置一張就緒的傳奇卡，可以支付 1 <i>€$</i>；但傳奇卡<b>不算歐元</b>。'},
 {c:5,t:'新登場限制',v:field('剛打出的單位',`${mini('043','LAG')}`,'當回合<b>不能攻擊</b>','is-solo'),
  x:'剛打出的單位即使就緒，<b>當回合也不能攻擊</b>，回合結束後才解除。'},
 // 攻擊
 {c:6,t:'攻擊委託區：搶骰子',v:field('攻擊委託區',`<div class="steal">${[['戰力 1–9',1],['戰力 10–19',2],['戰力 20–29',3],['之後每 +10','+1']].map(([a,n])=>`<div><b>${a}</b><span>${typeof n==='number'?Array.from({length:n},()=>die(20,'','is-gig is-blank')).join(''):`${die(20,'','is-gig is-blank')}<i>再多 1 顆</i>`}</span></div>`).join('')}<div class="is-zero"><b>戰力 0</b><span>搶不到</span></div></div>`),
  x:'單位攻擊時會橫置。攻擊對手委託區，依<b>戰力</b>搶骰子。'},
 {c:6,t:'攻擊單位：交戰',v:field('交戰',scene('fight',170,pc('a','017',74,74,104,{rot:90,spot:A.power}),raw('<svg class="arrows" viewBox="0 0 326 170" aria-hidden="true"><g data-k="hit"><path d="M152 74H174"/><path d="M167 66l8 8-8 8"/></g></svg>'),pc('b','043',252,74,104,{rot:90,cls:'is-out',spot:A.power}),tx('lose','被擊敗',252,74,'is-hot is-tag'),tx('t','攻擊方・戰力 4',74,158),tx('t','防守方・戰力 2',252,158)),'戰力低的被擊敗，相同則都被擊敗'),x:'只能攻擊對手<b>已使用</b>的單位。比戰力，低的被擊敗；相同則雙方都被擊敗。'},
 {c:6,t:'攔截 BLOCKER',v:field('對手的委託區',scene('block',276,
  pd('gig',6,4,56,26,46),pd('gig',8,6,112,26,46),pd('gig',10,2,168,26,46),
  raw('<svg class="arrows" viewBox="0 0 326 276" aria-hidden="true"><g data-k="to-gig"><path class="was" d="M112 172V62"/><path data-k="tip" d="M104 74l8-12 8 12"/></g><g data-k="to-block"><path d="M112 172C112 136 140 122 176 120"/><path d="M167 111l12 9-11 11"/></g></svg>'),
  pc('blocker','043',242,120,84,{rot:90,spot:A.kw}),tx('t','攔截單位',242,190),tx('clash','交戰',146,98,'is-hot'),
  pc('attacker','017',112,222,80,{rot:90}),tx('t','攻擊單位',206,240))),x:'對手有<b>攔截</b>的就緒單位，可以橫置自己，把攻擊轉向它；改成交戰，這次攻擊<b>不能搶骰子</b>。'},
 // 時機
 {c:7,t:'卡牌上的時機',v:field('什麼時候生效',scene('when',298,
  pc('play','010',82,60,84),tx('t','<b>PLAY</b>打出時',82,134,'is-key'),
  pc('call','036',244,60,84,{under:'L'}),tx('t','<b>CALL</b>呼叫翻開時',244,134,'is-key'),
  pc('atk','019',82,214,84,{rot:90}),tx('t','<b>ATTACK</b>宣告攻擊時',82,288,'is-key'),
  pc('def','018',244,214,84,{cls:'is-gone'}),tx('lose','被擊敗',244,214,'is-hot is-tag'),tx('t','<b>DEFEATED</b>被擊敗時',244,288,'is-key'))),
  x:'能力前面的詞告訴你<b>何時生效</b>。'},
 {c:7,t:'呼叫 CALL',v:card('002',null),
  x:'每回合<b>最多一次</b>：支付 1 <i>€$</i> 翻開一張蓋著的傳奇卡，觸發它的 CALL 能力。對手攻擊的反應時機也能呼叫。'},
 {c:7,t:'常見關鍵字',v:field('卡面上長這樣',`<div class="tags">${[['087',[71,829,179,33],'ADRENALINE','新登場也能攻擊'],['073',[72,663,130,33],'GO SOLO','付費當就緒單位上場，當回合可攻擊；離場就移出遊戲'],['069',[71,790,95,32],'QUICK','對手攻擊時也能使用']].map(([n,t,k,d])=>`<div>${mini(n,'','',[t[0]/7.33,t[1]/10.24,t[2]/7.33,t[3]/10.24])}<p><span class="tag${k==='QUICK'?' is-quick':''}">${k}</span>${d}</p></div>`).join('')}</div>`),
  x:'看到這些詞，就知道它<b>打破了哪條一般規則</b>。'},
 {c:7,t:'導覽完成',end:true,v:`<div class="end"><a href="../battle-table/">直接進入對戰</a><a href="../#rules">查完整規則</a><button type="button" data-restart>從頭開始</button></div>`,
  x:'規則摘要以官方英文版本為準。接下來用實際對局練習一次。'},
];

const ORDER=['johnny','vik','panam','judy'];
const TAG={vik:'沉穩、有耐心',judy:'隨性、重細節',panam:'直率、重實戰',johnny:'狂妄、口無遮攔'};
const LINES=window.NCT_TOUR_LINES;
const crop=g=>`background-image:url(faces/${g.face}.webp?v=4);background-size:cover;background-position:center`;
const store={get(){try{return localStorage.getItem('nctTourGuide')}catch(e){return null}},set(v){try{localStorage.setItem('nctTourGuide',v)}catch(e){}}};
const $=id=>document.getElementById(id);
const tour=$('tour'),talk=$('tourTalk'),face=$('tourFace'),who=$('tourWho'),prog=$('tourProgress'),chap=$('tourChapter'),stage=$('tourStage'),title=$('tourTitle'),text=$('tourText'),back=$('tourBack'),next=$('tourNext'),swap=$('tourSwap');
prog.innerHTML=CH.map(c=>`<li title="${c}"><span></span></li>`).join('');
let guide=ORDER.includes(store.get())?store.get():null;
/* i = -2 chooser, -1 guide's hello, 0.. steps */
const h0=parseInt(location.hash.slice(1),10);
/* A remembered guide only counts when coming back to a step (#n); a fresh start always chooses first. */
let i=guide&&h0>0?Math.min(S.length-1,h0-1):-2;
const bubbles=lines=>lines.map(l=>`<p class="bubble">${l}</p>`).join('');
/* Message thread: earlier lines of the chapter stay above (dimmed); new lines
 * arrive one by one after a short typing indicator, like a chat. */
/* Line breaks are worked out here, not left to the browser (Safari and Chrome
 * disagree about breaking after ，。？ in Chinese). The text is cut into words,
 * measured, and set as fixed lines: as few lines as possible, broken after a
 * sentence if it can be, then a clause, then a list mark, then between words;
 * among equals the earlier line is kept full. */
const TERM=/雙方的|都是空的|被擊敗|主牌組卡牌|合事佬區|委託區|委託骰|歐元區|資源區|棄牌區|主牌組|街頭聲望|主要階段|加時賽|副標題|關鍵字|快速反應|傳奇卡|單位卡|裝備卡|程式卡|傳奇|就緒|已使用|先手|後手|呼叫|攔截|變賣|橫置|重置|單位|裝備|程式|手牌|回合|骰子|能力|擊敗|搶骰子/g;
const seg=window.Intl&&Intl.Segmenter?new Intl.Segmenter('zh-Hant',{granularity:'word'}):null;
function words(s){
 const out=[];let at=0;
 const cut=p=>{if(p)out.push(...(seg?[...seg.segment(p)].map(x=>x.segment):[...p]))};
 for(const m of s.matchAll(TERM)){cut(s.slice(at,m.index));out.push(m[0]);at=m.index+m[0].length}
 cut(s.slice(at));return out;
}
const NB='\u00a0';
function units(src){
 const box=document.createElement('p');
 box.innerHTML=src.replace(/ (?=\d)/g,NB).replace(/(\d) (?=[張顆])/g,'$1'+NB).replace(/ ?(<i>[^<]*<\/i>) ?/g,(m,a,o,all)=>(m[0]===' '?NB:'')+a+(m.endsWith(' ')?NB:'')).replace(/40～50/g,'<span>40～50</span>');
 const raw=[];
 box.childNodes.forEach(n=>{if(n.nodeType===3)words(n.data).forEach(w=>raw.push([w,w]));else raw.push([n.tagName==='SPAN'?n.textContent:n.outerHTML,n.textContent])});
 const out=[];
 raw.forEach(([h,x])=>{const p=out[out.length-1];
  if(p&&(/^[，。、？！：；」）\u00a0]/.test(x)||/[「（\u00a0]$/.test(p.x))){p.h+=h;p.x+=x}else out.push({h,x})});
 return out;
}
const COST=x=>/[。？！]」?$/.test(x)?0:/[，：；]$/.test(x)?1:/、$/.test(x)?3:6;
function wrap(p){
 const src=p.dataset.src||(p.dataset.src=p.innerHTML),u=units(src),cs=getComputedStyle(p);
 const pad=['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'].reduce((a,k)=>a+parseFloat(cs[k]),0),em=parseFloat(cs.fontSize);
 const room=p.parentElement.clientWidth-parseFloat(getComputedStyle(p.parentElement).paddingRight)-pad+(pad?0:em*.6); /* a closing mark may hang a little into the margin */
 p.innerHTML=`<span class="ln">${u.map(w=>`<span>${w.h}</span>`).join('')}</span>`;
 const r=[...p.firstChild.children].map(e=>e.getBoundingClientRect()),n=u.length;
 const w=(a,b)=>r[b].right-r[a].left;
 /* best[i] = cheapest way to set words i.. : [lines, cost, next] */
 const best=Array(n+1);best[n]=[0,0,n];
 for(let a=n-1;a>=0;a--)for(let b=a;b<n&&(b===a||w(a,b)<=room);b++){
  const last=b===n-1,wide=w(a,b),short=!last&&a===0&&wide<em*5.2?2:0;
  const c=[best[b+1][0]+1,best[b+1][1]+(last?0:COST(u[b].x)+short+(room-wide)/room*.5),b+1];
  if(!best[a]||c[0]<best[a][0]||c[0]===best[a][0]&&c[1]<best[a][1])best[a]=c;
 }
 let html='';for(let a=0;a<n;a=best[a][2])html+=`<span class="ln">${u.slice(a,best[a][2]).map(x=>x.h).join('')}</span>`;
 p.innerHTML=html;
}
const wrapAll=()=>text.querySelectorAll('.bubble').forEach(wrap);
addEventListener('resize',()=>{if(!text.querySelector('.dots'))wrapAll()});
document.fonts?.ready.then(()=>{if(!text.querySelector('.dots'))wrapAll()});
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let fwd=false,ticket=0;
function thread(old,lines,delay=0){
 const my=++ticket;
 text.innerHTML=old.map(l=>`<p class="bubble is-old">${l}</p>`).join('');
 const end=()=>{text.scrollTop=text.scrollHeight};
 if(!fwd||calm.matches){text.insertAdjacentHTML('beforeend',bubbles(lines));wrapAll();end();return}
 /* Every line takes its space up front (hidden), then fades in one by one:
  * nothing moves when a line appears. */
 text.insertAdjacentHTML('beforeend',lines.map(l=>`<p class="bubble is-pending">${l}</p>`).join(''));wrapAll();end();
 const items=[...text.querySelectorAll('.is-pending')];let k=0;
 const step=()=>{
  if(my!==ticket||k>=items.length)return;
  const it=items[k++];
  /* Intro: the box shows "typing…" in its reserved space first, then the words. */
  if(text.classList.contains('is-chat')){
   it.classList.replace('is-pending','is-typing-in');it.insertAdjacentHTML('beforeend','<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>');
   setTimeout(()=>{if(my!==ticket)return;it.classList.remove('is-typing-in');it.querySelector('.dots')?.remove();step()},1000);
   return;
  }
  it.classList.remove('is-pending');
  setTimeout(step,1000); /* one second between lines */
 };
 delay?setTimeout(step,delay):step();
}
/* Going on while lines are still coming: show the rest first, turn the page on the next press. */
function finish(){
 const left=[...text.querySelectorAll('.is-pending,.is-typing-in')];if(!left.length)return false;
 ticket++;left.forEach(p=>{p.classList.add('is-now');p.querySelector('.dots')?.remove();p.classList.remove('is-pending','is-typing-in')});
 return true;
}
const M=window.NCT_TOUR_MOTION;
const rectOf=el=>el?el.getBoundingClientRect():null;
function setFace(g){text.dataset.face=g.face;face.innerHTML=`<i style="${crop(g)}"></i>`;who.textContent=g.name}
function chooser(){
 tour.classList.add('is-choosing');
 M.swap(stage,`<div class="pick-wrap"><h1 class="pick-title">選一個人帶你</h1><p class="pick-sub">規則都一樣，挑你想聽誰講。點了就開始。</p><div class="pick">${ORDER.map(k=>`<button type="button" class="pick-btn${k===guide?' is-on':''}" data-k="${k}"><span class="tour-face is-md"><i style="${crop(WHO[k])}"></i></span><span class="pick-txt"><b>${WHO[k].name}</b><small>${TAG[k]}</small></span><span class="pick-go" aria-hidden="true">›</span></button>`).join('')}</div></div>`,()=>stage.classList.remove('is-card'),-1);
 talk.classList.add('is-intro');
 text.innerHTML='';
 chap.innerHTML='開始之前';[...prog.children].forEach(li=>li.firstChild.style.width='0');
 back.disabled=true;next.disabled=!guide;next.textContent=guide?`跟${WHO[guide].name.split('・')[0]}走`:'先選一個人';
 history.replaceState(null,'',location.pathname);
 stage.querySelectorAll('.pick-btn').forEach(b=>b.addEventListener('click',()=>{guide=b.dataset.k;store.set(guide);i=-1;fwd=true;const f=b.querySelector('.tour-face');M.hold(stage,f);show(rectOf(f))}));
}
function show(from){
 const dir=fwd?1:-1;
 if(i===-2)return chooser();
 tour.classList.remove('is-choosing');talk.classList.remove('is-plain');next.disabled=false;
 const g=WHO[guide],L=LINES[guide];setFace(g);
 if(i===-1){
  const html=`<div class="v-guide"><span class="tour-face is-lg"><i style="${crop(g)}"></i></span><b>${g.name}</b></div>`;
  talk.classList.add('is-intro');
  M.swap(stage,html,()=>stage.classList.remove('is-card'),dir,{from,to:()=>[...stage.querySelectorAll('.tour-face.is-lg')].pop()});
  title.hidden=true;text.classList.add('is-chat');thread([],L.hi,from&&M.on()?650:0);
  chap.innerHTML='開始';[...prog.children].forEach(li=>li.firstChild.style.width='0');
  back.disabled=false;next.textContent='開始';history.replaceState(null,'',location.pathname);return;
 }
 const s=S[i],inCh=S.filter(x=>x.c===s.c),k=inCh.indexOf(s);
 talk.classList.remove('is-intro');
 M.swap(stage,s.v,()=>stage.classList.toggle('is-card',/v-card/.test(s.v)),dir);
 title.textContent=s.t;title.hidden=false;
 text.classList.remove('is-chat');thread([],L.steps[i]||[s.x]);M.words(text,dir);
 chap.innerHTML=`${String(s.c+1).padStart(2,'0')} ${CH[s.c]}<b>${k+1} / ${inCh.length}</b>`;
 [...prog.children].forEach((li,c)=>{li.firstChild.style.width=c<s.c?'100%':c>s.c?'0':`${(k+1)/inCh.length*100}%`});
 back.disabled=false;next.textContent=s.end?'開始實際操作':'下一步';
 history.replaceState(null,'','#'+(i+1));
 S[i+1]?.v.match(/[0-9A-Z]+\.webp/g)?.forEach(f=>{const im=new Image();im.src=ART+f});
}
const go=d=>{if(i===-2&&!guide)return;if(d>0&&i>-2&&finish())return;fwd=d>0;const n=i+d;if(n<-2||n>=S.length)return;i=n;show()};
back.addEventListener('click',()=>go(-1));
next.addEventListener('click',()=>{if(S[i]?.end&&!finish())location.href='../#learn';else if(!S[i]?.end)go(1)});
stage.addEventListener('click',e=>{if(e.target.closest('[data-restart]')){fwd=true;i=-1;show()}});
swap.addEventListener('click',()=>{i=-2;show()});
addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)});
let x0=null;
stage.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
stage.addEventListener('touchend',e=>{if(x0==null||i===-2)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50)go(dx<0?1:-1)});
if(S.length!==LINES.vik.steps.length)console.error('tour: steps and lines are out of step');
show();
})();
