/* Page-change motion for the rules tour (GSAP, vendored in vendor/).
 * Without GSAP, or with reduced motion, content is simply swapped.
 *  - different picture: the old one leaves, the new one enters from the reading direction
 *  - same card: the card stays and only the spotlight travels
 *  - turn flow: the list stays and only the highlight moves
 *  - hello -> first step, chooser -> hello: the portrait flies to its new place */
window.NCT_TOUR_MOTION=(()=>{'use strict';
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const on=()=>!!window.gsap&&!calm.matches;
let tl=null,ghosts=[];
function settle(){
 if(tl){tl.progress(1);tl.kill();tl=null}
 ghosts.forEach(g=>g.remove());ghosts=[];
}
const parse=html=>{const t=document.createElement('template');t.innerHTML=html;return t.content};
const one=(root,sel)=>root.children.length===1&&root.firstElementChild.matches(sel)?root.firstElementChild:null;
const BOX=['left','top','width','height'];

function sameCard(stage,frag){
 const a=one(stage,'.v-card'),b=one(frag,'.v-card');
 if(!a||!b||a.className!==b.className)return false;
 const ia=a.querySelector('img'),ib=b.querySelector('img');
 if(!ia||!ib||ia.getAttribute('src')!==ib.getAttribute('src'))return false;
 const sa=a.querySelector('.spot'),sb=b.querySelector('.spot');
 if(sa&&sb)tl=gsap.timeline().to(sa,{...Object.fromEntries(BOX.map(k=>[k,sb.style[k]])),duration:.45,ease:'power3.inOut'});
 else if(sb){a.append(sb);tl=gsap.timeline().from(sb,{autoAlpha:0,duration:.3})}
 else if(sa){tl=gsap.timeline().to(sa,{autoAlpha:0,duration:.2,onComplete:()=>sa.remove()})}
 return true;
}
function sameFlow(stage,frag){
 const a=one(stage,'.flow'),b=one(frag,'.flow');
 if(!a||!b)return false;
 [...a.children].forEach((li,k)=>{li.className=b.children[k].className});
 const hot=a.querySelector('.is-on');
 tl=gsap.timeline();if(hot)tl.from(hot.children,{x:-10,opacity:.2,duration:.35,stagger:.05,ease:'power2.out',clearProps:'transform,opacity'});
 return true;
}
function leave(stage,dir){
 [...stage.children].forEach(el=>{
  const box={left:el.offsetLeft,top:el.offsetTop,width:el.offsetWidth,height:el.offsetHeight};
  ghosts.push(el);
  Object.assign(el.style,{position:'absolute',placeSelf:'start',margin:'0',maxWidth:'none',pointerEvents:'none',...Object.fromEntries(BOX.map(k=>[k,box[k]+'px']))});
  el.setAttribute('aria-hidden','true');el.querySelectorAll('button,a').forEach(b=>{b.tabIndex=-1});
 });
 const old=ghosts.slice();
 if(old.length)tl.to(old,{x:-28*dir,autoAlpha:0,duration:.18,ease:'power2.in',onComplete:()=>{old.forEach(g=>g.remove());ghosts=ghosts.filter(g=>!old.includes(g))}},0);
}
function enter(items,dir,flying){
 const at=.12;
 if(!flying)tl.from(items,{x:36*dir,autoAlpha:0,duration:.4,ease:'power3.out',clearProps:'transform,opacity,visibility'},at);
 else tl.from(items.flatMap(el=>[...el.children]).filter(el=>!el.classList.contains('tour-face')),{autoAlpha:0,duration:.4,clearProps:'opacity,visibility'},.25);
 const q=sel=>items.flatMap(el=>[...el.querySelectorAll(sel)]);
 const add=(els,vars,pos)=>{if(els.length)tl.from(els,{duration:.38,ease:'power2.out',clearProps:'transform,opacity',...vars},pos)};
 add(q('.die svg'),{rotation:-120*dir,scale:.6,stagger:.035},at+.04);
 add(q('.mini:not(.is-spent) .mini-card,.cb:not(.is-spent):not(.is-empty)'),{y:14,opacity:0,stagger:.06},at+.04);
 /* Spent cards turn sideways in front of the reader: that is the rule being taught. */
 add(q('.cb.is-spent,.mini.is-spent .mini-card'),{rotation:0,duration:.5,stagger:.1,ease:'power2.inOut'},at+.3);
 add(q('.kw li,.flow li,.steal>div,.pick-btn,.end a'),{y:10,opacity:0,stagger:.05},at+.04);
 add(q('.field-foot'),{opacity:0},at+.3);
 const spots=q('.spot');if(spots.length)tl.from(spots,{autoAlpha:0,duration:.25,clearProps:'opacity,visibility'},at+.4);
}
function fly(from,to){
 if(!from||!to)return;
 const b=to.getBoundingClientRect();if(!b.width)return;
 tl.from(to,{x:from.left+from.width/2-(b.left+b.width/2),y:from.top+from.height/2-(b.top+b.height/2),scale:from.width/b.width,duration:.55,ease:'power3.inOut',clearProps:'transform'},0);
}
/* html: new stage content; apply: sets classes that depend on it; dir: 1 forward, -1 back;
 * o.from: rect of the portrait to fly from; o.to: () => element it lands on. */
function swap(stage,html,apply,dir,o={}){
 settle();
 if(!on()||!stage.children.length){stage.innerHTML=html;apply();return}
 stage.classList.add('has-motion');
 const frag=parse(html);
 if(sameCard(stage,frag)||sameFlow(stage,frag)){apply();return}
 tl=gsap.timeline();
 leave(stage,dir);
 const items=[...frag.children];
 stage.append(frag);apply();
 const target=o.from&&o.to?o.to():null;
 enter(items,dir,!!target&&stage.contains(target));
 if(target)fly(o.from,target);
}
/* The words follow the picture. */
function words(el,dir){if(on()){gsap.killTweensOf(el);gsap.fromTo(el,{x:14*dir,opacity:0},{x:0,opacity:1,duration:.32,delay:.06,ease:'power2.out',clearProps:'transform,opacity'})}}
return {swap,words,on};
})();
