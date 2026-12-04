/* Website navigation helpers. Game state is created only by its existing deck picker. */
(()=>{'use strict';
 window.addEventListener('hashchange',()=>{
  const raw=location.hash.slice(1),page=raw==='practice'?'learn':raw||'home';
  if(!['home','learn','decks','rules','battle'].includes(page))return;
  if(document.getElementById(page)?.classList.contains('hide'))document.querySelector('header [data-page="'+page+'"]')?.click();
 });
 for(const button of document.querySelectorAll('[data-start-deck]'))button.addEventListener('click',()=>{
  const picker=document.getElementById('battleDeckChoice');if(!picker)return;
  picker.value=button.dataset.startDeck;picker.dispatchEvent(new Event('change',{bubbles:true}));
 });
 document.querySelector('[data-first-lesson]')?.addEventListener('click',()=>document.querySelector('#chapterNav button')?.click());
 // 事前準備與場地說明 belongs to lesson 01: shown only while that lesson is open.
 const learnPage=document.getElementById('learn'),lessonNav=document.getElementById('chapterNav');
 const markFirst=()=>{const cur=lessonNav?.querySelector('[aria-current="step"]');learnPage?.classList.toggle('is-lesson-1',!!cur&&cur===lessonNav.querySelector('button'))};
 if(lessonNav){new MutationObserver(markFirst).observe(lessonNav,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current']});markFirst()}
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(const button of document.querySelectorAll('[data-rule-section]'))button.addEventListener('click',()=>{
  const section=document.getElementById(button.dataset.ruleSection);if(!section)return;
  section.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});section.focus({preventScroll:true});
 });
 const search=document.getElementById('ruleSearch'),entries=[...document.querySelectorAll('#rules .term-entry')];
 const clear=document.getElementById('ruleSearchClear'),status=document.getElementById('ruleSearchStatus'),empty=document.getElementById('ruleSearchEmpty');
 function filterTerms(){
  const query=search.value.trim().toLocaleLowerCase();let count=0;
  for(const entry of entries){entry.hidden=!entry.textContent.toLocaleLowerCase().includes(query);if(!entry.hidden)count++;}
  clear.hidden=!query;empty.hidden=count>0;
  status.textContent=query?'找到 '+count+' 個術語':'16 個術語；點選名稱展開說明。';
 }
 search?.addEventListener('input',filterTerms);
 clear?.addEventListener('click',()=>{search.value='';filterTerms();search.focus()});
 // Keep the sticky chapter list below the header when its container meets the footer.
 const learning=document.getElementById('learn'),layout=learning?.querySelector('.learning-layout'),rail=learning?.querySelector('.learning-sidebar');
 let railFrame=0;
 function sizeChapterRail(){
  railFrame=0;if(!rail)return;
  if(learning.classList.contains('hide')||innerWidth<=800){rail.style.removeProperty('--learning-rail-space');return;}
  const top=parseFloat(getComputedStyle(rail).top)||0;
  const available=Math.max(0,Math.floor(Math.min(innerHeight-top-20,layout.getBoundingClientRect().bottom-top)));
  rail.style.removeProperty('--learning-rail-space');void available;
  const list=document.getElementById('chapterNav');if(list)requestAnimationFrame(()=>list.classList.toggle('is-overflowing',list.scrollHeight>list.clientHeight+2));
 }
 function queueChapterRail(){if(!railFrame)railFrame=requestAnimationFrame(sizeChapterRail)}
 window.addEventListener('scroll',queueChapterRail,{passive:true});
 window.addEventListener('resize',queueChapterRail);
 window.addEventListener('hashchange',queueChapterRail);
 if(layout&&window.ResizeObserver)new ResizeObserver(queueChapterRail).observe(layout);
 queueChapterRail();
})();

(function(){
 'use strict';
 const header=document.querySelector('.site-header');if(!header)return;
 let frame=0;
 function update(){frame=0;header.classList.toggle('is-scrolled',scrollY>4)}
 window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update)},{passive:true});
 update();
})();

(function(){
 'use strict';
 const header=document.querySelector('.site-header'),toggle=header&&header.querySelector('.nav-toggle');if(!toggle)return;
 let saved=0,closing=0;
 function set(open,restore=true){
  const isOpen=header.classList.contains('nav-open');
  if(open===isOpen)return;
  clearTimeout(closing);
  toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'關閉選單':'開啟選單');
  if(open){saved=scrollY;header.classList.remove('nav-closing');header.classList.add('nav-open');document.documentElement.classList.add('nav-locked');return}
  header.classList.remove('nav-open');header.classList.add('nav-closing');
  const done=()=>{header.classList.remove('nav-closing');document.documentElement.classList.remove('nav-locked');if(restore)scrollTo(0,saved)};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)done();else closing=setTimeout(done,240);
 }
 toggle.addEventListener('click',()=>set(!header.classList.contains('nav-open')));
 header.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>set(false,false)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
 document.addEventListener('click',e=>{if(!header.contains(e.target))set(false)});
})();

(function(){
 'use strict';
 const nav=document.getElementById('chapterNav');if(!nav)return;
 function center(){const cur=nav.querySelector('[aria-current="step"]');if(!cur)return;
  if(nav.scrollHeight>nav.clientHeight+4){const r=cur.offsetTop-nav.offsetTop,b=r+cur.offsetHeight;if(r<nav.scrollTop||b>nav.scrollTop+nav.clientHeight)nav.scrollTo({top:Math.max(0,r-nav.clientHeight/2+cur.offsetHeight/2),behavior:'smooth'})}
  if(nav.scrollWidth<=nav.clientWidth+4)return;
  const left=cur.getBoundingClientRect().left-nav.getBoundingClientRect().left+nav.scrollLeft-(nav.clientWidth-cur.offsetWidth)/2;nav.scrollTo({left:Math.max(0,left),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 new MutationObserver(center).observe(nav,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current']});
 center();
})();

(function(){
 'use strict';
 const go=document.querySelector('.v3-search-go'),input=document.getElementById('betaSearch'),results=document.getElementById('betaResults');if(!go||!input||!results)return;
 function run(){input.dispatchEvent(new Event('input',{bubbles:true}));input.blur();const y=results.getBoundingClientRect().top+scrollY-90;scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 go.addEventListener('click',run);
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}});
})();

(function(){
 'use strict';
 const box=document.querySelector('#betaCardCollection .beta-filters');if(!box)return;
 const groups=[['betaColor','v3-chips-color'],['betaRarity','v3-chips-rarity'],['betaType','v3-chips-type']];
 const all=[];
 const slug=v=>String(v).toLowerCase().replace(/[^a-z]+/g,'-');
 groups.forEach(([id,cls])=>{
  const sel=document.getElementById(id);if(!sel)return;const label=sel.closest('label');
  const row=document.createElement('div');row.className='v3-chips '+cls;row.setAttribute('role','group');row.setAttribute('aria-label',sel.getAttribute('aria-label')||label.firstChild.textContent.trim());
  const build=()=>{row.textContent='';[...sel.options].forEach(o=>{const b=document.createElement('button');b.type='button';b.className='v3-chip';b.dataset.value=o.value;
   const t=o.value==='all'?'全部':o.textContent.replace(/\s*\/\s*[A-Z]+$/,'');const sw=o.value==='all'?'':id==='betaColor'?'sw-'+o.value:id==='betaRarity'?'sw-r-'+slug(o.value):'';b.innerHTML=(sw?'<i class="sw '+sw+'"></i>':'')+'<span></span>';b.querySelector('span').textContent=t;if(id==='betaColor'&&o.value!=='all'){b.setAttribute('aria-label',t);b.title=t}
   b.addEventListener('click',()=>{if(sel.value===o.value)return;sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));sel.dispatchEvent(new Event('input',{bubbles:true}));sync()});row.append(b)});sync()};
  new MutationObserver(build).observe(sel,{childList:true,subtree:true});
  label.classList.add('has-chips');label.parentNode.insertBefore(row,label.nextSibling);
  row._sel=sel;all.push(row);sel.addEventListener('change',sync);build();
 });
 function sync(){all.forEach(row=>row.querySelectorAll('.v3-chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===row._sel.value))))}
 const reset=document.getElementById('v3FiltersReset');if(reset)reset.addEventListener('click',()=>setTimeout(sync,0));
 sync();
 // CARD DATABASE heading + results bar (count + sort), CyberDEX layout
 const rar=document.getElementById('betaRarity');
 
 const sortLabel=document.getElementById('betaSort')&&document.getElementById('betaSort').closest('label'),count=document.getElementById('betaCount');
 if(sortLabel&&count){const bar=document.createElement('div');bar.className='v3-results-bar';box.parentNode.insertBefore(bar,box.nextSibling);bar.append(count,sortLabel)}
 // rarity swatches on card tiles
 const grid=document.getElementById('betaResults');
 const tag=()=>grid.querySelectorAll('.beta-card-meta>span:not([data-r])').forEach(el=>el.dataset.r=slug(el.textContent.trim()));
 if(grid){new MutationObserver(tag).observe(grid,{childList:true,subtree:true});tag()}
})();


(function(){
 'use strict';
 // mobile rules index: highlight the section in view
 const nav=document.querySelector('#rules .rules-index nav');if(!nav||!('IntersectionObserver' in window))return;
 const btns=[...nav.querySelectorAll('[data-rule-section]')];
 const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){btns.forEach(b=>b.classList.toggle('is-current',b.dataset.ruleSection===e.target.id))}})},{rootMargin:'-40% 0px -55% 0px'});
 btns.forEach(b=>{const t=document.getElementById(b.dataset.ruleSection);if(t)io.observe(t)});
})();

(function(){
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // lesson swap fade
 const stage=document.getElementById('labStage');
 if(stage&&!reduced){let last='';new MutationObserver(()=>{const h=stage.querySelector('h2');const key=h?h.textContent:'';if(key===last)return;last=key;stage.classList.remove('is-swapping');void stage.offsetWidth;stage.classList.add('is-swapping');clearTimeout(stage._swapT);stage._swapT=setTimeout(()=>stage.classList.remove('is-swapping'),500)}).observe(stage,{childList:true})}
 // scroll reveal for big blocks (content stays visible if this never runs)
 if(reduced||!('IntersectionObserver' in window))return;
 const sel='#home .home-route,#home .home-closing,#rules .rule-section,#rules .rules-key-facts>div,#rules .rules-turn-flow li,#learn .lesson-references';
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 const arm=()=>document.querySelectorAll(sel).forEach((el,i)=>{if(el.dataset.reveal!==undefined||el.closest('.hide'))return;const r=el.getBoundingClientRect();el.dataset.reveal='';if(r.top<innerHeight){el.classList.add('is-in');return}const sib=[...el.parentElement.children].indexOf(el);el.style.transitionDelay=Math.min(sib,3)*60+'ms';io.observe(el)});
 document.body.classList.add('js-reveal');arm();
 window.addEventListener('hashchange',()=>requestAnimationFrame(arm));
})();

(function(){
 'use strict';
 // count the hero numbers up the first time the home page is shown
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const nums=[...document.querySelectorAll('#home .hero-facts strong')].filter(el=>/^\d+$/.test(el.textContent.trim()));
 if(!nums.length)return;
 const run=()=>{if(document.getElementById('home')?.classList.contains('hide'))return;nums.forEach(el=>{if(el.dataset.counted)return;el.dataset.counted='1';const end=+el.textContent.trim(),pad=el.textContent.trim().length,t0=performance.now(),d=900;const step=now=>{const k=Math.min(1,(now-t0)/d),v=Math.round(end*(1-Math.pow(1-k,3)));el.textContent=String(v).padStart(pad,'0');if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})};
 setTimeout(run,350);window.addEventListener('hashchange',()=>setTimeout(run,350));
})();

(function(){
 'use strict';
 // accordions: CSS grid-row transition (0fr <-> 1fr) — same path in Chrome and Safari, no measuring
 const SEL='#rules .term-entry,#learn .lesson-ref,#decks details.deck-collection';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const wrap=d=>{let w=d.querySelector(':scope>.acc-body');if(!w){w=document.createElement('div');w.className='acc-body';const inner=document.createElement('div');inner.className='acc-inner';w.append(inner);d.append(w)}
  const inner=w.firstElementChild;[...d.children].filter(k=>k.tagName!=='SUMMARY'&&k!==w).forEach(k=>inner.append(k));return w};
 document.querySelectorAll(SEL).forEach(d=>{const w=wrap(d);if(d.open)w.classList.add('is-open')});
 document.addEventListener('toggle',e=>{const d=e.target;if(d.matches&&d.matches(SEL)){const w=wrap(d);if(d.open&&!d.dataset.closing&&!d.dataset.opening)w.classList.add('is-open')}},true);
 document.addEventListener('click',e=>{
  const summary=e.target.closest('summary');if(!summary)return;
  const d=summary.parentElement;if(!d||!d.matches(SEL)||reduced())return;
  e.preventDefault();const w=wrap(d);clearTimeout(d._accT);
  if(!d.open||d.dataset.closing){
   delete d.dataset.closing;d.dataset.opening='1';w.classList.remove('is-open');d.open=true;
   void w.offsetHeight;const h=w.firstElementChild.scrollHeight;w.style.setProperty('--acc-dur',Math.min(.75,Math.max(.32,h/1700)).toFixed(2)+'s');
   requestAnimationFrame(()=>requestAnimationFrame(()=>{w.classList.add('is-open');delete d.dataset.opening}));
  }else{
   d.dataset.closing='1';w.style.setProperty('--acc-dur',Math.min(.6,Math.max(.28,w.offsetHeight/2200)).toFixed(2)+'s');w.classList.remove('is-open');
   const done=()=>{if(d.dataset.closing){delete d.dataset.closing;d.open=false}};
   w.addEventListener('transitionend',function h(ev){if(ev.target===w&&ev.propertyName==='grid-template-rows'){w.removeEventListener('transitionend',h);done()}});
   d._accT=setTimeout(done,700);
  }
 },true);
})();

(function(){
 'use strict';
 const dir={'→':'right','↗':'up-right','↘':'down-right','←':'left','↻':'spin','↺':'spin-back'};
 const tag=()=>document.querySelectorAll('span[aria-hidden]:not([data-dir])').forEach(el=>{const g=el.textContent.trim();if(dir[g])el.dataset.dir=dir[g]});
 tag();new MutationObserver(tag).observe(document.body,{childList:true,subtree:true});
})();

(function(){
 'use strict';
 // closing ticker → seamless marquee (two identical halves)
 const rows=document.querySelectorAll('#home .closing-rows');const row=rows[rows.length-1];if(!row||row.classList.contains('is-marquee'))return;
 const words=['BUILD YOUR DECK','READ THE TABLE','TAKE THE GIG','OWN THE NIGHT'];const track=document.createElement('div');track.className='marquee-track';
 for(let k=0;k<2;k++)for(let r=0;r<2;r++)words.forEach(t=>{const s=document.createElement('span');s.className='marquee-item';s.textContent=t;if(k)s.setAttribute('aria-hidden','true');track.append(s)});
 row.replaceChildren(track);row.classList.add('is-marquee');
})();

(function(){
 'use strict';
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const fire=(el,cls='is-glitch')=>{if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),520)};
 // page titles glitch once when a page is shown
 const titleFor=id=>document.querySelector('#'+id+' .site-page-heading h1, #'+id+' .hero-copy h1');
 const onPage=()=>{const id=(location.hash||'#home').slice(1);setTimeout(()=>fire(titleFor(id)),760)};
 window.addEventListener('hashchange',onPage);onPage();
 // lesson tab glitches on lesson change; result title glitches when it appears
 const stage=document.getElementById('labStage');if(!stage)return;let lastKey='',lastNotice='';
 new MutationObserver(()=>{
  const h=stage.querySelector('h2'),key=h?h.textContent:'';
  if(key&&key!==lastKey){lastKey=key;lastNotice='';fire(stage.querySelector('.chapter-progress .number'),'is-glitch-soft')}
  const fb=stage.querySelector('.lesson-feedback');const n=fb?fb.textContent:'';
  if(fb&&n!==lastNotice){lastNotice=n;fb.classList.add('is-new')}
  if(!fb)lastNotice='';
 }).observe(stage,{childList:true,subtree:true});
})();
(function(){
 'use strict';
 // don't yank the page when the lesson is already on screen
 const stage=document.getElementById('labStage');if(!stage)return;const orig=stage.scrollIntoView.bind(stage);
 stage.scrollIntoView=function(opts){const r=stage.getBoundingClientRect(),hdr=document.querySelector('.site-header')?.getBoundingClientRect().bottom||0;
  if(r.top>=hdr+8&&r.top<innerHeight-200)return;return orig(opts)};
})();

(function(){
 'use strict';
 // the chapter list is rebuilt on every click; skip hover transitions for that frame so nothing re-animates
 const nav=document.getElementById('chapterNav');if(!nav)return;
 new MutationObserver(()=>{nav.classList.add('is-rebuilt');requestAnimationFrame(()=>requestAnimationFrame(()=>nav.classList.remove('is-rebuilt')))}).observe(nav,{childList:true});
})();
// Lesson header shows how many lessons are done; lesson text that points at 事前準備 becomes a link to that view.
(()=>{'use strict';
 const stage=document.getElementById('labStage'),nav=document.getElementById('chapterNav');if(!stage||!nav)return;
 const sync=()=>{
  const tab=stage.querySelector(':scope>.chapter-progress');
  if(tab){let done=stage.querySelector(':scope>.lesson-done');if(!done){done=document.createElement('p');done.className='lesson-done';tab.after(done)}
   const total=nav.querySelectorAll('button').length,n=nav.querySelectorAll('button.completed').length,text=total?'已完成 '+n+' / '+total+' 課':'';
   if(done.textContent!==text)done.textContent=text}
  for(const p of stage.querySelectorAll('.chapter-learning p')){
   if(p.querySelector('.ref-inline'))continue;
   for(const node of p.childNodes){
    if(node.nodeType!==3||!node.data.includes('「組牌與開局細節」'))continue;
    const [before,after]=node.data.split('「組牌與開局細節」');if(after===undefined)continue;
    const link=document.createElement('button');link.type='button';link.className='ref-inline';link.textContent='組牌與開局細節';
    link.addEventListener('click',()=>{const ref=document.getElementById('referenceSetup');if(!ref)return;ref.querySelector('summary')&&!ref.open&&ref.querySelector('summary').click();
     const hdr=document.querySelector('header')?.getBoundingClientRect().bottom||0,sticky=innerWidth<=800?(document.querySelector('#learn .learning-sidebar')?.offsetHeight||0):0;
     scrollTo({top:ref.getBoundingClientRect().top+scrollY-hdr-sticky-16,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
    node.replaceWith(before+'「',link,'」'+after);break;
   }
  }
 };
 new MutationObserver(sync).observe(stage,{childList:true,subtree:true,characterData:false});
 new MutationObserver(sync).observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 sync();
})();
// Lesson diagrams: one small original figure per lesson, placed under the lesson text (presentation only).
(()=>{'use strict';
 const stage=document.getElementById('labStage');if(!stage)return;
 const DIE={4:'M16 4l13 23H3z',6:'M5 5h22v22H5z',8:'M16 2l14 14-14 14L2 16z',10:'M16 2l13 11-13 17L3 13z',12:'M16 2l14 10-5 17H7L2 12z',20:'M16 2l13 7.5v13L16 30 3 22.5v-13z'};
 const die=(n,label=n,cls='')=>`<svg class="lf-die ${cls}" viewBox="0 0 32 32" aria-hidden="true"><path d="${DIE[n]||DIE[20]}"/>${label===''?'':`<text x="16" y="${n===4?20:16.5}">${label}</text>`}</svg>`;
 const I={
  card:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="9" y="4" width="14" height="24" rx="2"/></svg>',
  cardAccent:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="9" y="4" width="14" height="24" rx="2" class="is-accent"/></svg>',
  side:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="9" width="24" height="14" rx="2"/></svg>',
  sideAccent:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="9" width="24" height="14" rx="2" class="is-accent"/></svg>',
  down:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="9" y="4" width="14" height="24" rx="2"/><path d="M9 12l14-8M9 20l14-8M9 28l14-8" class="is-thin"/></svg>',
  call:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="9" y="4" width="14" height="24" rx="2" class="is-accent"/><path d="M13 12h6M13 16h6M13 20h4" class="is-thin"/></svg>',
  eddie:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" class="is-gold"/><text x="16" y="16.5" class="is-gold-text">€$</text></svg>',
  eddieSpent:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" class="is-dimline"/><text x="16" y="16.5">€$</text></svg>',
  gear:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="5"/><path d="M16 3v5M16 24v5M3 16h5M24 16h5M7 7l3.5 3.5M21.5 21.5L25 25M25 7l-3.5 3.5M10.5 21.5L7 25"/></svg>',
  shield:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l11 5v8c0 6.5-5 10.5-11 13-6-2.5-11-6.5-11-13V8z" class="is-accent"/></svg>',
  clash:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 6l20 20M26 6L6 26M6 11V6h5M26 21v5h-5"/></svg>',
  check:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 17l6 6 12-14" class="is-ok"/></svg>'
 };
 const box=(icon,title,note='',cls='',num='')=>`<div class="lf-box ${cls}">${icon||''}${num?`<em>${num}</em>`:''}<b>${title}</b>${note?`<small>${note}</small>`:''}</div>`;
 const arrow=(label='')=>`<div class="lf-op is-arrow"><svg viewBox="0 0 24 10" aria-hidden="true"><path d="M0 5h22M18 1l4 4-4 4"/></svg>${label?`<span>${label}</span>`:''}</div>`;
 const op=t=>`<div class="lf-op"><span class="lf-sym">${t}</span></div>`;
 const dice=(list,cls='')=>`<span class="lf-dice ${cls}">${list.map(([n,l])=>die(n,l)).join('')}</span>`;
 const num=t=>`<span class="lf-num">${t}</span>`;
 const fig=(label,row,cap='')=>`<figure class="lesson-fig" aria-label="${label}">${(Array.isArray(row)?row:[row]).map(r=>`<div class="lf-row">${r}</div>`).join('')}${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
 const FIGS={
  '先準備，再行動':fig('回合流程：重置、抽牌、擲骰、主要階段',
   box('', '重置','已使用的卡牌轉回就緒','','01')+arrow()+box('','抽牌','從主牌組抽 1 張','','02')+arrow()+box('','擲骰','從合事佬區擲 1 顆','','03')+arrow()+box('','主要階段','變賣、出牌、呼叫、攻擊','is-accent','04'),
   '前三步是準備階段；做完才進入主要階段。'),
  '歐元與傳奇卡都能支付':fig('兩種付款來源',
   [box(I.card,'變賣 1 張手牌','有變賣標籤・每回合 1 張・面朝下放到歐元區')+arrow('成為')+box(I.eddie,'1 €$','真正的歐元','is-gold'),
    box(I.sideAccent,'橫置傳奇卡','傳奇區內，翻開或蓋著都可以')+arrow('支付')+box(I.eddieSpent,'1 €$','可以付款，但不算歐元')]),
  '呼叫傳奇，就是翻開蓋牌':fig('呼叫傳奇：支付 1 歐元翻開一張蓋著的傳奇卡',
   box(I.down,'蓋著的傳奇卡','傳奇區・隨機一張')+arrow('支付 1 €$')+box(I.call,'翻開','有 CALL 能力就在此時觸發','is-accent'),
   '每回合最多呼叫 1 次；對手攻擊時也能用來反應。'),
  '委託骰從哪裡來？':fig('委託骰從合事佬區擲出後進入委託區',
   box(dice([[4,4],[6,6],[8,8],[10,10],[12,12],[20,20]],'is-fixer'),'合事佬區','任選 1 顆；d20 必須留到最後')+arrow('擲出')+box(dice([[8,5]],'is-single'),'委託區','擲出的骰子放這裡','is-accent')),
  '就緒與已使用':fig('就緒與已使用的差別',
   box(I.card,'就緒 Ready','直立；一般攻擊不能選它')+box(I.sideAccent,'已使用 Spent','橫置；一般攻擊只能選這種','is-accent')),
  '怎麼搶委託骰？':fig('戰力決定能搶幾顆委託骰',
   box(dice([[20,'']]),'戰力 1–9','搶 1 顆','is-accent')+box(dice([[20,''],[20,'']]),'戰力 10 以上','搶 2 顆','is-dim')+box(dice([[20,''],[20,''],[20,'']]),'更高','可能搶更多','is-dim')),
  '裝備讓戰力變高':fig('裝備加上戰力，達到 10 就能搶 2 顆',
   box(I.card,'單位','戰力 7')+op('+')+box(I.gear,'裝備','戰力 +3')+op('=')+box(dice([[20,''],[20,'']]),'戰力 10','一次搶 2 顆','is-accent'),
   '數字為示意；實際數值看卡面。'),
  '對手可以攔截':fig('攔截：就緒的攔截者橫置自己，攻擊改為交戰',
   box(I.card,'攻擊者','要去搶委託骰')+arrow('攻擊')+box(I.shield,'攔截者','就緒 → 橫置自己','is-accent')+arrow()+box(I.clash,'改為交戰','這次攻擊搶不到骰子')),
  '什麼時候才算贏？':fig('勝利看委託骰數量，不看點數',
   box(dice([[20,''],[20,''],[20,''],[20,''],[20,''],[20,''],[20,'']],'is-seven'),'7 顆','回合開始時持有 → 獲勝','is-accent')+box(dice([[20,20],[12,12],[10,10]]),'3 顆・共 42 點','點數再高也還沒贏','is-dim')),
  '街頭聲望能觸發卡牌能力':fig('街頭聲望是點數總和',
   box(dice([[6,2],[8,4],[10,6]]),'3 顆委託骰','點數 2、4、6')+op('=')+box(num('12'),'街頭聲望','點數加總：卡牌能力看這個','is-accent')+box(num('3'),'骰子數量','勝利看的是這個','is-dim')),
  '真實費用與出牌狀態':fig('變賣、付款到出牌',
   box(I.card,'手牌','有變賣標記')+arrow('變賣')+box(I.eddie,'就緒 Eddie','可以拿來付款','is-gold')+arrow('付款')+box(I.eddieSpent,'已使用 Eddie','付過就轉為已使用')+arrow('出牌')+box(I.cardAccent,'單位進入戰場','帶有 Lag','is-accent'))
 };
 const sync=()=>{
  const h=stage.querySelector(':scope>h2'),learn=stage.querySelector(':scope>.chapter-learning');if(!h||!learn)return;
  const key=h.textContent.trim(),html=FIGS[key],cur=stage.querySelector(':scope>.lesson-fig');
  if(cur&&cur.dataset.key===key)return;
  cur?.remove();if(!html)return;
  const t=document.createElement('template');t.innerHTML=html;const f=t.content.firstElementChild;f.dataset.key=key;learn.after(f);
 };
 new MutationObserver(sync).observe(stage,{childList:true});sync();
})();
