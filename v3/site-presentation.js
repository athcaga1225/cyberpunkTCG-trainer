// The full loading animation remains below; normal pages currently opt out.
document.body.dataset.loadingScreen=window.NCT_FEATURES?.loadingScreen?'on':'off';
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
  section.focus({preventScroll:true});
  const top=Math.max(0,section.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(section).scrollMarginTop)||0));
  if(reduced()){scrollTo(0,top);return}
  glide(top);
 });
 /* slower, eased page scroll for the rules index (the browser's smooth scroll jumps long distances very fast); any touch, wheel or key stops it */
 let glideId=0;
 function glide(to){
  const from=scrollY,dist=to-from;if(Math.abs(dist)<2)return;
  const dur=Math.min(1800,Math.max(700,Math.abs(dist)*0.55)),t0=performance.now(),id=++glideId;
  const stop=()=>{glideId++;['wheel','touchstart','keydown'].forEach(ev=>removeEventListener(ev,stop))};
  ['wheel','touchstart','keydown'].forEach(ev=>addEventListener(ev,stop,{passive:true,once:true}));
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const step=now=>{if(id!==glideId)return;const t=Math.min(1,(now-t0)/dur);scrollTo(0,from+dist*ease(t));if(t<1)requestAnimationFrame(step);else stop()};
  requestAnimationFrame(step);
 }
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
 // is-over-content: the page's hero art has scrolled out from under the header
 function update(){frame=0;header.classList.toggle('is-scrolled',scrollY>4);
  if(scrollY<8){header.classList.remove('is-over-content');return} // every page starts with its hero art under the header
  if(header.matches('.nav-open,.nav-closing'))return; // menu open/closing: keep the current state
  const art=[...document.querySelectorAll('#home .hero-art,.site-page-heading>[class*="hero-art"]')].find(e=>e.offsetParent!==null&&e.getBoundingClientRect().height>0);
  if(!art){if(scrollY<8)header.classList.remove('is-over-content');return} // between pages (or a page still loading): at the top the header must stay see-through
  // solid once the art has gone, or (desktop) as soon as the hero's own text would slide under the header
  const host=art.closest('.site-hero,.site-page-heading')||art.parentElement,copy=matchMedia('(min-width:801px)').matches&&host&&host.querySelector('.site-eyebrow,h1'); /* desktop only: phones keep their existing timing */
  header.classList.toggle('is-over-content',art.getBoundingClientRect().bottom<header.offsetHeight+40||!!(copy&&copy.getBoundingClientRect().top<header.offsetHeight+8))}
 // page switches change which hero is under the header without any scroll: re-check while the new page settles
 const settle=()=>{if(scrollY<8)header.classList.remove('is-over-content');[0,120,300,600,1000,1600,2500].forEach(t=>setTimeout(update,t))};
 window.addEventListener('hashchange',settle);
 const mo=new MutationObserver(settle);document.querySelectorAll('main>section,body>section,[data-page-section]').forEach(sec=>mo.observe(sec,{attributes:true,attributeFilter:['class','hidden']}));
 const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
 window.addEventListener('scroll',queue,{passive:true});
 /* iOS Safari can move the page (fragment jump, scroll restore, menu unlock) without a usable scroll event: watching the hero art and a marker at the very top of the page re-checks whenever either crosses the header line */
 if(window.IntersectionObserver){
  const mark=document.createElement('div');mark.setAttribute('aria-hidden','true');mark.style.cssText='position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none';document.body.prepend(mark);
  const io=new IntersectionObserver(queue,{rootMargin:'-60px 0px 0px 0px',threshold:[0,1]});
  io.observe(mark);document.querySelectorAll('#home .hero-art,.site-page-heading>[class*="hero-art"]').forEach(a=>io.observe(a));
  const io2=new IntersectionObserver(queue,{threshold:[0,1]});io2.observe(mark);
 }
 window.addEventListener('pageshow',settle);
 update();
})();

(function(){
 'use strict';
 const header=document.querySelector('.site-header'),toggle=header&&header.querySelector('.nav-toggle');if(!toggle)return;
 let saved=0,closing=0;
 function set(open,restore=true,instant){
  const isOpen=header.classList.contains('nav-open');
  if(open===isOpen)return;
  clearTimeout(closing);
  toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'關閉選單':'開啟選單');
  if(open){saved=scrollY;header.classList.remove('nav-closing');header.classList.add('nav-open');document.documentElement.classList.add('nav-locked');return}
  header.classList.remove('nav-open');header.classList.add('nav-closing');
  const done=()=>{header.classList.remove('nav-closing');document.documentElement.classList.remove('nav-locked');
   /* a page switch lands at the top. iOS Safari ignores scrollTo while the menu's overflow:hidden is still applied (the class removal is not laid out yet), so repeat it after the next frames */
   const y=restore?saved:0,go=()=>{scrollTo(0,y);window.dispatchEvent(new Event('scroll'))};
   go();requestAnimationFrame(()=>requestAnimationFrame(go));
   if(!restore){setTimeout(go,80);setTimeout(go,240);
    /* iOS: jumping to the top re-expands Safari's toolbar; it shifts the page ~33px while scrollY keeps reading 0, so a plain scrollTo(0,0) does nothing.
       Once the toolbar has settled, nudge to 1px and back to 0 so Safari really moves to the top. Skipped if the visitor has started scrolling. */
    let touched=false;const off=()=>{touched=true};addEventListener('touchstart',off,{once:true,passive:true});addEventListener('wheel',off,{once:true,passive:true});
    /* the 1px nudge was not enough (debug log: DOM positions identical, Safari still drew the page ~32px high).
       Finish with a short smooth scroll up, which Safari handles like a finger pulling to the top. */
    let nudged=false;const nudge=()=>{if(touched||nudged||scrollY>2)return;nudged=true;scrollTo(0,40);requestAnimationFrame(()=>scrollTo({top:0,behavior:'smooth'}))};
    setTimeout(nudge,450);
    if(window.visualViewport){const vv=window.visualViewport,onR=()=>{};vv.addEventListener('resize',onR);setTimeout(()=>vv.removeEventListener('resize',onR),1200)}}};
  if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){header.classList.add('nav-instant');done();requestAnimationFrame(()=>requestAnimationFrame(()=>header.classList.remove('nav-instant')))}else closing=setTimeout(done,240);
 }
 toggle.addEventListener('click',()=>set(!header.classList.contains('nav-open')));
 header.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>set(false,false,true)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
 document.addEventListener('click',e=>{if(!header.contains(e.target))set(false)});
})();

(function(){
 'use strict';
 ['chapterNav','rulesNav'].forEach(id=>{const nav=document.getElementById(id);if(!nav)return; /* rules index scrolls sideways on phones too: keep its current item in view */
 function center(){const cur=nav.querySelector('[aria-current="step"]');if(!cur)return;
  if(nav.scrollHeight>nav.clientHeight+4){const r=cur.offsetTop-nav.offsetTop,b=r+cur.offsetHeight;if(r<nav.scrollTop||b>nav.scrollTop+nav.clientHeight)nav.scrollTo({top:Math.max(0,r-nav.clientHeight/2+cur.offsetHeight/2),behavior:'smooth'})}
  if(nav.scrollWidth<=nav.clientWidth+4)return;
  const left=cur.getBoundingClientRect().left-nav.getBoundingClientRect().left+nav.scrollLeft-(nav.clientWidth-cur.offsetWidth)/2;nav.scrollTo({left:Math.max(0,left),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 new MutationObserver(center).observe(nav,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current']});
 center();});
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
   b.addEventListener('click',()=>{const next=sel.value===o.value&&o.value!=='all'?'all':o.value;if(sel.value===next)return;sel.value=next;sel.dispatchEvent(new Event('change',{bubbles:true}));sel.dispatchEvent(new Event('input',{bubbles:true}));sync()});row.append(b)});sync()};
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
 // rules index: highlight the section in view (same state as the learn rail)
 const nav=document.querySelector('#rules .rules-index nav');if(!nav||!('IntersectionObserver' in window))return;
 const btns=[...nav.querySelectorAll('[data-rule-section]')];
 const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){btns.forEach(b=>{if(b.dataset.ruleSection===e.target.id)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})}})},{rootMargin:'-40% 0px -55% 0px'});
 btns.forEach(b=>{const t=document.getElementById(b.dataset.ruleSection);if(t)io.observe(t)});
 if(btns[0]&&!btns.some(b=>b.hasAttribute('aria-current')))btns[0].setAttribute('aria-current','step'); /* first section is shown on arrival, mark it like the learn rail */
})();

(function(){
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // lesson swap fade
 const stage=document.getElementById('labStage');
 if(stage&&!reduced){let last=(stage.querySelector('h2')||{}).textContent||'';new MutationObserver(()=>{const h=stage.querySelector('h2');const key=h?h.textContent:'';if(!key||key===last)return;last=key; /* empty = mid re-render, not a new lesson */stage.classList.remove('is-swapping');void stage.offsetWidth;stage.classList.add('is-swapping');clearTimeout(stage._swapT);stage._swapT=setTimeout(()=>stage.classList.remove('is-swapping'),500);if(typeof rearm==='function')requestAnimationFrame(rearm)}).observe(stage,{childList:true})}
 let rearm=null;
 // scroll reveal for big blocks (content stays visible if this never runs)
 if(reduced||!('IntersectionObserver' in window))return;
 const sel='#home .site-section-heading,#home .home-route,#home .home-closing,#rules .rule-section,#rules .rules-key-facts>div,#rules :is(.rules-setup,.rules-timing)>div,#rules .rules-turn-flow li,#rules .rule-note,#learn .lesson-references,#learn #labStage>:is(.lesson-fig,.lesson-colors,.chapter-quiz,.arena,.actions,.chapter-actions),#decks .v3-filter-heading,#decks .beta-filters';
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 const arm=()=>document.querySelectorAll(sel).forEach((el,i)=>{if(el.dataset.reveal!==undefined||el.closest('.hide'))return;const r=el.getBoundingClientRect();el.dataset.reveal='';if(r.top<innerHeight){el.classList.add('is-in');return}const sib=[...el.parentElement.children].indexOf(el);el.style.transitionDelay=(el.matches('#home .home-route')&&matchMedia('(min-width:801px)').matches?sib*220:Math.min(sib,3)*60)+'ms';io.observe(el)});
 document.body.classList.add('js-reveal');arm();rearm=arm;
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
 const fire=(el,cls='is-glitch')=>{if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);setTimeout(()=>{el.classList.remove(cls);if(el.tagName==='H1')el.classList.add('nct-anim-done')},520)};
 // a page title that has finished its glitch keeps still (removing the glitch class must not replay the entrance fade); re-armed when its page is hidden
 document.querySelectorAll('main>section').forEach(s=>new MutationObserver(()=>{if(s.classList.contains('hide'))s.querySelectorAll('h1.nct-anim-done').forEach(h=>h.classList.remove('nct-anim-done'))}).observe(s,{attributes:true,attributeFilter:['class']}));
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
  if(fb&&n!==lastNotice){lastNotice=n;fb.classList.add('is-new');
   // grow open instead of popping in: height, padding and opacity ease together, nothing below jumps
   if(fb.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const cs=getComputedStyle(fb),h=fb.offsetHeight;
    fb.animate([{height:'0px',paddingTop:'0px',paddingBottom:'0px',marginTop:'0px',marginBottom:'0px',opacity:0,overflow:'hidden'},
     {height:h+'px',paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom,marginTop:cs.marginTop,marginBottom:cs.marginBottom,opacity:1,overflow:'hidden'}],
     {duration:380,easing:'cubic-bezier(.2,.7,.2,1)'})}}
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
// Lesson text that points at 事前準備 becomes a link to that view.
(()=>{'use strict';
 const stage=document.getElementById('labStage'),nav=document.getElementById('chapterNav');if(!stage||!nav)return;
 const sync=()=>{
  const tab=stage.querySelector(':scope>.chapter-progress');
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
// Lesson diagrams (layout and drawings from the v7 diagram study, set in the site's type and colours).
(()=>{'use strict';
 const stage=document.getElementById('labStage');if(!stage)return;
 let uid=0;
 const DIE={
  4:['24,3 45,41 3,41','M24,3 24,32 3,41 M24,32L45,41',29],
  6:['5,12 29,4 43,15 43,39 19,47 5,35','M5,12 19,23 43,15 M19,23V47',27],
  8:['24,2 45,24 24,46 3,24','M24,2 13,24 24,46 35,24 24,2 M3,24H45',24.5],
  10:['24,2 45,21 24,46 3,21','M24,2 13,29 24,46 35,29 24,2 M3,21L13,29 24,20 35,29 45,21',24],
  12:['24,2 45,18 37,44 11,44 3,18','M24,2V13L35,21 31,34H17L13,21 24,13 M3,18L13,21 M45,18L35,21 M11,44L17,34 M37,44L31,34',25],
  20:['24,2 44,13 44,35 24,46 4,35 4,13','M24,2 13,17 4,35 35,17 44,35 13,17 24,46 35,17 24,2',24.5]};
 const die=(n,label='',cls='')=>{const [pts,fac,ty]=DIE[n],id='vfd'+(++uid);
  const mask=label===''?'':`<defs><radialGradient id="${id}g"><stop offset="60%" stop-color="#000"/><stop offset="100%" stop-color="#fff"/></radialGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48"><rect width="48" height="48" fill="#fff"/><ellipse cx="24" cy="${ty}" rx="${String(label).length>1?14:10}" ry="11" fill="url(#${id}g)"/></mask></defs>`;
  return `<svg class="vf-die ${cls}" viewBox="0 0 48 48" aria-hidden="true">${mask}<polygon points="${pts}" class="vf-die-body"/><path d="${fac}" class="vf-die-facet"${label===''?'':` mask="url(#${id}m)"`}/>${label===''?'':`<text x="24" y="${ty}">${label}</text>`}</svg>`};
 const art='<path d="M7 8H37V35H7Z" class="vf-card-art"/><path d="M7 31L18 19L25 26L37 12M7 42H37M7 48H30M7 54H24" class="vf-card-lines"/>';
 const cardBody=(inner)=>`<rect x="1.5" y="1.5" width="41" height="61" rx="2" class="vf-card-body"/>${inner}`;
 const card=(cls='')=>`<svg class="vf-card ${cls}" viewBox="0 0 44 64" aria-hidden="true">${cardBody(art)}</svg>`;
 const cardDown=()=>`<svg class="vf-card" viewBox="0 0 44 64" aria-hidden="true">${cardBody('<path d="M7 8H37V56H7Z M7 36L29 8 M7 51L37 13 M15 56L37 29" class="vf-card-lines"/>')}</svg>`;
 const cardSpent=(cls='')=>`<svg class="vf-card is-spent ${cls}" viewBox="0 0 64 44" aria-hidden="true"><g transform="translate(64 0) rotate(90)">${cardBody(art)}</g></svg>`;
 const coin=(cls='')=>`<svg class="vf-coin ${cls}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" class="vf-coin-ring"/><circle cx="24" cy="24" r="17" class="vf-coin-fill"/><text x="24" y="24.5">€$</text></svg>`;
 const sym=d=>`<svg class="vf-sym" viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/></svg>`;
 const S={reset:'M9 20A16 16 0 1 1 12 35 M9 9V20H20',draw:'M17 7h18a2 2 0 0 1 2 2v28a2 2 0 0 1-2 2H17a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M10 14V43H30 M26 14V31 M20 25L26 31 32 25',
  main:'M27 4L11 27h12l-3 17 17-24H25z',shield:'M24 5L41 12V24Q41 36 24 44Q7 36 7 24V12Z',clash:'M8 8L39 39 M30 39H39V30 M40 8L9 39 M9 30V39H18'};
 window.NCTFig={die,card,cardDown,cardSpent,coin,sym,S};
 const visual=v=>`<div class="vf-visual">${v}</div>`;
 const node=(v,title,note='',cls='')=>`<div class="vf-node ${cls}">${visual(v)}<div class="vf-text"><b>${title}</b>${note?`<small>${note}</small>`:''}</div></div>`;
 const arrow=(label='')=>`<div class="vf-arrow"><svg viewBox="0 0 28 12" aria-hidden="true"><path d="M1 6h25M21 1l5 5-5 5"/></svg>${label?`<span>${label}</span>`:''}</div>`;
 const op=t=>`<div class="vf-arrow is-op"><span class="vf-op">${t}</span></div>`;
 const sep='<div class="vf-sep" aria-hidden="true"></div>';
 const dice=(list,cls='')=>`<span class="vf-dice ${cls}">${list.map(([n,l])=>die(n,l)).join('')}</span>`;
 const gen=k=>dice(Array.from({length:k},()=>[20,'']));
 const big=(t,cls='')=>`<span class="vf-big ${cls}">${t}</span>`;
 const step=(n,t)=>`<em>${n}</em>${t}`;
 const fig=(label,rows,cap='',cls='')=>`<figure class="lesson-fig ${cls}" aria-label="${label}">${(Array.isArray(rows)?rows:[rows]).map(r=>`<div class="vf-row">${r}</div>`).join('')}${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
 const FIGS={
  '先準備，再行動':()=>fig('回合流程：重置、抽牌、擲骰、主要階段',
   node(sym(S.reset),step('01','重置'),'已使用的卡牌轉回就緒')+arrow()+node(sym(S.draw),step('02','抽牌'),'從主牌組抽 1 張')+arrow()+node(die(8,5),step('03','擲骰'),'從合事佬區擲 1 顆')+arrow()+node(sym(S.main),step('04','主要階段'),'變賣、出牌、呼叫、攻擊','is-accent')
   +'<div class="vf-phase is-prep">準備階段・01–03</div><div class="vf-phase is-main">主要階段・04</div>','','is-turn'),
  '歐元與傳奇卡都能支付':()=>fig('兩種付款方式',[
   node(card(),'變賣 1 張手牌','有變賣標籤・每回合 1 張・面朝下放到歐元區')+arrow('成為')+node(coin('is-gold'),'1 €$','真正的歐元','is-gold'),
   node(cardSpent('is-red'),'橫置傳奇卡','傳奇區內，翻開或蓋著都可以')+arrow('支付')+node(coin('is-dim'),'1 €$','可以付款，但不算歐元')]),
  '呼叫傳奇，就是翻開蓋牌':()=>fig('呼叫傳奇：支付 1 歐元翻開一張蓋著的傳奇卡',
   node(cardDown(),'蓋著的傳奇卡','傳奇區・隨機一張')+arrow('支付 1 €$')+node(card('is-red'),'翻開','有 CALL 能力就在此時觸發','is-accent'),
   '每回合最多呼叫 1 次；對手攻擊時也能用來反應。'),
  '委託骰從哪裡來？':()=>fig('委託骰從合事佬區擲出後進入委託區',
   node(dice([[4,''],[6,''],[8,''],[10,''],[12,''],[20,'']],'is-fixer'),'合事佬區','任選 1 顆；d20 必須留到最後','is-wide')+arrow('擲出')+node(die(8,5),'委託區','擲出的骰子放這裡','is-accent')),
  '就緒與已使用':()=>fig('就緒與已使用的差別',
   node(card(),'就緒 Ready','直立；一般攻擊不能選它')+sep+node(cardSpent('is-red'),'已使用 Spent','橫置；一般攻擊只能選這種','is-accent')),
  '怎麼搶委託骰？':()=>fig('戰力決定能搶幾顆委託骰',
   node(gen(1),'戰力 1–9','搶 1 顆','is-accent')+sep+node(gen(2),'戰力 10 以上','搶 2 顆')+sep+node(gen(3),'更高','可能搶更多','is-dim'),'','is-tiers'),
  '裝備讓戰力變高':()=>fig('裝備加上戰力，達到 10 就能搶 2 顆',
   node(big('7'),'單位','戰力 7')+op('+')+node(big('3'),'裝備','戰力 +3')+op('=')+node(big('10','is-red'),'總戰力 10',`一次搶 2 顆 ${gen(2)}`,'is-accent'),
   '數字為示意；實際數值看卡面。'),
  '對手可以攔截':()=>fig('攔截：就緒的攔截者橫置自己，攻擊改為交戰',
   node(card(),'攻擊者','要去搶委託骰')+arrow('攻擊')+node(sym(S.shield),'攔截者','就緒 → 橫置自己','is-accent')+arrow()+node(sym(S.clash),'改為交戰','這次攻擊搶不到骰子')),
  '什麼時候才算贏？':()=>fig('勝利看委託骰數量，不看點數',
   node(gen(7),'7 顆','回合開始時持有 → 獲勝','is-accent is-wide')+sep+node(dice([[20,20],[12,12],[10,10]]),'3 顆・共 42 點','點數再高也還沒贏','is-dim')),
  '街頭聲望能觸發卡牌能力':()=>fig('街頭聲望是點數總和',
   node(dice([[6,2],[8,4],[10,6]]),'3 顆委託骰','點數 2、4、6')+op('=')+node(big('12','is-red'),'街頭聲望','點數加總：卡牌能力看這個','is-accent')+sep+node(big('3'),'骰子數量','勝利看的是這個','is-dim')),
  '真實費用與出牌狀態':()=>fig('變賣、付款到出牌',
   node(card(),'手牌','有變賣標記')+arrow('變賣')+node(coin('is-gold'),'就緒 Eddie','可以拿來付款','is-gold')+arrow('付款')+node(coin('is-dim'),'已使用 Eddie','付過就轉為已使用')+arrow('出牌')+node(card('is-red'),'單位進入戰場','帶有 Lag','is-accent'))
 };
 const sync=()=>{
  const h=stage.querySelector(':scope>h2'),learn=stage.querySelector(':scope>.chapter-learning');if(!h||!learn)return;
  const key=h.textContent.trim(),make=FIGS[key],cur=stage.querySelector(':scope>.lesson-fig');
  if(cur&&cur.dataset.key===key)return;
  cur?.remove();if(!make)return;
  const t=document.createElement('template');t.innerHTML=make();const f=t.content.firstElementChild;f.dataset.key=key;learn.after(f);
 };
 new MutationObserver(sync).observe(stage,{childList:true});sync();
})();
// 事前準備 figures (v10 study): metrics, dice set, setup steps, card types, payment, dice shapes.
(()=>{'use strict';
 const F=window.NCTFig;if(!F)return;
 const {die,card,cardDown,cardSpent,coin,sym}=F;
 const rep=(n,f)=>Array.from({length:n},f).join('');
 const DN=[[4,'四面骰'],[6,'六面骰'],[8,'八面骰'],[10,'十面骰'],[12,'十二面骰'],[20,'二十面骰']];
 const mount=(sel,cls,html)=>{const el=document.querySelector(sel);if(!el)return;el.className='rf-fig '+cls;el.innerHTML=html};
 const metric=(v,value,unit,title,note,cls='')=>`<div class="rf-metric ${cls}"><div class="rf-visual">${v}</div><div class="rf-value"><b>${value}</b><i>${unit}</i></div><strong>${title}</strong><small>${note}</small></div>`;
 mount('#preGameChecklist .ref-fig-deck','rf-deck',
  metric(`<span class="rf-cards is-step">${rep(3,()=>card('is-red'))}</span>`,'3','張','傳奇卡','不同名，另外放','is-accent')+
  metric(`<span class="rf-stack is-step">${rep(3,()=>cardDown())}</span>`,'40<span>–</span>50','張','主牌組','不含傳奇卡')+
  metric(`<span class="rf-cards is-step">${rep(3,()=>card())}</span>`,'≤ 3','張','同名、同副標題','最多 3 張'));

 mount('#preGameChecklist .ref-fig-dice','rf-dice',DN.map(([n,zh])=>`<div class="rf-die">${die(n,'')}<strong>d${n}</strong><small>${zh}</small></div>`).join(''));
 const steps=document.querySelectorAll('#preGameChecklist .pregame-setup-flow>div');
 const stepFigs=[
  `<span class="rf-cards is-step">${rep(3,()=>cardDown())}</span>`,
  `<span class="rf-dice-mini">${DN.map(([n])=>die(n,'')).join('')}</span>`,
  `<span class="rf-order-dice">${die(20,'')+die(20,'')}</span>`,
  `<span class="rf-opening-hand">${rep(6,()=>cardDown())}</span>`];
 steps.forEach((st,i)=>{if(st.querySelector('.rf-step-visual')||!stepFigs[i])return;const v=document.createElement('div');v.className='rf-step-visual';v.setAttribute('aria-hidden','true');v.innerHTML=stepFigs[i];(st.querySelector('.pregame-step-title')||st.querySelector('.pregame-mini-label'))?.after(v)});
 const T=[['M24 5L41 12V24Q41 36 24 44Q7 36 7 24V12Z','傳奇卡','LEGEND','決定 RAM'],['M24 9a6 6 0 1 1 0 12a6 6 0 1 1 0-12 M12 39c0-7 5-12 12-12s12 5 12 12','單位卡','UNIT','負責戰鬥'],['M24 16a8 8 0 1 1 0 16a8 8 0 1 1 0-16 M24 5V11M24 37V43M5 24H11M37 24H43M10 10L14 14M34 34L38 38M38 10L34 14M14 34L10 38','裝備卡','GEAR','強化角色'],['M18 16L10 24L18 32M30 16L38 24L30 32M26 13L22 35','程式卡','PROGRAM','一次性效果']];
 mount('#referenceCards .ref-fig-types','rf-types',T.map(([d,zh,en,note])=>`<div class="rf-type">${sym(d)}<strong>${zh}<em>${en}</em></strong><small>${note}</small></div>`).join(''));
 mount('#referenceCards .ref-fig-pay','rf-pay',
  `<div class="rf-pay-row"><span class="rf-icon">${card()}</span><span class="rf-body"><strong>變賣手牌</strong><small>具變賣標籤・每回合限 1 張・成為歐元</small></span><b class="rf-gain">+1 €$</b></div>`+
  `<div class="rf-pay-row"><span class="rf-icon">${cardSpent('is-red')}</span><span class="rf-body"><strong>橫置傳奇卡</strong><small>可支付的就緒傳奇卡・不產生歐元</small></span><b class="rf-gain is-pay">支付 1 €$</b></div><p class="rf-footnote">每張就緒資源可支付 1 €$；確認支付後才會橫置。</p>`);
 document.querySelectorAll('#learn :is(.field-die-label,.field-map-die)').forEach(el=>{const m=(el.textContent.match(/d(4|6|8|10|12|20)/)||[])[1];const old=el.querySelector(':scope>svg:not(.vf-die)');if(!m||!old||el.dataset.rf)return;const t=document.createElement('template');t.innerHTML=die(+m,'');old.replaceWith(t.content.firstElementChild);el.dataset.rf='1'});
})();
// Catalogue filters: row 1 search | series | go, row 2 type | colour, row 3 rarity.
(()=>{'use strict';
 const box=document.querySelector('#decks .beta-filters');if(!box)return;
 const row=box.querySelector('.v3-search-row'),series=box.querySelector('.v3-filter-series'),go=row?.querySelector('.v3-search-go');
 if(row&&series){series.classList.add('is-moved');row.after(series)}
 const group=(selId,cls)=>{const sel=document.getElementById(selId),label=sel?.closest('label'),chips=box.querySelector('.'+cls);if(!label||!chips||label.parentElement.classList.contains('v3-fgroup'))return;const g=document.createElement('div');g.className='v3-fgroup v3-fgroup-'+selId.slice(4).toLowerCase();label.before(g);g.append(label,chips)};
 const run=()=>{group('betaType','v3-chips-type');group('betaColor','v3-chips-color');group('betaRarity','v3-chips-rarity')};
 run();setTimeout(run,0);
})();
// Edition switch (as on CyberDEX): ALL / BETA / RETAIL narrows the series list.
(()=>{'use strict';
 const box=document.querySelector('#decks .beta-filters'),sel=document.getElementById('betaSeries');if(!box||!sel||box.querySelector('.v3-fgroup-edition'))return;
 const ED={all:{label:'ALL',sets:null,first:'all'},beta:{label:'BETA',sets:['beta-all','beta','topper','heist','power'],first:'beta-all'},retail:{label:'RETAIL',sets:['retail-all','retail','retail-heist','retail-power'],first:'retail-all'}};
 const editionOf=v=>v==='all'?'all':/^retail/.test(v)?'retail':'beta';
 const g=document.createElement('div');g.className='v3-fgroup v3-fgroup-edition';
 g.innerHTML='<span class="v3-flabel">EDITION · 版本</span><div class="v3-chips v3-chips-edition" role="group" aria-label="卡牌版本"></div>';
 const row=g.querySelector('.v3-chips');
 Object.entries(ED).forEach(([k,e])=>{const b=document.createElement('button');b.type='button';b.className='v3-chip';b.dataset.edition=k;b.innerHTML='<span></span>';b.firstChild.textContent=e.label;b.addEventListener('click',()=>choose(k));row.append(b)});
 const apply=k=>{const sets=ED[k].sets;[...sel.options].forEach(o=>{o.hidden=!!sets&&!sets.includes(o.value)});row.querySelectorAll('.v3-chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.edition===k)))};
 const choose=k=>{apply(k);const want=ED[k].first;if(editionOf(sel.value)!==k||(k==='all'&&sel.value!=='all')){sel.value=want;sel.dispatchEvent(new Event('change',{bubbles:true}));sel.dispatchEvent(new Event('input',{bubbles:true}))}};
 sel.addEventListener('change',()=>apply(editionOf(sel.value)));
 const series=box.querySelector('.v3-filter-series');(series||box.querySelector('.v3-search-row')).before(g);
 apply(editionOf(sel.value));
 document.getElementById('v3FiltersReset')?.addEventListener('click',()=>setTimeout(()=>apply(editionOf(sel.value)),0));
})();
// Series picker: a styled list instead of the native menu; the hidden select stays the source of truth.
(()=>{'use strict';
 const makePicker=(sel,NAMES={},extra='')=>{if(!sel||sel.dataset.picker)return;sel.dataset.picker='1';
 const wrap=document.createElement('div');wrap.className='v3-picker '+extra;
 const btn=document.createElement('button');btn.type='button';btn.className='v3-picker-btn';btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');
 const list=document.createElement('ul');list.className='v3-picker-list';list.setAttribute('role','listbox');list.tabIndex=-1;list.hidden=true;
 const lid=sel.id+'List';list.id=lid;btn.setAttribute('aria-controls',lid);
 const text=o=>{const [a,b]=NAMES[o.value]||[o.textContent,''];return '<b>'+a+'</b>'+(b?'<i>'+b+'</i>':'')};
 const render=()=>{const o=sel.options[sel.selectedIndex];btn.innerHTML='<span class="v3-picker-val">'+text(o)+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  list.innerHTML='';[...sel.options].forEach((op,i)=>{if(op.hidden)return;const li=document.createElement('li');li.setAttribute('role','option');li.dataset.value=op.value;li.id=lid+'-'+i;li.setAttribute('aria-selected',String(op.value===sel.value));li.innerHTML=text(op);li.addEventListener('click',()=>pick(op.value));list.append(li)})};
 let active=-1;
 const items=()=>[...list.children];
 const mark=i=>{const it=items();active=Math.max(0,Math.min(it.length-1,i));it.forEach((li,k)=>li.classList.toggle('is-active',k===active));const cur=it[active];if(cur){list.setAttribute('aria-activedescendant',cur.id);cur.scrollIntoView({block:'nearest'})}};
 const open=()=>{render();list.hidden=false;wrap.classList.add('is-open');btn.setAttribute('aria-expanded','true');mark(items().findIndex(li=>li.dataset.value===sel.value));list.focus({preventScroll:true})};
 const close=(focus=true)=>{if(list.hidden)return;list.hidden=true;wrap.classList.remove('is-open');btn.setAttribute('aria-expanded','false');if(focus)btn.focus({preventScroll:true})};
 const pick=v=>{if(sel.value!==v){sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}));sel.dispatchEvent(new Event('input',{bubbles:true}))}render();close()};
 btn.addEventListener('click',()=>list.hidden?open():close());
 btn.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();open()}});
 list.addEventListener('keydown',e=>{const it=items();if(e.key==='ArrowDown'){e.preventDefault();mark(active+1)}else if(e.key==='ArrowUp'){e.preventDefault();mark(active-1)}else if(e.key==='Home'){e.preventDefault();mark(0)}else if(e.key==='End'){e.preventDefault();mark(it.length-1)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();it[active]&&pick(it[active].dataset.value)}else if(e.key==='Escape'||e.key==='Tab'){if(e.key==='Escape')e.preventDefault();close(e.key==='Escape')}});
 document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))close(false)});
 sel.addEventListener('change',render);
 new MutationObserver(render).observe(sel,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
 sel.classList.add('v3-picker-native');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
 wrap.append(btn,list);sel.after(wrap);render();
 document.getElementById('v3FiltersReset')?.addEventListener('click',()=>setTimeout(render,0));
 };
 makePicker(document.getElementById('betaSeries'),{all:['所有系列',''],'beta-all':['Beta 全部','All'],beta:['Welcome to Night City','Beta Booster'],topper:['Box Topper','Beta'],heist:['The Heist','Starter Deck'],power:['Embracing Power','Starter Deck'],retail:['Welcome to Night City','Retail Booster'],'retail-all':['Retail 全部','All'],'retail-heist':['The Heist','Retail Starter'],'retail-power':['Embracing Power','Retail Starter']},'is-series');
 makePicker(document.getElementById('betaSort'),{},'is-sort');
 makePicker(document.getElementById('betaPageSelect'),{},'is-page');
})();
// Pagination: words in their own span so phones can show arrows only.
(()=>{'use strict';
 [['betaPrevious','←','上一頁',true],['betaNext','→','下一頁',false]].forEach(([id,arrow,word,lead])=>{const b=document.getElementById(id);if(!b||b.querySelector('.pg-word'))return;
  b.setAttribute('aria-label',word);b.innerHTML=lead?'<span class="pg-arrow" aria-hidden="true">'+arrow+'</span><span class="pg-word">'+word+'</span>':'<span class="pg-word">'+word+'</span><span class="pg-arrow" aria-hidden="true">'+arrow+'</span>'});
})();
// Hero facts: one meaningful line icon per fact (lessons, starter decks, Traditional Chinese).
(()=>{'use strict';
 const spans=document.querySelectorAll('#home .hero-facts>span');if(spans.length!==3||spans[0].querySelector('.hf-icon'))return;
 const P=['<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  '<rect x="8" y="3" width="11" height="15" rx="1.5"/><path d="M5 6.5V19a1.5 1.5 0 0 0 1.5 1.5H15"/>',
  '<path d="M7.5 2.5v1.8M3 5.5h9M10.6 5.5C9.7 9 7.2 11.6 3.4 13M4.4 5.5c.9 3.5 3.4 6.1 7.2 7.5M12.5 19l4-9.5 4 9.5M14 16h5"/>']; /* 繁中: a 文/A language mark */
 spans.forEach((s,i)=>{const t=document.createElement('template');t.innerHTML='<svg class="hf-icon" viewBox="0 0 24 24" aria-hidden="true">'+P[i]+'</svg>';s.prepend(t.content.firstElementChild)});
})();
// Catalogue updates keep the list visible; only newly loaded artwork fades in.
(()=>{'use strict';
 const grid=document.getElementById('betaResults');if(!grid)return;
 let held=0,release=0;
 const prep=img=>{if(img.dataset.fx)return;img.dataset.fx='1';const done=()=>img.classList.add('is-loaded');if(img.complete&&img.naturalWidth)done();else{img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true})}};
 new ResizeObserver(()=>{if(grid.childElementCount)held=grid.offsetHeight}).observe(grid);
 new MutationObserver(()=>{
  if(held){grid.style.minHeight=held+'px';clearTimeout(release);release=setTimeout(()=>{grid.style.minHeight='';held=grid.offsetHeight},600)}
  grid.querySelectorAll('.beta-card-art img').forEach(prep);
 }).observe(grid,{childList:true});
 grid.querySelectorAll('.beta-card-art img').forEach(prep);
})();

/* v49: keyboard-only focus ring */
(function(){var r=document.documentElement;
 document.addEventListener('keydown',function(e){if(e.key==='Tab')r.classList.add('kbd-nav')},true);
 ['pointerdown','mousedown','touchstart'].forEach(function(t){document.addEventListener(t,function(){r.classList.remove('kbd-nav')},{capture:true,passive:true})});
})();

// Rules page figures: same drawings as the lessons (dice, cards, step icons).
(()=>{'use strict';
 const F=window.NCTFig,page=document.getElementById('rules');if(!F||!page)return;
 const {die,card,cardDown,cardSpent,sym,S}=F;const spentDown=()=>'<svg class="vf-card is-spent" viewBox="0 0 64 44" aria-hidden="true"><g transform="translate(64 0) rotate(90)">'+cardDown().replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</g></svg>';const rep=(n,f)=>Array.from({length:n},f).join('');
 const add=(el,html,cls,where='beforeend')=>{if(!el||el.querySelector(':scope>.'+cls.split(' ')[0]))return;el.insertAdjacentHTML(where,'<div class="'+cls+'" aria-hidden="true">'+html+'</div>')};
 const facts=page.querySelectorAll('.rules-key-facts>div');
 if(facts[0])facts[0].querySelector('.rule-figure')?.insertAdjacentHTML('afterend','<div class="rr-dice" aria-hidden="true">'+rep(7,()=>die(20,''))+'</div>');
 if(facts[1])facts[1].querySelector('.rule-figure')?.insertAdjacentHTML('afterend','<div class="rr-dice" aria-hidden="true">'+die(6,2)+die(8,4)+die(10,6)+'</div>');
 const dd=page.querySelectorAll('.rules-setup dd');
 add(dd[0],'<span class="rr-group"><span class="rr-cards">'+rep(3,()=>card('is-red'))+'</span><em>傳奇卡</em></span><span class="rr-group"><span class="rr-cards">'+cardDown()+'</span><em>40–50 主牌組</em></span><span class="rr-group"><span class="rr-dice is-small">'+[4,6,8,10,12,20].map(n=>die(n,'')).join('')+'</span><em>六顆委託骰</em></span>','rr-strip');
 add(dd[1],'<span class="rr-group"><span class="rr-cards">'+spentDown()+spentDown()+cardDown()+'</span><em>傳奇卡蓋放，先手最左 2 張已使用</em></span><span class="rr-group"><span class="rr-cards">'+rep(6,()=>cardDown())+'</span><em>起始手牌 6 張</em></span>','rr-strip');
 const icons=[sym(S.reset),sym(S.draw),die(20,''),sym(S.main)];
 page.querySelectorAll('.rules-turn-flow>li:not(.rr-phase)').forEach((li,i)=>{if(!li.querySelector('.rr-step-icon')&&icons[i])li.insertAdjacentHTML('afterbegin','<span class="rr-step-icon" aria-hidden="true">'+icons[i]+'</span>')});
})();

// Smooth scroll (desktop, fine pointer): optional wheel inertia (WHEEL_INERTIA), and
// programmatic smooth scrolls (anchors, chapter jumps, pagination) use the same easing.
// Off on touch devices, with reduced motion, in battle mode, while a dialog is open or the menu is locked.
(()=>{'use strict';
 const fine=matchMedia('(pointer:fine) and (min-width:801px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.scrollingElement||document.documentElement;
 const enabled=()=>fine.matches&&!reduced.matches&&!document.body.classList.contains('battle-wide')&&!document.documentElement.classList.contains('nav-locked')&&!document.querySelector('dialog[open]');
 const maxY=()=>root.scrollHeight-innerHeight;
 let cur=scrollY,target=scrollY,raf=0,own=0;
 const stop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;cur=target=scrollY};
 const step=()=>{cur+=(target-cur)*.11;if(Math.abs(target-cur)<.6)cur=target;own++;root.scrollTop=cur;raf=cur===target?0:requestAnimationFrame(step)};
 const go=y=>{if(!raf){cur=scrollY}target=Math.max(0,Math.min(maxY(),y));if(!raf)raf=requestAnimationFrame(step)};
 addEventListener('scroll',()=>{if(own){own--;return}if(raf&&Math.abs(scrollY-cur)>2)stop();else if(!raf)cur=target=scrollY},{passive:true});
 const canScrollInside=(el,dy)=>{for(;el&&el!==document.body&&el!==document.documentElement;el=el.parentElement){
  const oy=getComputedStyle(el).overflowY;if(!/(auto|scroll|overlay)/.test(oy)||el.scrollHeight<=el.clientHeight+1)continue;
  if(dy<0?el.scrollTop>0:el.scrollTop+el.clientHeight<el.scrollHeight-1)return true}return false};
 const WHEEL_INERTIA=false; // B: eased wheel scrolling, off for now (A only); set true to turn it back on
 addEventListener('wheel',e=>{
  if(!WHEEL_INERTIA||!enabled()||e.ctrlKey||e.defaultPrevented||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if(canScrollInside(e.target,e.deltaY))return;
  e.preventDefault();
  const d=e.deltaY*(e.deltaMode===1?40:e.deltaMode===2?innerHeight:1);
  go((raf?target:scrollY)+d);
 },{passive:false});
 const nativeTo=window.scrollTo.bind(window);
 window.scrollTo=function(a,b){
  if(a&&typeof a==='object'&&a.behavior==='smooth'&&a.left==null&&typeof a.top==='number'&&enabled()){go(a.top);return}
  stop();return nativeTo.apply(window,arguments)};
 const nativeInto=Element.prototype.scrollIntoView;
 Element.prototype.scrollIntoView=function(o){
  if(o&&typeof o==='object'&&o.behavior==='smooth'&&(!o.block||o.block==='start')&&enabled()){
   const m=parseFloat(getComputedStyle(this).scrollMarginTop)||0;go(this.getBoundingClientRect().top+scrollY-m);return}
  return nativeInto.apply(this,arguments)};
 // in-page anchor links get the same glide
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||!enabled())return;
  const id=a.getAttribute('href').slice(1);const t=id&&document.getElementById(id);if(!t||t.matches('main>section'))return;
  e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'})});
})();


// Colour tabs keep their choice when the lesson re-renders after an answer (they are independent of the quiz).
(()=>{'use strict';
 const stage=document.getElementById('labStage');if(!stage)return;
 let saved={key:'',idx:0},busy=false;
 const lessonKey=()=>{const h=stage.querySelector('h2');return h?h.textContent:''};
 stage.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.lesson-colors-row button');if(!b||busy)return;
  saved={key:lessonKey(),idx:[...b.parentElement.children].indexOf(b)}},true);
 new MutationObserver(()=>{if(busy)return;const row=stage.querySelector('.lesson-colors-row');if(!row)return;
  if(lessonKey()!==saved.key){saved={key:lessonKey(),idx:0};return}
  const want=row.children[saved.idx];if(!want||want.getAttribute('aria-pressed')==='true')return;
  busy=true;row.classList.add('no-anim');want.click();void row.offsetWidth;busy=false;requestAnimationFrame(()=>requestAnimationFrame(()=>row.classList.remove('no-anim')))}).observe(stage,{childList:true,subtree:true});
})();

// Headings rise line by line out of a soft blur; home images open from a crop as they scroll in.
(()=>{'use strict';
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
 const EASE='cubic-bezier(.2,.7,.2,1)';
 // 1) headings: wrap each <br>-separated line, reveal lines with a stagger
 const heads=document.querySelectorAll('#home .site-section-heading h2,#rules .rule-section h2,#learn .lesson-references>h2,#decks .v3-filter-heading h2');
 heads.forEach(h=>{
  const lines=h.innerHTML.split(/<br\s*\/?>/i);let n=0;
  // a single line with an accent <em> rises in two beats: plain words, then the accent
  h.innerHTML=lines.map(l=>{const k=lines.length===1?l.indexOf('<em'):-1;const segs=k>0?[l.slice(0,k),l.slice(k)]:[l];
   return segs.map(seg=>'<span class="nct-line" style="--i:'+(n++)+'">'+seg+'</span>').join('')}).join('<br>');
  h.classList.add('nct-lines');
 });
 const hio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('is-on');hio.unobserve(e.target)}),{rootMargin:'0px 0px -10% 0px'});
 heads.forEach(h=>hio.observe(h));
 // 2) images: crop opens to full frame while the picture settles from a slight zoom
 const pics=document.querySelectorAll(matchMedia('(min-width:801px)').matches?'#home .starter-feature-art':'#home .route-pic,#home .starter-feature-art'); /* desktop: route cards enter one by one instead (see .home-route reveal) */
 pics.forEach(p=>p.classList.add('nct-pic-wait'));
 const pio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const p=e.target;pio.unobserve(p);
  const img=p.querySelector('img');
  const a=p.animate([{clipPath:'inset(18% 0 18% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:1100,easing:EASE,fill:'forwards'});
  if(img)img.animate([{scale:'1.16'},{scale:'1'}],{duration:1300,easing:EASE,fill:'forwards'});
  a.finished.then(()=>{p.classList.remove('nct-pic-wait');p.getAnimations().forEach(x=>x.cancel());if(img)img.getAnimations().filter(x=>x.effect&&x.effect.getKeyframes().some(k=>k.scale)).forEach(x=>x.cancel())}).catch(()=>{});
 }),{rootMargin:'0px 0px -6% 0px'});
 pics.forEach(p=>pio.observe(p));
})();

// v162: card detail popup: canvas glitch (pixel mosaic, then horizontal smears) ~0.65s, 1s after the popup has fully appeared
(()=>{
 const dlg=document.getElementById('betaCardDetail');
 if(!dlg||!window.MutationObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let openedAt=0;
 new MutationObserver(()=>{if(dlg.open)openedAt=performance.now()}).observe(dlg,{attributes:true,attributeFilter:['open']});
 const R=(a,b)=>a+Math.random()*(b-a);
 const glitch=(frame,img)=>{
  if(!dlg.open||!img.isConnected||!img.naturalWidth)return;
  frame.querySelectorAll('.nct-gcv').forEach(e=>e.remove());
  const W=img.offsetWidth,H=img.offsetHeight;if(W<40)return;
  const pad=Math.round(W*.2),dpr=Math.min(2,devicePixelRatio||1);
  const cv=document.createElement('canvas');cv.className='nct-gcv';cv.setAttribute('aria-hidden','true');
  cv.width=(W+pad*2)*dpr;cv.height=H*dpr;Object.assign(cv.style,{left:(img.offsetLeft-pad)+'px',top:img.offsetTop+'px',width:(W+pad*2)+'px',height:H+'px'});
  frame.append(cv);const g=cv.getContext('2d');g.scale(dpr,dpr);
  const tiny=document.createElement('canvas');tiny.width=tiny.height=4;const tg=tiny.getContext('2d');
  const sx=img.naturalWidth/W,sy=img.naturalHeight/H,grid=W/22,DUR=650;const t0=performance.now();let last=-1;
  const frameDraw=now=>{
   const t=(now-t0)/DUR;if(t>=1||!dlg.open){cv.remove();return}
   const tick=Math.floor((now-t0)/45);if(tick===last){requestAnimationFrame(frameDraw);return}last=tick;
   g.clearRect(0,0,W+pad*2,H);g.imageSmoothingEnabled=false;
   if(t<.55){const k=1-t/.55,n=Math.round(4+16*k);g.filter='saturate(1.9) brightness(1.25)';
    for(let i=0;i<n;i++){const bw=Math.round(R(1,3.2))*grid,bh=Math.round(R(1,2.4))*grid;const x=Math.floor(R(0,W-bw)/grid)*grid,y=Math.floor(R(0,H-bh)/grid)*grid;
     const cells=Math.max(1,Math.round(bw/grid));tg.clearRect(0,0,4,4);tg.drawImage(img,x*sx,y*sy,bw*sx,bh*sy,0,0,Math.min(4,cells),Math.min(4,Math.max(1,Math.round(bh/grid))));
     const off=Math.random()<.45?Math.round(R(-pad,pad)/grid)*grid:0;g.globalAlpha=R(.85,1);
     g.drawImage(tiny,0,0,Math.min(4,cells),Math.min(4,Math.max(1,Math.round(bh/grid))),pad+x+off,y,bw,bh)}}
   g.filter='none';if(t>.3){const k=1-Math.max(0,(t-.3)/.7),n=Math.round(1+6*k);
    for(let i=0;i<n;i++){const y=R(H*.08,H*.92),h=R(1.5,5),stretch=R(.4,1)*pad;g.globalAlpha=R(.6,.95);
     g.drawImage(img,0,y*sy,img.naturalWidth,h*sy,pad-stretch*R(.2,1),y,W+stretch*R(.6,1.6),h);
     g.globalAlpha=.55;g.fillStyle='#ff3b5c';g.fillRect(pad-stretch*.8+3,y-1,W*.5,1);g.fillStyle='#2ee6ff';g.fillRect(pad+W*.4-3,y+h,W*.6+stretch*.6,1)}}
   g.globalAlpha=1;requestAnimationFrame(frameDraw)};
  requestAnimationFrame(frameDraw);
 };
 const schedule=frame=>{const img=frame.querySelector('img');if(!img)return;frame.dataset.glitched='1';
  const go=()=>setTimeout(()=>{const sinceOpen=performance.now()-openedAt;const wait=sinceOpen<1500?Math.max(0,380+500-sinceOpen):300;setTimeout(()=>glitch(frame,img),wait)},0);
  if(img.complete&&img.naturalWidth)go();else img.addEventListener('load',go,{once:true})};
 new MutationObserver(()=>{const f=dlg.querySelector('.beta-detail-image-frame:not([data-glitched])');if(f)schedule(f)}).observe(dlg,{childList:true,subtree:true});
})();

// v142: rules turn flow phase title cards + learn field map boot-up
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const flow=document.querySelector('#rules .rules-turn-flow');
 if(flow&&!flow.querySelector('.rr-phase')){
  const steps=flow.querySelectorAll(':scope>li');
  const mk=(cls,n,en,zh)=>{const li=document.createElement('li');li.className='rr-phase '+cls;li.innerHTML='<span class="rr-phase-tag">PHASE '+n+'</span><b>'+en+'</b><small>'+zh+'</small>';return li};
  if(steps.length===4){
   const a=mk('rr-phase-start','01','START PHASE','開始階段'),b=mk('rr-phase-main','02','MAIN PHASE','主要階段');
   flow.insertBefore(a,steps[0]);flow.insertBefore(b,steps[3]);
   if(!reduce&&'IntersectionObserver' in window){
    [a,b].forEach(e=>e.classList.add('rr-wait'));
    const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){[a,b].forEach(e=>{e.classList.remove('rr-wait');e.classList.add('rr-in')});io.disconnect()}},{threshold:.3});io.observe(flow);
   }
  }
 }
 const board=document.querySelector('#learn #tableOrientation .field-map-board');
 if(board&&!reduce&&'IntersectionObserver' in window){
  board.querySelectorAll('.field-map-zone').forEach((z,i)=>z.style.setProperty('--z',i));
  const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){board.classList.add('nct-boot');setTimeout(()=>board.classList.remove('nct-boot'),1800);io.disconnect()}},{threshold:.35});io.observe(board);
 }
})();

// v143: HUD callouts and lesson titles: tag, then scan in once when they come into view (lesson titles replay on lesson change)
(()=>{
 const SEL='#rules .rule-note,#learn .chapter-quiz,#learn #labStage>h2';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const io='IntersectionObserver' in window&&!reduce?new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;const e=x.target;io.unobserve(e);e.classList.remove('nct-hud-wait');e.classList.remove('nct-hud-in');void e.offsetWidth;e.classList.add('nct-hud-in');setTimeout(()=>e.classList.remove('nct-hud-in'),1300)}),{threshold:.2}):null;
 let titleShown=false,quizKey=null;
 const tag=()=>document.querySelectorAll(SEL).forEach(e=>{
  if(e.classList.contains('nct-hud'))return;
  e.classList.add('nct-hud');
  // lesson titles scan in only the first time; switching lessons shows them directly
  if(e.matches('#labStage>h2')){if(titleShown)return;titleShown=true}
  // the quiz scans in once per lesson; re-renders after answering show it directly
  if(e.matches('#labStage .chapter-quiz')){const k=(document.querySelector('#labStage .chapter-progress .number')||{}).textContent||'';if(k===quizKey)return;quizKey=k}
  if(io){e.classList.add('nct-hud-wait');io.observe(e)}
 });
 tag();
 const stage=document.getElementById('labStage');
 if(stage&&window.MutationObserver)new MutationObserver(tag).observe(stage,{childList:true});
})();

// v147: home closing line lights up character by character as it scrolls through the view
(()=>{
 const h=document.querySelector('#home .home-closing h2');if(!h||h.dataset.lit)return;h.dataset.lit='1';
 const text=h.textContent;h.setAttribute('aria-label',text);
 h.innerHTML=[...text].map(c=>'<span class="nct-lit" aria-hidden="true">'+c+'</span>').join('');
 const chars=[...h.children];
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){chars.forEach(c=>c.style.opacity=1);return}
 let raf=0;const upd=()=>{raf=0;if(document.getElementById('home')?.classList.contains('hide'))return;const r=h.getBoundingClientRect(),vh=innerHeight;
  const atEnd=scrollY+vh>=document.documentElement.scrollHeight-4;const p=atEnd?1:Math.max(0,Math.min(1,(vh*.9-r.top)/(vh*.35)));const n=chars.length;
  chars.forEach((c,i)=>{const v=Math.max(0,Math.min(1,p*n*1.15-i));c.style.opacity=(.18+.82*v).toFixed(3)})};
 const q=()=>{if(!raf)raf=requestAnimationFrame(upd)};addEventListener('scroll',q,{passive:true});addEventListener('resize',q);
 new MutationObserver(q).observe(document.getElementById('home'),{attributes:true,attributeFilter:['class']});upd();
})();

// v152: field map key: when a zone is picked, the name wipes in and the description rises in
(()=>{
 const key=document.getElementById('fieldMapKey'),board=document.querySelector('#tableOrientation .field-map-board');
 if(!key||!board||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 board.addEventListener('click',e=>{if(!e.target.closest('.field-map-zone'))return;
  requestAnimationFrame(()=>{key.classList.remove('nct-key-swap');void key.offsetWidth;key.classList.add('nct-key-swap')})});
 key.addEventListener('animationend',e=>{if(e.target.id==='fieldMapDescription')key.classList.remove('nct-key-swap')});
})();

// Preserved loading animation: opt in with NCT_FEATURES.loadingScreen.
// It is intentionally dormant on normal pages, available for future reuse.
(()=>{
 if(!window.NCT_FEATURES?.loadingScreen)return;
 const root=document.documentElement;
 const HUD='<b class="sl-cap sl-l" aria-hidden="true">+</b><b class="sl-cap sl-r" aria-hidden="true">+</b><em class="sl-sq sl-a"></em><em class="sl-sq sl-b"></em><em class="sl-sq sl-c"></em><em class="sl-sq sl-d"></em><span class="sl-row"><strong aria-hidden="true">LOADING</strong><span>正在載入互動教學</span><b class="sl-pct" aria-hidden="true">0</b></span><i aria-hidden="true"></i>';
 const DUR=matchMedia('(prefers-reduced-motion: reduce)').matches?300:1100;
 const gate=(secId,cls,getEl,ready,keep)=>{
  if(!root.classList.contains(cls))return;const sec=document.getElementById(secId);if(!sec){root.classList.remove(cls);return}
  let started=false;
  const run=()=>{if(started)return;started=true;const el=getEl();if(!el){root.classList.remove(cls);return}
   el.classList.add('is-determinate');const pct=el.querySelector('.sl-pct');const t0=performance.now();
   const step=now=>{const k=Math.min(1,(now-t0)/DUR),e=1-Math.pow(1-k,2.2);el.style.setProperty('--p',e.toFixed(4));if(pct)pct.textContent=Math.round(e*100);
    if(k<1)return requestAnimationFrame(step);
    let waited=0;const fin=()=>{if(!ready()&&waited<6000){waited+=100;return setTimeout(fin,100)}
     setTimeout(()=>{root.classList.remove(cls);sec.classList.add('nct-gate-done');setTimeout(()=>sec.classList.remove('nct-gate-done'),700);if(!keep)el.remove()},180)};fin()};
   requestAnimationFrame(step)};
  if(!sec.classList.contains('hide'))run();else{const mo=new MutationObserver(()=>{if(!sec.classList.contains('hide')){mo.disconnect();run()}});mo.observe(sec,{attributes:true,attributeFilter:['class']})}
 };
 const stage=document.getElementById('labStage');let lg=null;
 const learnGate=()=>{if(!stage)return null;lg=stage.querySelector(':scope>.stage-loading');if(!lg){lg=document.createElement('div');lg.className='stage-loading nct-gate';lg.setAttribute('role','status');lg.innerHTML=HUD;stage.prepend(lg)}return lg};
 if(stage&&window.MutationObserver)new MutationObserver(()=>{if(root.classList.contains('nct-gate-learn')&&lg&&!lg.isConnected)stage.prepend(lg)}).observe(stage,{childList:true});
 gate('learn','nct-gate-learn',()=>document.querySelector('#learn .nct-page-gate'),()=>!!stage.querySelector(':scope>h2'),true);
 gate('decks','nct-gate-decks',()=>document.querySelector('#decks .catalog-loading'),()=>!!document.querySelector('#betaCardCollection .beta-tile,#betaCardCollection .v3-no-results,#betaCardCollection .v3-reload'),true);
})();

// v170 (from v4): hero zoom after image decode
// The full loading animation remains below; normal pages currently opt out.
document.body.dataset.loadingScreen=window.NCT_FEATURES?.loadingScreen?'on':'off';
// Share one decoded-image entrance across all four website heroes.
(()=>{'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const states=[...document.querySelectorAll('#home,#learn,#decks,#rules')].map(section=>({
  section,img:section.querySelector(':is(.hero-art,.learn-hero-art,.rules-hero-art,.decks-hero-art) img'),
  visible:false,version:0,animation:null
 })).filter(state=>state.img);
 async function update(state){
  const visible=!state.section.classList.contains('hide')&&!state.section.hidden&&!document.body.classList.contains('battle-wide');
  if(visible===state.visible)return;
  state.visible=visible;const version=++state.version;
  state.animation?.cancel();state.animation=null;
  state.img.classList.remove('hero-motion-started');
  if(!visible||reduced.matches)return;
  try{await state.img.decode()}catch{
   if(version===state.version)state.img.classList.add('hero-motion-started');
   return;
  }
  if(version!==state.version||!state.visible||reduced.matches)return;
  state.img.classList.add('hero-motion-started');
  state.animation=state.img.animate([{scale:1.05},{scale:1}],{
   duration:1400,easing:'cubic-bezier(.2,.7,.2,1)'
  });
 }
 const observer=new MutationObserver(()=>states.forEach(update));
 states.forEach(state=>observer.observe(state.section,{attributes:true,attributeFilter:['class','hidden']}));
 observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',()=>{for(const state of states){state.version++;state.animation?.cancel();state.animation=null;state.img.classList.add('hero-motion-started')}});
 states.forEach(update);
})();
// v170 (from v4): reading rails keep clear of the header near the footer
(()=>{ // Both reading rails keep their top position as the footer approaches.
 const readingRails=[['learn','.learning-layout','.learning-sidebar','#chapterNav'],['rules','.rules-layout','.rules-index','#rulesNav']]
  .map(([id,layout,rail,list])=>{const page=document.getElementById(id);return {page,layout:page?.querySelector(layout),rail:page?.querySelector(rail),list:page?.querySelector(list)}})
  .filter(item=>item.layout&&item.rail);
 let railFrame=0;
 function sizeChapterRail(){
  railFrame=0;
  for(const {page,layout,rail,list} of readingRails){
   if(page.classList.contains('hide')||innerWidth<=800){rail.style.removeProperty('--reading-rail-space');continue;}
   const top=parseFloat(getComputedStyle(rail).top)||0;
   const available=Math.max(0,Math.floor(Math.min(innerHeight-top-20,layout.getBoundingClientRect().bottom-top)));
   rail.style.setProperty('--reading-rail-space',available+'px');
   if(list)list.classList.toggle('is-overflowing',list.scrollHeight>list.clientHeight+2);
  }
 }
 function queueChapterRail(){if(!railFrame)railFrame=requestAnimationFrame(sizeChapterRail)}
 window.addEventListener('scroll',queueChapterRail,{passive:true});
 window.addEventListener('resize',queueChapterRail);
 window.addEventListener('hashchange',queueChapterRail);
 if(window.ResizeObserver){const observer=new ResizeObserver(queueChapterRail);readingRails.forEach(({layout})=>observer.observe(layout));}
 queueChapterRail();
})();


/* temporary diagnostics for page switches on phones (open the site with ?navdebug=1): logs every scroll position change after a menu tap */
(function(){
 'use strict';
 if(!/[?&]navdebug=1/.test(location.search))return;
 const box=document.createElement('pre');box.style.cssText='position:fixed;left:6px;right:6px;bottom:6px;z-index:2147483647;margin:0;padding:8px;max-height:46vh;overflow:hidden;background:rgba(0,0,0,.88);color:#7CFC8A;font:11px/1.35 ui-monospace,Menlo,monospace;white-space:pre-wrap;pointer-events:none;border:1px solid #7CFC8A';
 document.body.appendChild(box);
 let t0=performance.now(),lines=[],last=-1;
 const now=()=>{const vv=window.visualViewport,r=e=>{const x=document.querySelector(e);return x?Math.round(x.getBoundingClientRect().top):'-'};return 'NOW y '+Math.round(scrollY)+' vv '+(vv?Math.round(vv.offsetTop)+'/'+Math.round(vv.pageTop)+'/'+Math.round(vv.height):'-')+' ih '+innerHeight+' html '+Math.round(document.documentElement.getBoundingClientRect().top)+' main '+r('main')+' eyebrow '+r('main>section:not(.hide) .site-eyebrow')+' header '+r('.site-header')};
 const log=m=>{lines.push(Math.round(performance.now()-t0)+'ms '+m);lines=lines.slice(-18);box.textContent=now()+'\n'+lines.join('\n')};
 setInterval(()=>{box.textContent=now()+'\n'+lines.join('\n')},200);
 const st=window.scrollTo.bind(window);window.scrollTo=function(...a){log('scrollTo('+a.map(x=>typeof x==='object'?JSON.stringify(x):x).join(',')+') from '+Math.round(scrollY)+' html.'+document.documentElement.className);return st(...a)};
 const sb=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(...a){log('scrollIntoView '+(this.id||this.className||this.tagName)+' '+JSON.stringify(a[0]||''));return sb.apply(this,a)};
 const fo=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(o){log('focus '+(this.id||this.className||this.tagName)+(o&&o.preventScroll?' (noscroll)':''));return fo.call(this,o)};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-page],[data-go],.nav-toggle');if(b){t0=performance.now();lines=[];log('click '+(b.dataset.page||b.dataset.go||'toggle')+' at scrollY '+Math.round(scrollY))}},true);
 addEventListener('hashchange',()=>log('hashchange '+location.hash));
 addEventListener('scroll',()=>{const y=Math.round(scrollY);if(y!==last){last=y;log('scroll '+y)}},{passive:true});
 (function poll(){const y=Math.round(scrollY);if(y!==last){last=y;log('poll '+y)}requestAnimationFrame(poll)})();
})();
