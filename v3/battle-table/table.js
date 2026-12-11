// Battle table preview. Not wired to the battle engine: card effects are not executed.
// Card data comes from the site's own sources:
//   type / cost / power / Sell Tag  -> v3/heist-practice.js (the engine's The Heist manifest)
//   art + printed stats             -> v3/retail-starters.json, v3/retail-art/
//   Chinese names / ability text    -> localization.js, v3/card-reference.js
// Play rules mirror v3/battle-actions.js: main phase only, one sell per turn (Sell Tag cards),
// pay with ready Eddies then ready face-down Legends, Gear must go on a friendly Unit.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const H=window.NCTV3Heist,REF=window.NCTV3CardReference||{},L=window.NCTLocale;
const zh=n=>(L&&L.cardName(n))||n;
const TYPE={Unit:'單位',Gear:'裝備',Program:'程式',Legend:'傳奇'};
const SHAPE={4:'20,4 37,35 3,35',6:'6,6 34,6 34,34 6,34',8:'20,2 38,20 20,38 2,20',10:'20,2 37,16 20,38 3,16',12:'20,2 38,15 31,37 9,37 2,15',20:'20,2 37,11 37,29 20,38 3,29 3,11'};
function paint(el){const n=+el.dataset.sides;el.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="'+SHAPE[n]+'"/></svg><b>'+(el.dataset.value||('d'+n))+'</b>';}
document.querySelectorAll('.bt-die[data-sides]').forEach(paint);

const PHASES=[
  {hint:'先重置資源：橫置的傳奇、Eddies 和單位轉回就緒',btn:'重置資源'},
  {hint:'從牌庫抽 1 張牌',btn:'抽 1 張'},
  {hint:'點 Fixer 區的一顆骰子擲出，結果放進委託區',btn:'選一顆骰子'},
  {hint:'拖手牌到場地出牌、到 Eddies 變賣，或先點卡再點目標',btn:'結束回合'}
];
const RETAIL={},S={step:0,round:1,deck:[],hand:[],trash:0,eddies:[],legends:[{ready:true},{ready:true},{ready:true}],units:[],gig:[],sold:false,selected:-1,
  log:['鏡像對手先攻：先執行對手的回合','對手抽 1 張','對手擲出 d4（4），放進委託區','對手變賣一張手牌，獲得 1 個就緒 Eddie','對手支付 5 €$ 呼叫傳奇：V：企業流亡者','輪到你：ROUND 1']};

/* ---------- card facts ---------- */
function facts(name){
  const e=(H&&H.byName.get(name))||{},r=RETAIL[name]||{},ref=REF[name]||{};
  return {name,zh:zh(name),type:e.type||r.type||ref.type,cost:e.cost??r.retailCost??ref.cost??null,power:e.power??r.retailPower??ref.power??null,ram:r.retailRam??null,
    sellTag:!!e.sellTag,img:r.retailImageUrl?'art/'+r.retailImageUrl.split('/').pop():'',full:r.retailImageUrl?'../'+r.retailImageUrl.replace(/^v3\//,''):'',text:ref.abilityZh||'',textEn:r.officialRulesEnglish||ref.abilityEnglish||'',
    betaText:!!r.printedRulesDifferFromBeta,source:ref.source||r.officialUrl||''};
}
const payable=()=>S.eddies.filter(e=>e.ready).length+S.legends.filter(l=>l.ready).length;
function canPlay(f){
  if(S.step!==3||f.cost==null)return false;
  if(!['Unit','Gear','Program'].includes(f.type))return false;
  if(f.type==='Gear'&&!S.units.length)return false;
  return f.cost<=payable();
}
const canSell=f=>S.step===3&&!S.sold&&f.sellTag;
function why(f){
  if(S.step!==3)return '只能在主要階段出牌';
  if(f.type==='Gear'&&!S.units.length)return '裝備要裝在友方單位上，場上還沒有單位';
  if(f.cost>payable())return '可用 €$ 不足（需要 '+f.cost+'，目前 '+payable()+'）';
  return '';
}
function pay(n){
  for(const e of S.eddies)if(n&&e.ready){e.ready=false;n--;}
  for(const l of S.legends)if(n&&l.ready){l.ready=false;n--;}
}

/* ---------- seeded shuffle so the preview opens the same way every time ---------- */
function shuffle(a,seed){let t=seed>>>0;const r=()=>{t+=0x6D2B79F5;let x=Math.imul(t^t>>>15,1|t);x^=x+Math.imul(x^x>>>7,61|x);return((x^x>>>14)>>>0)/4294967296};for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;}

/* ---------- rendering ---------- */
function cardImg(f,full){const img=new Image();img.alt='';img.decoding='async';img.src=full?(f.full||f.img):f.img;img.onerror=()=>img.remove();return img;}
function renderHand(){
  const n=S.hand.length,hand=$('hand');
  hand.replaceChildren(...S.hand.map((name,i)=>{
    const f=facts(name),b=document.createElement('button'),off=i-(n-1)/2,play=canPlay(f);
    b.type='button';b.className='bt-hcard'+(play?' is-playable':'');b.draggable=S.step===3;b.dataset.index=i;b.dataset.card=name;
    b.style.setProperty('--r',(off*4.5)+'deg');b.style.setProperty('--dy',(off*off*3.5)+'px');
    b.setAttribute('aria-pressed',String(S.selected===i));
    b.setAttribute('aria-label',f.zh+'，'+(TYPE[f.type]||'')+(f.cost!=null?'，費用 '+f.cost:'')+(play?'，可以出':''));
    const nm=document.createElement('span');nm.textContent=f.zh;
    const cost=document.createElement('i');cost.className='bt-cost';cost.textContent=f.cost??'';cost.hidden=f.cost==null;
    b.append(nm,cost,cardImg(f));
    b.addEventListener('click',()=>{S.selected=S.selected===i?-1:i;renderTargets();renderHand();});
    b.addEventListener('dragstart',ev=>{S.selected=i;ev.dataTransfer.setData('text/plain',String(i));ev.dataTransfer.effectAllowed='move';hidePreview();renderTargets();requestAnimationFrame(()=>b.classList.add('is-dragging'));});
    b.addEventListener('dragend',()=>{b.classList.remove('is-dragging');if(S.selected===i){S.selected=-1;renderTargets();renderHand();}});
    previewOn(b,name);
    return b;
  }));
  $('handCount').textContent=n;
}
function renderUnits(){
  $('myUnits').replaceChildren(...S.units.map((u,ui)=>{
    const f=facts(u.name),el=document.createElement('div');el.className='bt-unit';el.dataset.unit=ui;el.dataset.drop='unit';
    const c=document.createElement('figure');c.className='bt-card';c.tabIndex=0;c.append(cardImg(f));
    const cap=document.createElement('figcaption');cap.textContent=f.zh;c.prepend(cap);
    if(f.power!=null){const p=document.createElement('i');p.className='bt-power';p.textContent=f.power;c.append(p);}
    previewOn(c,u.name);el.append(c);
    u.gear.forEach((g,gi)=>{const gf=facts(g),t=document.createElement('button');t.type='button';t.className='bt-gear';t.style.setProperty('--gi',-gi);t.textContent=gf.zh;previewOn(t,g);el.append(t);});
    el.addEventListener('click',ev=>{if(ev.target.closest('.bt-gear'))return;tryTarget('unit',ui);});
    return el;
  }));
  $('fieldEmpty').hidden=S.units.length>0;
}
function renderEddies(){
  const ready=S.eddies.filter(e=>e.ready).length;
  $('eddieCount').textContent=ready+' / '+S.eddies.length;
  $('eddieCards').replaceChildren(...S.eddies.map(e=>{const d=document.createElement('div');d.className='bt-eddie'+(e.ready?'':' is-spent');return d;}));
  document.querySelectorAll('.bt-row-me .bt-z-legends .bt-back').forEach((el,i)=>el.classList.toggle('is-spent',!S.legends[i].ready));
}
function renderTargets(){
  const name=S.hand[S.selected],f=name?facts(name):null;
  const field=!!f&&canPlay(f)&&f.type!=='Gear',sell=!!f&&canSell(f),gear=!!f&&canPlay(f)&&f.type==='Gear';
  $('myField').classList.toggle('is-target',field);
  $('myEddies').classList.toggle('is-target',sell);
  document.querySelectorAll('.bt-unit').forEach(u=>u.classList.toggle('is-target',gear));
  const msg=$('hint');
  msg.classList.toggle('is-select',!!f);
  if(!f){msg.textContent=PHASES[S.step].hint;return;}
  msg.textContent=field?(f.type==='Program'?'點場地打出程式「'+f.zh+'」':'點場地打出「'+f.zh+'」'):gear?'點一個單位裝備「'+f.zh+'」':sell?'點 Eddies 變賣「'+f.zh+'」':(why(f)||'這張牌現在不能出')+(f.sellTag&&S.sold?'；本回合已變賣過':'');
}
function render(){
  document.querySelectorAll('#steps [data-step]').forEach(li=>{const s=+li.dataset.step;li.className=s===S.step?'is-current':s<S.step?'is-done':'';li.toggleAttribute('aria-current',s===S.step);});
  $('round').textContent='ROUND '+S.round;
  $('hint').textContent=PHASES[S.step].hint;
  const p=$('primary');p.textContent=PHASES[S.step].btn;p.disabled=S.step===2;
  $('myDeck').textContent=S.deck.length;$('myTrash').textContent=S.trash;
  $('myDice').classList.toggle('is-choosing',S.step===2);
  $('myScore').firstChild.textContent=S.gig.length;
  $('myCred').textContent=S.gig.reduce((a,g)=>a+g.v,0);
  $('myGigDice').replaceChildren(...S.gig.map(g=>{const d=document.createElement('span');d.className='bt-die is-mine';d.title='d'+g.n;d.dataset.sides=g.n;d.dataset.value=g.v;paint(d);return d;}));
  $('myEddies').classList.toggle('can-sell',S.step===3&&!S.sold);
  $('logCount').textContent=S.log.length;
  $('logList').replaceChildren(...S.log.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));
  renderEddies();renderUnits();renderHand();renderTargets();
}

/* ---------- actions ---------- */
function take(i){const name=S.hand[i];S.hand.splice(i,1);S.selected=-1;return name;}
function tryTarget(kind,unitIndex){
  const i=S.selected;if(i<0)return;const f=facts(S.hand[i]);
  if(kind==='eddies'&&canSell(f)){take(i);S.eddies.push({ready:true});S.sold=true;S.log.push('變賣「'+f.zh+'」，獲得 1 個就緒 Eddie');}
  else if(kind==='field'&&canPlay(f)&&f.type==='Unit'){take(i);pay(f.cost);S.units.push({name:f.name,gear:[]});S.log.push('支付 '+f.cost+' €$，打出單位「'+f.zh+'」');}
  else if(kind==='field'&&canPlay(f)&&f.type==='Program'){take(i);pay(f.cost);S.trash++;S.log.push('支付 '+f.cost+' €$，打出程式「'+f.zh+'」後放進棄牌區（預覽頁不執行卡片效果）');}
  else if(kind==='unit'&&canPlay(f)&&f.type==='Gear'){const u=S.units[unitIndex];take(i);pay(f.cost);u.gear.push(f.name);S.log.push('支付 '+f.cost+' €$，把「'+f.zh+'」裝在「'+zh(u.name)+'」');}
  else return;
  render();
}
['myField','myEddies'].forEach(id=>{
  const z=$(id),kind=z.dataset.drop;
  z.addEventListener('click',ev=>{if(ev.target.closest('.bt-unit'))return;tryTarget(kind);});
  z.addEventListener('dragover',ev=>{if(z.classList.contains('is-target')){ev.preventDefault();z.classList.add('is-over');}});
  z.addEventListener('dragleave',()=>z.classList.remove('is-over'));
  z.addEventListener('drop',ev=>{ev.preventDefault();z.classList.remove('is-over');if(ev.target.closest('.bt-unit'))return;tryTarget(kind);});
});
$('myUnits').addEventListener('dragover',ev=>{const u=ev.target.closest('.bt-unit');if(u&&u.classList.contains('is-target')){ev.preventDefault();ev.stopPropagation();u.classList.add('is-over');}});
$('myUnits').addEventListener('dragleave',ev=>{const u=ev.target.closest('.bt-unit');if(u)u.classList.remove('is-over');});
$('myUnits').addEventListener('drop',ev=>{const u=ev.target.closest('.bt-unit');if(!u)return;ev.preventDefault();ev.stopPropagation();u.classList.remove('is-over');tryTarget('unit',+u.dataset.unit);});

$('primary').onclick=()=>{
  if(S.step===0){S.eddies.forEach(e=>e.ready=true);S.legends.forEach(l=>l.ready=true);S.log.push('重置資源：傳奇與 Eddies 轉回就緒');S.step=1;}
  else if(S.step===1){const k=S.deck.shift();if(k){S.hand.push(k);S.log.push('抽 1 張：'+zh(k));}S.step=2;}
  else if(S.step===3){S.log.push('結束回合（預覽頁略過對手回合）');S.round++;S.step=0;S.selected=-1;S.sold=false;}
  render();
};
$('myDice').addEventListener('click',e=>{
  const d=e.target.closest('button.bt-die');if(!d||S.step!==2||d.disabled)return;
  const n=+d.dataset.die,v=1+Math.floor(Math.random()*n);
  d.disabled=true;S.gig.push({n,v});S.log.push('擲出 d'+n+'（'+v+'），放進委託區');S.step=3;render();
});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('log').hidden){setLog(false);return;}if(S.selected>=0){S.selected=-1;renderTargets();renderHand();}});

/* ---------- card preview ---------- */
const pv=$('preview');let pvTimer=0;
function showPreview(name){
  clearTimeout(pvTimer);const f=facts(name);
  const head=document.createElement('header');
  const h=document.createElement('h2');h.textContent=f.zh;
  const en=document.createElement('p');en.className='bt-pv-en';en.textContent=f.name;
  head.append(h,en);
  const stats=document.createElement('dl');
  [['類型',TYPE[f.type]||f.type],['費用',f.cost],['戰力',f.power],['RAM',f.ram],['變賣',f.type==='Legend'?null:(f.sellTag?'可以':'不行')]].forEach(([k,v])=>{if(v==null||v==='')return;const dt=document.createElement('dt');dt.textContent=k;const dd=document.createElement('dd');dd.textContent=v;stats.append(dt,dd);});
  const body=document.createElement('p');body.className='bt-pv-text';body.textContent=f.text||f.textEn||'（沒有能力文字）';
  const parts=[];if(f.img){const img=cardImg(f,true);img.className='bt-pv-img';parts.push(img);}
  parts.push(head,stats,body);
  const inHand=S.hand.includes(name)&&S.step===3;
  if(inHand){const st=document.createElement('p');st.className='bt-pv-state';const ok=canPlay(f);st.textContent=ok?'現在可以出':(why(f)||'現在不能出');st.classList.toggle('is-ok',ok);parts.push(st);}
  if(f.betaText){const n=document.createElement('p');n.className='bt-pv-note';n.textContent='零售版印刷文字與 Beta 版不同，中文為 Beta 版翻譯。';parts.push(n);}
  pv.replaceChildren(...parts);pv.hidden=false;
}
function hidePreview(){pvTimer=setTimeout(()=>{pv.hidden=true;},60);}
function previewOn(el,name){el.addEventListener('mouseenter',()=>showPreview(name));el.addEventListener('mouseleave',hidePreview);el.addEventListener('focus',()=>showPreview(name));el.addEventListener('blur',hidePreview);}
previewOn($('rivalLegend'),'V: Corporate Exile');

/* ---------- log drawer, autopay ---------- */
const tab=$('logTab'),log=$('log');
function setLog(open){log.hidden=!open;tab.setAttribute('aria-expanded',String(open));if(open)$('logClose').focus();else tab.focus();}
tab.onclick=()=>setLog(log.hidden);
$('logClose').onclick=()=>setLog(false);
$('autopay').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));};

/* ---------- fit the tilted mat between the top bar and the hand ---------- */
const mat=$('mat'),stage=document.querySelector('.bt-stage');
function fit(){
  mat.style.removeProperty('height');mat.style.setProperty('--lift','0px');
  if(matchMedia('(max-width:760px)').matches)return;
  const sr=stage.getBoundingClientRect(),cs=getComputedStyle(stage);
  const T=sr.top+parseFloat(cs.paddingTop),B=sr.bottom-parseFloat(cs.paddingBottom);
  let Hh=B-T,Lf=0;
  for(let i=0;i<5;i++){mat.style.height=Hh+'px';mat.style.setProperty('--lift',Lf+'px');const r=mat.getBoundingClientRect();Hh=Hh*(B-T)/r.height;Lf+=T-r.top;}
  mat.style.height=Hh+'px';mat.style.setProperty('--lift',Lf+'px');
}
addEventListener('resize',fit);

/* ---------- boot with the real starter list ---------- */
fetch('../retail-starters.json?v=1').then(r=>r.ok?r.json():Promise.reject(r.status)).catch(()=>({cards:[]})).then(m=>{
  (m.cards||[]).filter(c=>c.deck==='heist').forEach(c=>{RETAIL[c.name]=c;});
  const list=(m.cards||[]).filter(c=>c.deck==='heist'&&!c.isLegend).flatMap(c=>Array(c.qty).fill(c.name));
  S.deck=shuffle(list,20261214);S.hand=S.deck.splice(0,6);
  render();fit();if(document.fonts)document.fonts.ready.then(fit);
});
})();
