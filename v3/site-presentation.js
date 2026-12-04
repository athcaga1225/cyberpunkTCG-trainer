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
 // 事前準備 is a separate view: the rail link opens it, any lesson closes it.
 const learnPage=document.getElementById('learn'),refLink=document.querySelector('[data-learn-reference]');
 const setReference=on=>{learnPage?.classList.toggle('is-reference',on);refLink?.setAttribute('aria-pressed',String(on))};
 refLink?.addEventListener('click',()=>{
  const reference=document.getElementById('referenceSetup');if(!reference)return;
  setReference(true);reference.open=true;
  const main=learnPage.querySelector('.learning-main'),hdr=document.querySelector('header')?.getBoundingClientRect().bottom||0;
  const sticky=innerWidth<=800?(learnPage.querySelector('.learning-sidebar')?.offsetHeight||0):0;
  const top=main.getBoundingClientRect().top+scrollY-hdr-sticky-16;
  if(scrollY>top)scrollTo({top,behavior:'instant'});
 });
 document.getElementById('chapterNav')?.addEventListener('click',e=>{if(e.target.closest('button'))setReference(false)},true);
 document.querySelector('[data-first-lesson]')?.addEventListener('click',()=>setReference(false),true);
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
 if(rar){const h=document.createElement('h3');h.className='v3-db-heading';h.textContent='CARD DATABASE / 卡牌圖鑑';box.insertBefore(h,rar.closest('label'))}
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
 const sel='#home .home-route,#home .home-closing,#rules .rule-section,#rules .rules-key-facts>div,#rules .rules-turn-flow li,#learn .lesson-references,#decks .v3-db-heading';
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
  if(fb&&n!==lastNotice){lastNotice=n;fb.classList.add('is-new');fire(fb.querySelector('.lesson-feedback-title'))}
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
    const [before,after]=node.data.split(/詳細配置可在本課下方的「組牌與開局細節」展開查看/);if(after===undefined)continue;
    const link=document.createElement('button');link.type='button';link.className='ref-inline';link.textContent='事前準備';
    link.addEventListener('click',()=>document.querySelector('[data-learn-reference]')?.click());
    node.replaceWith(before+'詳細配置可在「',link,'」查看'+after);break;
   }
  }
 };
 new MutationObserver(sync).observe(stage,{childList:true,subtree:true,characterData:false});
 new MutationObserver(sync).observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 sync();
})();
