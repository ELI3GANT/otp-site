'use strict';
const ids=JSON.parse(document.querySelector('#identities').textContent);
const $=s=>document.querySelector(s), hero=$('.hero'), live=$('#live');
const rm=matchMedia('(prefers-reduced-motion: reduce)'), conn=navigator.connection;
const low=()=>rm.matches||conn?.saveData||['slow-2g','2g'].includes(conn?.effectiveType);
const picker=$('#dialog'), grid=$('#grid');let active=0, front=$('#sceneA'), back=$('#sceneB'), serial=0, muted=true, userPaused=false, onscreen=true, start=performance.now(), dur=8500, lastPrep='', raf=0;
const idx=s=>ids.findIndex(x=>x.id===s);
const quiet=()=>userPaused||low()||document.hidden||!onscreen||picker.open;
function readLast(){try{return sessionStorage.getItem('otp.identity')}catch(_){return null}}
function writeLast(v){try{sessionStorage.setItem('otp.identity',v)}catch(_){}}
function pick(){
 const q=new URLSearchParams(location.search).get('identity');if(idx(q)>=0)return idx(q);
 if(low())return 0;
 const old=readLast();let choices=ids.filter(x=>x.id!==old);return idx(choices[Math.floor(Math.random()*choices.length)].id);
}
function video(){return front.querySelector('video')}
function activity(){
 hero.classList.toggle('paused',quiet());hero.classList.toggle('offscreen',!onscreen||document.hidden);
 const paused=userPaused||low();$('#pause').setAttribute('aria-pressed',paused);$('#pause').setAttribute('aria-label',paused?'Play rotation':'Pause rotation');$('#pause').textContent=paused?'>':'II';
 const v=video();if(v){v.muted=muted;if(quiet())v.pause();else v.play().catch(()=>{})}
 start=performance.now();
}
function updateControls(){
 $('#sound').setAttribute('aria-pressed',!muted);$('#sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');
 $('#sound').title=muted?'Enable sound on portfolio clips':'Mute clip';
}
function nextAsset(){
 if(low()||quiet()||lastPrep===ids[(active+1)%ids.length].id)return;
 const n=ids[(active+1)%ids.length];lastPrep=n.id;(new Image()).src='assets/'+n.id+'.webp';
}
function change(i,announce=false,instant=false){
 active=(i+ids.length)%ids.length;let q=ids[active], token=++serial;writeLast(q.id);
 hero.dataset.identity=q.id;hero.style.setProperty('--tone',q.color);
 $('#index').textContent=String(active+1).padStart(2,'0')+' / '+ids.length;
 $('#name').textContent=q.name;$('#description').textContent=(q.film ? (q.film==='floivation'?'Client work · ':'Fictional campaign · ') : '')+q.line;
 if(announce)live.textContent=q.name+'. '+q.line;
 document.querySelectorAll('#grid button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.id===q.id)));
 // Only the departing and arriving scene can exist, and the departing video is unloaded immediately.
 const old=video();if(old){old.pause();old.removeAttribute('src');old.load();old.remove()}
 back.replaceChildren();
 const art=new Image();art.className='stage-art';art.alt='';art.decoding='async';art.fetchPriority=instant?'high':'auto';art.src='assets/'+q.id+'.webp';back.append(art);
 if(!low()&&q.film){
  const v=document.createElement('video');v.className='film-stage '+(q.film==='floivation'?'':'portrait');v.src='assets/'+q.film+'.mp4';v.preload='metadata';v.playsInline=true;v.muted=muted;v.autoplay=!quiet();back.append(v);
  dur=6700;
  v.addEventListener('ended',()=>{if(token===serial&&!quiet())change(active+1)}, {once:true});
 } else {
  const fx=document.createElement('i');fx.className='effect '+q.motion;back.append(fx);dur=8500;
 }
 const departing=front;back.classList.add('stable');front.classList.remove('stable');[front,back]=[back,front];
 setTimeout(()=>{if(token===serial)departing.replaceChildren()},instant?0:875);
 activity();setTimeout(()=>{if(token===serial)nextAsset()},2300);
}
function frame(t){
 if(!quiet()){
  let q=Math.min(1,(t-start)/dur);$('.progress span').style.width=(q*100)+'%';
  if(q===1)change(active+1);
 }
 raf=requestAnimationFrame(frame);
}
function createGrid(){
 if(grid.childElementCount)return;
 ids.forEach((o,i)=>{
  const b=document.createElement('button');b.dataset.id=o.id;b.setAttribute('aria-current',String(i===active));
  const im=new Image();im.src='assets/'+o.id+'-thumb.webp';im.alt='';im.loading='lazy';im.width=384;im.height=216;
  const text=document.createElement('small');text.textContent=String(i+1).padStart(2,'0')+' / '+o.name;
  b.append(im,text);b.onclick=()=>{picker.close();change(i,true);hero.scrollIntoView({behavior:rm.matches?'instant':'smooth'})};grid.append(b);
 });
}
$('#prev').onclick=()=>change(active-1,true);$('#next').onclick=()=>change(active+1,true);
$('#pause').onclick=()=>{if(low()){live.textContent='Automatic motion is off for your current device preferences. Use previous or next to browse.';return}userPaused=!userPaused;activity()};
$('#sound').onclick=()=>{muted=!muted;updateControls();const v=video();if(v){v.muted=muted;if(!quiet())v.play().catch(()=>{})}live.textContent=muted?'Sound off':'Sound enabled for portfolio clips'};
$('#gallery').onclick=()=>{createGrid();picker.showModal();activity();$('#close').focus()};$('#close').onclick=()=>picker.close();picker.addEventListener('close',activity);
document.querySelectorAll('[data-feature]').forEach(b=>b.onclick=()=>{change(idx(b.dataset.feature),true);hero.scrollIntoView({behavior:rm.matches?'instant':'smooth'})});
hero.addEventListener('pointermove',e=>{if(quiet())return;let a=hero.getBoundingClientRect();hero.style.setProperty('--mx',((e.clientX-a.left)/a.width-.5)*12+'px');hero.style.setProperty('--my',((e.clientY-a.top)/a.height-.5)*10+'px')});
hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--mx','0px');hero.style.setProperty('--my','0px')});
document.addEventListener('visibilitychange',activity);rm.addEventListener('change',()=>change(active));
new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;activity()},{threshold:.21}).observe(hero);
change(pick(),false,true);updateControls();raf=requestAnimationFrame(frame);
