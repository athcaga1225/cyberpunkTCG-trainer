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
 document.querySelector('[data-learn-reference]')?.addEventListener('click',()=>{
  const reference=document.getElementById('referenceSetup');if(!reference)return;
  reference.open=true;reference.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
 });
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
  rail.style.setProperty('--learning-rail-space',available+'px');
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
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)done();else closing=setTimeout(done,220);
 }
 toggle.addEventListener('click',()=>set(!header.classList.contains('nav-open')));
 header.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>set(false,false)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
 document.addEventListener('click',e=>{if(!header.contains(e.target))set(false)});
})();

(function(){
 'use strict';
 const nav=document.getElementById('chapterNav');if(!nav)return;
 function center(){const cur=nav.querySelector('[aria-current="step"]');if(!cur||nav.scrollWidth<=nav.clientWidth+4)return;
  const left=cur.offsetLeft-(nav.clientWidth-cur.offsetWidth)/2;nav.scrollTo({left:Math.max(0,left),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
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
