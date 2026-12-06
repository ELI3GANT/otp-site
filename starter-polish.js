(()=>{
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const tabs=Array.from(document.querySelectorAll('[data-pick]')),examples=Array.from(document.querySelectorAll('[data-example]'));
const stage=document.querySelector('.proof-stage');let outgoing;
function pick(button){
 const current=examples.find(x=>!x.hidden),next=examples.find(x=>x.dataset.example===button.dataset.pick);
 if(!next||current===next)return;
 if(outgoing)outgoing.remove();
 if(current&&!reduced.matches&&current.animate){
  const ghost=current.cloneNode(true);ghost.removeAttribute('data-example');ghost.removeAttribute('href');ghost.inert=true;ghost.tabIndex=-1;ghost.setAttribute('aria-hidden','true');ghost.classList.add('proof-ghost');outgoing=ghost;stage.append(ghost);
  ghost.animate([{opacity:1},{opacity:0}],{duration:230,easing:'cubic-bezier(.22,.72,.25,1)'}).finished.then(()=>ghost.remove(),()=>ghost.remove());
 }
 examples.forEach(x=>x.hidden=x!==next);tabs.forEach(x=>x.setAttribute('aria-pressed',String(x===button)));
}
tabs.forEach((b,i)=>{b.addEventListener('click',()=>pick(b));b.addEventListener('keydown',e=>{const step=({ArrowLeft:-1,ArrowRight:1})[e.key];if(!step)return;e.preventDefault();const k=tabs[(i+step+tabs.length)%tabs.length];k.focus();pick(k);});});
const cards=Array.from(document.querySelectorAll('.af-gallery .af-card'));
if('ResizeObserver'in window&&'IntersectionObserver'in window){
 const ns='http://www.w3.org/2000/svg';
 const size=new ResizeObserver(entries=>{
  for(const {target} of entries){
   const w=target.clientWidth,h=target.clientHeight;
   if(!w||!h)continue;
   const svg=target.querySelector('.demo-orbit');
   svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
   for(const rect of svg.querySelectorAll('rect')){
    for(const [key,value] of Object.entries({x:1,y:1,width:w-2,height:h-2,rx:13}))rect.setAttribute(key,value);
   }
  }
 });
 const io=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries){
   if(isIntersecting){io.unobserve(target);if(!reduced.matches)requestAnimationFrame(()=>trace(target));}
  }
 },{threshold:.24});
 function trace(card){if(reduced.matches||card.classList.contains('is-orbiting'))return;card.classList.add('is-orbiting');}
 for(const card of cards){
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('aria-hidden','true');svg.classList.add('demo-orbit');
  for(const cls of ['orbit-halo','orbit-core']){
   const line=document.createElementNS(ns,'rect');line.classList.add(cls);line.setAttribute('pathLength','100');svg.append(line);
  }
  svg.addEventListener('animationend',e=>{if(e.target.classList.contains('orbit-core'))card.classList.remove('is-orbiting');});
  card.append(svg);size.observe(card);io.observe(card);
  card.addEventListener('pointerenter',()=>trace(card));card.addEventListener('focus',()=>trace(card));
 }
 reduced.addEventListener?.('change',e=>{if(e.matches)cards.forEach(c=>c.classList.remove('is-orbiting'));});
}

})();
