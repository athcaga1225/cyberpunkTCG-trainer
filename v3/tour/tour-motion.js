/* Page-change motion for the rules tour (GSAP, vendored in vendor/).
 * Agreed rule: page changes are quick, only demonstrations of a rule take time.
 *  - same card: the card stays, the spotlight travels
 *  - anything else: short cross-fade with a small slide
 *  - scenes (data-demo): play once from the "before" state to the end state in the HTML
 * A new page change finishes the running one at once. Without GSAP, or with
 * reduced motion, the end state is simply shown. */
window.NCT_TOUR_MOTION=(()=>{'use strict';
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const on=()=>!!window.gsap&&!calm.matches;
let tl=null,ghosts=[];
function settle(){
 if(tl){tl.progress(1);tl.kill();tl=null}
 ghosts.forEach(g=>g.remove());ghosts=[];
}
/* The ring grows by the same number of pixels on every side. */
function ring(s,to){const grow=s.closest('.is-zoom')?14:s.closest('.v-card')?28:14,w=(to?to.w:s.offsetWidth)+4,h=(to?to.h:s.offsetHeight)+4;s.style.setProperty('--rx',(w+grow)/w);s.style.setProperty('--ry',(h+grow)/h)}
const parse=html=>{const t=document.createElement('template');t.innerHTML=html;return t.content};
const one=(root,sel)=>root.children.length===1&&root.firstElementChild.matches(sel)?root.firstElementChild:null;
const BOX=['left','top','width','height'];
const DONE='transform,opacity,visibility';

/* Card camera (.is-zoom): the whole card grows until the part being explained fills the
 * stage, and never leaves a gap at the card's edge. Works on .cam, so the page change can move the card itself. */
const pad=10;
function view(stage,cam,s){
 const c=cam.parentElement,W=stage.clientWidth,H=stage.clientHeight,w=c.offsetWidth,h=c.offsetHeight;
 const [l,t,sw,sh]=BOX.map(k=>parseFloat(s.style[k])/100),z=Math.max(1,Math.min(w<300?2.2:1.7,(W-4*pad)/(sw*w),(H-4*pad)/(sh*h)));
 const place=(o,size,room,at)=>(z*size>room-2*pad?Math.min(pad,Math.max(room-pad-z*size,room/2-z*at)):(room-z*size)/2)-o;
 return {x:place(c.offsetLeft,w,W,(l+sw/2)*w),y:place(c.offsetTop,h,H,(t+sh/2)*h),scale:z};
}
const zoomed=root=>root.querySelector(':scope>.is-zoom:not([aria-hidden])>.cam');
function still(stage){
 const cam=zoomed(stage),s=cam&&cam.querySelector('.spot');stage.classList.toggle('is-clip',!!cam);if(!s)return;
 const v=view(stage,cam,s);cam.style.setProperty('--k',1/v.scale);
 if(window.gsap)gsap.set(cam,v);else cam.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.scale})`;
}
function sameCard(stage,frag){
 const a=one(stage,'.v-card'),b=one(frag,'.v-card');
 if(!a||!b||a.className!==b.className)return false;
 const ia=a.querySelector('img'),ib=b.querySelector('img');
 if(!ia||!ib||ia.getAttribute('src')!==ib.getAttribute('src'))return false;
 const sa=a.querySelector('.spot'),sb=b.querySelector('.spot');
 if(sa&&sb){sa.classList.add('no-ring');const cam=zoomed(stage),d=cam?.6:.32;tl=gsap.timeline();if(cam){const v=view(stage,cam,sb);tl.to(cam,{...v,'--k':1/v.scale,duration:d,ease:'power2.inOut'},0)}
  tl.to(sa,{...Object.fromEntries(BOX.map(k=>[k,sb.style[k]])),duration:d,ease:'power2.inOut',onComplete:()=>{ring(sa);void sa.offsetWidth;sa.classList.remove('no-ring')}},0);}
 else if(sb){a.firstElementChild.append(sb);ring(sb);tl=gsap.timeline().from(sb,{autoAlpha:0,duration:.2})}
 else if(sa)sa.remove();
 return true;
}
/* Called before the page around the stage changes (header and panel appear):
 * remembers where the old content is on screen, so it fades out in place, and
 * which portrait flies, so it is never seen twice. */
let held=null;
function hold(stage,flying){if(on())held={at:[...stage.children].map(el=>el.getBoundingClientRect()),flying}}
function leave(stage,dir,from){
 const h=from&&held,home=stage.getBoundingClientRect();held=null;
 if(h)h.flying.style.visibility='hidden';
 [...stage.children].forEach((el,k)=>{
  const a=h&&h.at[k],box=a?{left:a.left-home.left,top:a.top-home.top,width:a.width,height:a.height}:{left:el.offsetLeft,top:el.offsetTop,width:el.offsetWidth,height:el.offsetHeight};
  ghosts.push(el);
  Object.assign(el.style,{position:'absolute',placeSelf:'start',margin:'0',maxWidth:'none',pointerEvents:'none',...Object.fromEntries(BOX.map(k=>[k,box[k]+'px']))});
  el.setAttribute('aria-hidden','true');el.querySelectorAll('button,a').forEach(b=>{b.tabIndex=-1});
 });
 const old=ghosts.slice();
 if(old.length)tl.to(old,{x:from?0:-12*dir,autoAlpha:0,duration:from?.28:.14,ease:from?'power1.out':'power1.in',onComplete:()=>{old.forEach(g=>g.remove());ghosts=ghosts.filter(g=>!old.includes(g))}},0);
}

/* Demonstrations: g(k) = pieces by name, t = start time, u = px per scene unit. */
const E='power2.inOut';
const DEMO={
 ready(g,t){tl.from(g('c'),{rotation:90,duration:.4,ease:E,clearProps:DONE},t+.25)},
 draw(g,t,u){
  tl.from(g('card'),{x:-158*u,duration:.5,ease:E,clearProps:DONE},t+.15)
    .from(g('card').map(c=>c.querySelector('.flip')),{rotationY:180,duration:.5,ease:E,clearProps:DONE},t+.15);
 },
 roll(g,t,u){
  const d=g('die');
  tl.from(g('gone'),{autoAlpha:1,duration:.01,clearProps:DONE},t+.19)
    .from(d,{x:-135*u,y:-106*u,scale:.6,duration:.5,ease:E,clearProps:DONE},t+.2)
    .from(d.map(e=>e.querySelector('svg')),{rotation:-360,duration:.5,ease:E,clearProps:DONE},t+.2)
    .from(d.map(e=>e.querySelector('b')),{opacity:0,duration:.12,clearProps:DONE},t+.66);
 },
 sell(g,t,u){
  tl.from(g('sold'),{x:-170*u,duration:.55,ease:E,clearProps:DONE},t+0.75)
    .from(g('sold').map(c=>c.querySelector('.flip')),{rotationY:180,duration:.55,ease:E,clearProps:DONE},t+0.75)
    .from(g('slot'),{opacity:0,duration:.25,clearProps:DONE},t+0.95)
    .fromTo(g('mark'),{autoAlpha:1},{autoAlpha:0,duration:.1,clearProps:DONE},t+0.7)
    .from(g('money'),{autoAlpha:0,duration:.18,clearProps:DONE},t+1.25);
 },
 /* The four triggers, one after another. */
 when(g,t,u){
  tl.from(g('play'),{y:30*u,autoAlpha:0,duration:.3,ease:'power2.out',clearProps:DONE},t)
    .from(g('call').map(c=>c.querySelector('.flip')),{rotationY:180,duration:.38,ease:E,clearProps:DONE},t+.25)
    .from(g('atk'),{rotation:0,duration:.3,ease:E,clearProps:DONE},t+.6)
    .from(g('def'),{opacity:1,duration:.3,clearProps:DONE},t+.9)
    .from(g('lose'),{autoAlpha:0,duration:.18,clearProps:DONE},t+1);
 },
 /* Declaring an attack spends the attacker. */
 fight(g,t,u){
  const b=g('b');
  tl.from(g('a'),{rotation:0,duration:.35,ease:E,clearProps:DONE},t+.2)
    .from(g('hit'),{autoAlpha:0,x:-12*u,duration:.22,ease:'power2.out',clearProps:DONE},t+.55)
    .from(b,{filter:'brightness(1)',duration:.25,clearProps:'filter'},t+.85)
    .from(g('lose'),{autoAlpha:0,duration:.2,clearProps:DONE},t+.9);
 },
 /* Two ways to pay: one Legend turns, then the other, then what each is worth. */
 pay(g,t){
  tl.from(g('p1'),{rotation:0,duration:.55,ease:E,clearProps:DONE},t+.3)
    .from(g('p2'),{rotation:0,duration:.55,ease:E,clearProps:DONE},t+1.05)
    .from(g('m'),{autoAlpha:0,duration:.4,ease:'power1.out',clearProps:DONE},t+1.75);
 },
 block(g,t){
  tl.from(g('to-gig'),{opacity:1,color:'#ff5a52',duration:.2,clearProps:'opacity,color'},t+.75)
    .from(g('tip'),{autoAlpha:1,duration:.2,clearProps:DONE},t+.75)
    .from(g('blocker'),{rotation:0,duration:.35,ease:E,clearProps:DONE},t+.45)
    .from(g('to-block'),{autoAlpha:0,duration:.2,clearProps:DONE},t+.8)
    .from(g('clash'),{autoAlpha:0,duration:.2,clearProps:DONE},t+.9);
 }
};
function enter(items,dir,flying,keptPhase){
 const t=.08;
 if(flying)tl.from(items.flatMap(el=>[...el.children]).filter(el=>!el.classList.contains('tour-face')),{autoAlpha:0,duration:.28,clearProps:DONE},.42);
 else{
  const move=keptPhase?items.flatMap(el=>[...el.children].filter(c=>!c.matches('.phase'))):items;
  tl.from(move,{x:20*dir,autoAlpha:0,duration:.28,ease:'power2.out',clearProps:DONE},t);
 }
 const q=sel=>items.flatMap(el=>[...el.querySelectorAll(sel)]);
 /* The frame comes first, then what is in it, one piece after another (the seven
  * dice count themselves), then the conclusion. */
 const parts=q('.field-body>:not(.scene):not(.row):not(.cols):not(.steal):not(.tags):not(.kw),.field .row>*,.cols>*,.steal>div,.tags>div,.kw li,.end>*');
 const step=Math.min(.06,.36/(parts.length||1)),c=t+.12;
 const flat=parts.filter(e=>e.matches('.is-spent')),up=parts.filter(e=>!flat.includes(e));
 if(up.length)tl.from(up,{y:10,autoAlpha:0,duration:.25,stagger:step,ease:'power2.out',clearProps:DONE},c+flat.length*step);
 /* Spent Legends arrive upright and then turn sideways. */
 if(flat.length)tl.from(flat,{autoAlpha:0,duration:.25,stagger:step,clearProps:'opacity,visibility'},c).from(flat,{rotation:0,duration:.45,stagger:.12,ease:E,clearProps:'transform'},c+.35);
 const lg=q('.die.is-lg svg');if(lg.length)tl.from(lg,{rotation:-360,duration:.5,ease:'power2.out',clearProps:DONE},c);
 const foot=q('.field-foot');if(foot.length)tl.from(foot,{autoAlpha:0,duration:.25,clearProps:DONE},c+(parts.length?parts.length*step+.1:.05));
 const spots=q('.v-card .spot');const cam=items[0]&&items[0].matches('.is-zoom')&&items[0].firstElementChild;
 if(spots.length)tl.from(spots,{scale:1.5,autoAlpha:0,duration:.25,ease:'power2.out',clearProps:DONE},t+(cam?.5:.2));
 /* The whole card first, then the mark, then closer. */
 if(cam&&spots[0]){const v=view(items[0].parentElement,cam,spots[0]);tl.to(cam,{...v,'--k':1/v.scale,duration:.7,ease:E},t+.85)}
 /* RAM magnifiers: the cards are seen whole first, then each mark grows out of its card (1/2.9 = its size on the card). */
 const lens=q('.lens');if(lens.length)tl.from(lens,{scale:1/2.9,duration:.5,stagger:.15,ease:E,clearProps:'transform'},c+.95).from(lens,{autoAlpha:0,duration:.15,stagger:.15,clearProps:'opacity,visibility'},c+.95);
 const sc=q('.scene')[0],play=sc&&DEMO[sc.dataset.demo];
 if(play)play(k=>[...sc.querySelectorAll(`[data-k="${k}"]`)],t+.25,sc.offsetWidth/326);
}
function fly(from,to){
 const b=to.getBoundingClientRect();if(!b.width)return;
 tl.from(to,{x:from.left+from.width/2-(b.left+b.width/2),y:from.top+from.height/2-(b.top+b.height/2),scale:from.width/b.width,duration:.6,ease:'power3.inOut',clearProps:'transform'},0);
 tl.from([document.querySelector('.tour-panel'),document.getElementById('tourProgress'),document.getElementById('tourSwap')].filter(Boolean),{autoAlpha:0,duration:.3,clearProps:DONE},.28);
}
/* html: new stage content; apply: sets classes that depend on it; dir: 1 forward, -1 back;
 * o.from: rect of the portrait to fly from; o.to: () => element it lands on. */
/* On short screens a tall picture is scaled as a whole, so it never touches the talk panel. */
function fit(stage){
 const el=stage.lastElementChild;if(!el||stage.classList.contains('is-card')||el.matches('.pick-wrap'))return;
 el.style.zoom='';el.style.width='';
 const cs=getComputedStyle(stage),room=stage.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),need=el.offsetHeight;
 if(need>room+.5){const z=Math.max(.6,room/need);el.style.zoom=z;el.style.width=z*100+'%'}
}
addEventListener('resize',()=>{const stage=document.getElementById('tourStage');if(stage&&!ghosts.length){if(zoomed(stage))settle();fit(stage);if(zoomed(stage))still(stage)}});
function swap(stage,html,apply,dir,o={}){
 settle();
 if(!on()||!stage.children.length){stage.innerHTML=html;apply();fit(stage);still(stage);stage.querySelectorAll('.spot').forEach(s=>ring(s));return}
 stage.classList.add('has-motion');
 const frag=parse(html);
 if(sameCard(stage,frag)){apply();return}
 tl=gsap.timeline();
 const phase=one(stage,'.turn')&&one(frag,'.turn');
 leave(stage,dir,o.from);
 if(phase)ghosts.forEach(g=>{g.querySelector('.phase').style.visibility='hidden'});
 const items=[...frag.children];
 stage.append(frag);apply();fit(stage);stage.querySelectorAll('.spot').forEach(s=>ring(s));
 const target=o.from&&o.to?o.to():null;
 enter(items,dir,!!target,!!phase);
 if(zoomed(stage))stage.classList.add('is-clip');else tl.call(()=>{if(!zoomed(stage))stage.classList.remove('is-clip')},null,.3);
 if(target)fly(o.from,target);
}
/* Words change together with the picture. */
function words(el){if(on()){gsap.killTweensOf(el);gsap.fromTo(el,{opacity:0},{opacity:1,duration:.28,delay:.06,ease:'power2.out',clearProps:'opacity'})}}
return {swap,words,on,hold};
})();
