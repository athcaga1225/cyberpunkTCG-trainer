// Battle table preview — static look with fake data. Not wired to the battle engine.
(()=>{
const IMG='https://holohoard.app/api/img/cards/cyberpunk-tcg/the-heist-beta-starter-deck/webp/';
const CARDS={
  kiroshi:{zh:'喜呂志光學義眼',img:IMG+'b007-kiroshi-optics.webp',playable:true},
  mandibular:{zh:'下顎升級組件',img:IMG+'b008-mandibular-upgrade.webp'},
  afterparty:{zh:'莉姿酒吧的續攤派對',img:IMG+'b010-afterparty-at-lizzie-s.webp',playable:true},
  psycho:{zh:'神機錯亂特勤小隊',img:IMG+'b016-psycho-squad.webp'},
  bombus:{zh:'二手蜂型機器人',img:IMG+'b005-secondhand-bombus.webp',playable:true}
};
const PHASES=[
  {hint:'先重置資源：橫置的傳奇和 Eddies 轉回就緒',btn:'重置資源'},
  {hint:'從牌庫抽 1 張牌',btn:'抽 1 張'},
  {hint:'點 Fixer 區的一顆骰子擲出，結果放進委託區',btn:'選一顆骰子'},
  {hint:'出牌、呼叫傳奇或攻擊；做完按結束回合',btn:'結束回合'}
];
const $=id=>document.getElementById(id);
const SHAPE={4:'20,4 37,35 3,35',6:'6,6 34,6 34,34 6,34',8:'20,2 38,20 20,38 2,20',10:'20,2 37,16 20,38 3,16',12:'20,2 38,15 31,37 9,37 2,15',20:'20,2 37,11 37,29 20,38 3,29 3,11'};
function paint(el){const n=+el.dataset.sides;el.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="'+SHAPE[n]+'"/></svg><b>'+(el.dataset.value||('d'+n))+'</b>';}
document.querySelectorAll('.bt-die[data-sides]').forEach(paint);
const S={step:0,round:1,deck:34,hand:['kiroshi','mandibular','afterparty','psycho'],draws:['bombus','kiroshi','mandibular'],selected:-1,gig:[],
  log:['鏡像對手先攻：先執行對手的回合','對手抽 1 張','對手擲出 d4（4），放進委託區','對手變賣一張蓋牌，獲得 1 個就緒 Eddie','對手呼叫傳奇：V：企業流亡者','輪到你：ROUND 1']};

function renderHand(){
  const n=S.hand.length,hand=$('hand');
  hand.replaceChildren(...S.hand.map((k,i)=>{
    const c=CARDS[k],b=document.createElement('button'),off=i-(n-1)/2;
    b.type='button';b.className='bt-hcard'+(S.step===3&&c.playable?' is-playable':'');
    b.style.setProperty('--r',(off*5)+'deg');b.style.setProperty('--dy',(off*off*4)+'px');
    b.setAttribute('aria-pressed',String(S.selected===i));b.setAttribute('aria-label',c.zh+(S.step===3&&c.playable?'（可出）':''));
    const name=document.createElement('span');name.textContent=c.zh;
    const img=new Image();img.alt='';img.loading='lazy';img.src=c.img;img.onerror=()=>img.remove();
    b.append(name,img);
    b.onclick=()=>{S.selected=S.selected===i?-1:i;renderHand();};
    return b;
  }));
  $('handCount').textContent=n;
}
function render(){
  document.querySelectorAll('#steps [data-step]').forEach(li=>{const s=+li.dataset.step;li.className=s===S.step?'is-current':s<S.step?'is-done':'';li.toggleAttribute('aria-current',s===S.step);});
  $('round').textContent='ROUND '+S.round;
  $('hint').textContent=PHASES[S.step].hint;
  const p=$('primary');p.textContent=PHASES[S.step].btn;p.disabled=S.step===2;
  $('myDeck').textContent=S.deck;
  $('myDice').classList.toggle('is-choosing',S.step===2);
  $('myScore').firstChild.textContent=S.gig.length;
  $('myCred').textContent=S.gig.reduce((a,g)=>a+g.v,0);
  $('myGigDice').replaceChildren(...S.gig.map(g=>{const d=document.createElement('span');d.className='bt-die is-mine';d.title='d'+g.n;d.dataset.sides=g.n;d.dataset.value=g.v;paint(d);return d;}));
  $('logCount').textContent=S.log.length;
  $('logList').replaceChildren(...S.log.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));
  renderHand();
}
$('primary').onclick=()=>{
  if(S.step===0){S.log.push('重置資源：傳奇與 Eddies 轉回就緒');S.step=1;}
  else if(S.step===1){const k=S.draws.shift()||'kiroshi';S.hand.push(k);S.deck--;S.log.push('抽 1 張：'+CARDS[k].zh);S.step=2;}
  else if(S.step===3){S.log.push('結束回合');S.round++;S.step=0;S.selected=-1;}
  render();
};
$('myDice').addEventListener('click',e=>{
  const d=e.target.closest('button.bt-die');if(!d||S.step!==2||d.disabled)return;
  const n=+d.dataset.die,v=1+Math.floor(Math.random()*n);
  d.disabled=true;S.gig.push({n,v});S.log.push('擲出 d'+n+'（'+v+'），放進委託區');S.step=3;render();
});
const tab=$('logTab'),log=$('log');
const setLog=open=>{log.hidden=!open;tab.setAttribute('aria-expanded',String(open));if(open)$('logClose').focus();else tab.focus();};
tab.onclick=()=>setLog(log.hidden);
$('logClose').onclick=()=>setLog(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!log.hidden)setLog(false);});
$('autopay').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));};
render();
// Fit the tilted mat: its top sits just under the top bar, its front edge just above the hand.
const mat=$('mat'),stage=document.querySelector('.bt-stage');
function fit(){
  mat.style.removeProperty('height');mat.style.setProperty('--lift','0px');
  if(matchMedia('(max-width:760px)').matches)return;
  const sr=stage.getBoundingClientRect(),cs=getComputedStyle(stage);
  const T=sr.top+parseFloat(cs.paddingTop),B=sr.bottom-parseFloat(cs.paddingBottom);
  let H=B-T,L=0;
  for(let i=0;i<5;i++){
    mat.style.height=H+'px';mat.style.setProperty('--lift',L+'px');
    const r=mat.getBoundingClientRect();
    H=H*(B-T)/r.height;L+=T-r.top;
  }
  mat.style.height=H+'px';mat.style.setProperty('--lift',L+'px');
}
addEventListener('resize',fit);
fit();if(document.fonts)document.fonts.ready.then(fit);
})();
