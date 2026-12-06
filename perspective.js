document.querySelectorAll('[data-perspective-gallery]').forEach(g=>{
 const stage=g.querySelector('.perspective-stage');
 const buttons=Array.from(g.querySelectorAll('[data-select]'));
 const works=Array.from(stage.querySelectorAll('[data-work]'));
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const ease='cubic-bezier(.22,.72,.25,1)';
 let ghost, entering;
 function switchTo(b){
  const prior=works.find(el=>!el.hidden);
  const next=works.find(el=>el.dataset.work===b.dataset.select);
  if(!next||prior===next)return;
  if(ghost)ghost.remove();
  if(entering)entering.cancel();
  buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  const moving=!reduce.matches&&prior&&typeof next.animate==='function';
  if(moving){
   const copy=prior.cloneNode(true);
   copy.removeAttribute('data-work');copy.classList.add('perspective-ghost');
   copy.setAttribute('aria-hidden','true');copy.removeAttribute('href');copy.tabIndex=-1;copy.inert=true;
   stage.append(copy);ghost=copy;
   const blend=copy.animate([{opacity:1},{opacity:0}],{duration:260,easing:ease});
   blend.finished.then(()=>copy.remove(),()=>copy.remove());
  }
  works.forEach(x=>{x.hidden=x!==next;});
  if(moving)entering=next.querySelector('.perspective-caption').animate(
   [{transform:'translateY(3px)'},{transform:'translateY(0)'}],{duration:300,easing:ease}
  );
 }
 buttons.forEach((b,i)=>{
  b.addEventListener('click',()=>switchTo(b));
  b.addEventListener('keydown',e=>{const dir=({ArrowLeft:-1,ArrowRight:1})[e.key];if(!dir)return;e.preventDefault();const next=buttons[(i+dir+buttons.length)%buttons.length];next.focus();switchTo(next);});
 });
 if('IntersectionObserver' in window&&!reduce.matches&&typeof g.animate==='function'){
  const io=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return;
   io.disconnect();
   if(!reduce.matches)g.animate([{opacity:.78,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:470,easing:ease});
  },{threshold:.12});
  io.observe(g);
 }
});
