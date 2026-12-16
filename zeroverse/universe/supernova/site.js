(() => {
'use strict';
const q=(s,p=document)=>p.querySelector(s), qa=(s,p=document)=>Array.from(p.querySelectorAll(s));
const paths=window.OTP_WORLDS.map(x=>[x.title,x.tag,x.link,x.art,x.id,x.group]),featured=new Set(window.OTP_FEATURE.map(x=>x.id)), films=[
 ['FLOIVATION','floivation','work-floivation.webp','Client project'],
 ['FILAMENT','filament','filament.webp','OTP studio experiment'],
 ['SPECTRAL','spectral','spectral.webp','OTP studio experiment'],
 ['NOCTILUCA','noctiluca','noctiluca.webp','Fictional campaign · Film excerpt']
];
const chap=qa('[data-sector]'), stage=q('.stage'), rig=q('.rig'), plates=qa('.plate',rig);
const rail=qa('.rail a'), atlas=window.OTP_IDENTITIES, film=q('#film'), hero=q('#identity-img');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), connection=navigator.connection;
const staticParam=new URLSearchParams(location.search).get('view')==='static';
const isStatic=()=>staticParam||reduced.matches||connection?.saveData===true||!CSS.supports('transform-style','preserve-3d');
const states=[[0,0,0,0,0],[-340,75,1040,-2,3],[110,-181,2180,1,-2],[-210,60,3290,-2,1],[160,-32,4330,1,-1]];
const tones=['#edb779','#a8754b','#7893b1','#b499db','#eec18a'];
let camera=[...states[0]], scrollStops=[], frame=0, pointer=[0,0], segment=0, active=-1, frozen=false, filmSet=0, filmManual=false, mark=0, imageLoading=0, viewport={w:innerWidth,h:innerHeight};
const blend=(a,b,t)=>a+(b-a)*t;
const cat=(a,b,c,d,t)=> b+(c-a)*.5*t+(2*a-5*b+4*c-d)*.5*t*t+(3*b-a-3*c+d)*.5*t*t*t;
function measures(){viewport={w:innerWidth,h:innerHeight}; scrollStops=chap.map(s=>s.offsetTop);layout();request()}
function place(el,x,y,z,rot=0){el.style.transform=`translate3d(${x}px,${y}px,${z}px) translate(-50%,-50%) rotateY(${rot}deg)`;}
function layout(){
 const phone=viewport.w<=760, side=phone?32:Math.min(viewport.w*.17,340);
 plates.forEach((el,i)=>{const [x,y,z]=states[i];place(el,x+(i===3?-45:i===2?side*.40:phone&&i===0?-53:side),y+(phone?(i===0?-205:i===4?-160:-145):0),z-250,[0,-10,10,0,-5][i]);});
 qa('figure',q('#exhibit')).forEach((el,i)=>{const off=i-2;place(el,off*(phone?129:Math.min(245,viewport.w*.23)),i%2?-175:-114,-135-Math.abs(off)*92,off*-13)});
}
function goal(progress){
 const i=Math.min(3,Math.floor(progress)),t=Math.max(0,progress-i);return states[i].map((_,j)=>cat(states[Math.max(0,i-1)][j], states[i][j], states[i+1][j], states[Math.min(4,i+2)][j],t));
}
function draw(init=false){
 const y=window.scrollY;
 let i=scrollStops.findIndex((p,j)=>j<4&&y<scrollStops[j+1]); if(i<0)i=3;
 const t= Math.min(1,Math.max(0,(y-scrollStops[i])/Math.max(1,scrollStops[i+1]-scrollStops[i])));
 segment=i+t;
 const newActive=Math.min(4,Math.round(segment)); if(active!==newActive){active=newActive;rail.forEach((a,j)=>j===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));stage.style.setProperty('--fx',active===0?atlas[mark].color:tones[active]);document.body.dataset.sector=chap[active].id}
 if(isStatic())return false;
 const target=goal(segment), k=init||frozen?1:.23;
 let unsettled=false; camera=camera.map((v,j)=>{unsettled||=Math.abs(v-target[j])>.012;return blend(v,target[j],k)});
 const [x,yc,z,pitch,yaw]=camera;
 const p=frozen?[0,0]:pointer;
 rig.style.transform=`rotateX(${pitch+p[1]*.46}deg) rotateY(${yaw+p[0]*.66}deg) translate3d(${-x}px,${-yc}px,${-z}px)`;
 plates.forEach((el,j)=>{const delta=states[j][2]-z;const op=delta>0?Math.max(0,1-Math.max(0,delta-140)/610):Math.max(0,1-Math.max(0,-delta-40)/1120);el.style.opacity=String(op);el.style.visibility=op<.008?'hidden':'visible';});
 document.documentElement.dataset.camera=camera.slice(0,3).map(v=>Math.round(v)).join(',');
 if(segment>1.64&&segment<2.46&&!frozen&&!document.hidden&&!q('dialog[open]')&&!filmManual) play();
 if((segment<1.53||segment>2.55)&&!film.paused) stop();
 return unsettled;
}
function request(){if(!frame)frame=requestAnimationFrame(function tick(){frame=0;if(document.hidden)return;if(draw())request()})}
addEventListener('scroll',request,{passive:true});addEventListener('resize',measures,{passive:true});addEventListener('pointermove',e=>{if(frozen||active!==0||e.pointerType==='touch'||isStatic())return;pointer=[e.clientX/viewport.w-.5,e.clientY/viewport.h-.5];request()},{passive:true});
function resetMode(){document.body.classList.toggle('static',isStatic());stop();request()}
reduced.addEventListener?.('change',resetMode);
function identity(n){
 const current=atlas[n];if(!current)return;mark=n;imageLoading++;const seq=imageLoading;
 const next=new Image();next.onload=()=>{if(seq!==imageLoading)return;hero.src=next.src;hero.dataset.identitySelected="true";document.body.classList.add("identity-selected");hero.style.opacity=1};next.onerror=()=>{if(seq===imageLoading)hero.style.opacity=1};
 hero.style.opacity=.36; next.src='../assets/'+current.id+'.webp';
 q('#identity-name').textContent=current.name;stage.style.setProperty('--fx',current.color);document.body.style.setProperty('--static-art',`url(../assets/${current.id}.webp)`);
 qa('#identity-grid button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)));
}
const idDialog=q('#identities'),world=q('#world');let previous=null,anchorY=0;
function show(dialog,origin){delete dialog.dataset.exitDestination;previous=origin;anchorY=window.scrollY;stop();dialog.showModal();document.body.classList.add('modal-open');}
for(const dialog of [idDialog,world]){
 q('.close',dialog).onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');if(dialog===world)q('#frame-host').replaceChildren();if(!dialog.dataset.exitDestination){window.scrollTo({top:anchorY,behavior:'instant'});previous?.focus({preventScroll:true});}request()});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
}
q('#choose-id').onclick=e=>{
 if(!q('#identity-grid').children.length)atlas.forEach((item,j)=>{
  const b=document.createElement('button'),img=new Image();b.type='button';img.loading='lazy';img.alt='';img.src='../assets/'+item.id+'-thumb.webp';b.append(img,item.name);b.setAttribute('aria-pressed',String(j===mark));b.onclick=()=>{identity(j);idDialog.close()};q('#identity-grid').append(b);
 });show(idDialog,e.currentTarget)
};
q('#freeze').onclick=e=>{frozen=!frozen;document.body.classList.toggle('paused',frozen);e.currentTarget.textContent=frozen?'Resume effects':'Pause effects';e.currentTarget.setAttribute('aria-pressed',String(frozen));if(frozen)stop();request()};
paths.forEach(([title,tag,link,art,id,group])=>{
 const b=document.createElement('button'),img=new Image(),text=document.createElement('div'),name=document.createElement('strong'),label=document.createElement('small');
 b.type='button';b.dataset.world=id;b.dataset.group=group;img.src='world/'+art;img.loading='lazy';img.alt='';name.textContent=title;label.textContent=tag;text.append(name,label);b.append(img,text);q('#world-buttons').append(b);
 if(featured.has(id)){const mount=document.createElement('figure'),tile=new Image();tile.alt='';tile.loading='lazy';tile.dataset.src='world/'+art;mount.append(tile);q('#exhibit').append(mount);}
 b.addEventListener('click',()=>{const f=document.createElement('iframe');f.title=title+' interactive website';f.src='world/'+link;f.setAttribute('sandbox','allow-scripts allow-same-origin'+(id==='apex'&&link==='builder/apex/index.html'?' allow-downloads':''));world.dataset.activeWorld=id;q('#world-title').textContent=title;q('#full-site').href=f.src;q('#frame-host').replaceChildren(f);show(world,window.OTP_WORLD_TRIGGER||b);window.OTP_WORLD_TRIGGER=null;world.dispatchEvent(new CustomEvent('otp:concept-open',{detail:{id,group}}))});
});
const phoneShelf=q('#phone-featured');
if(phoneShelf){
 for(const pick of window.OTP_FEATURE){
  const source=qa('#world-buttons [data-world]').find(btn=>btn.dataset.world===pick.id);
  if(!source)continue;
  const tile=source.cloneNode(true);
  tile.removeAttribute('data-world');
  tile.dataset.featuredWorld=pick.id;
  tile.onclick=()=>{
   window.OTP_WORLD_TRIGGER=tile;
   source.click();
  };
  phoneShelf.append(tile);
 }
}
window.OTP_OPEN_MATCHED_WORLD=(id,trigger)=>{
 const button=qa('#world-buttons [data-world]').find(el=>el.dataset.world===id);
 if(!button||!trigger||world.open)return false;
 world.dataset.entry='particle';
 q('.close',world).textContent='Return to your direction';
 window.OTP_WORLD_TRIGGER=trigger;
 button.click();
 return world.open;
};
world.addEventListener('close',()=>{
 delete world.dataset.entry;
 q('.close',world).textContent='Return to galaxy';
});
const galleryObs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){qa('#exhibit img').forEach(img=>img.src=img.dataset.src);galleryObs.disconnect()}},{rootMargin:'50% 0px'});galleryObs.observe(q('#galaxy'));
const filmBtn=q('#play-film'),sound=q('#sound');let inline=null,waiting=false;
function videoRef(){return isStatic()?inline:film}
function syncControls(state){filmBtn.textContent=state?'Pause film':'Play film';sound.hidden=!state||filmSet===0;}
function play(){
 if(waiting||document.hidden)return;
 if(isStatic()&&!inline){inline=document.createElement('video');inline.id='film-inline';inline.muted=true;inline.playsInline=true;inline.controls=true;inline.preload='none';q('#film-label').after(inline)}
 const v=videoRef();if(!v)return;
 if(!v.getAttribute('src')){v.poster='../assets/'+films[filmSet][2];v.src='../assets/'+films[filmSet][1]+'.mp4';}
 if(!v.paused)return;
 waiting=true;v.play().then(()=>{if(document.hidden||q('dialog[open]')||(!isStatic()&&(segment<1.53||segment>2.55))){v.pause();return}q('.gate-b').classList.add('is-playing');syncControls(true)}).catch(()=>syncControls(false)).finally(()=>{waiting=false});
}
function stop(){const v=videoRef();if(v){v.pause();v.muted=true;}q('.gate-b').classList.remove('is-playing');sound.setAttribute('aria-pressed','false');sound.textContent='Unmute';syncControls(false)}
films.forEach(([name],i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;if(i===0)b.setAttribute('aria-current','true');q('#film-select').append(b);
 b.onclick=()=>{stop();filmManual=true;filmSet=i;[film,inline].filter(Boolean).forEach(v=>{v.removeAttribute('src');v.load()});qa('#film-select button').forEach((f,j)=>j===i?f.setAttribute('aria-current','true'):f.removeAttribute('aria-current'));q('#film-label').textContent=films[i][0]+' · '+films[i][3];play()};});
filmBtn.onclick=()=>{filmManual=true;const v=videoRef();if(v&&!v.paused)stop();else play();};
sound.onclick=()=>{const v=videoRef();if(!v||v.paused)return;v.muted=!v.muted;sound.setAttribute('aria-pressed',String(!v.muted));sound.textContent=v.muted?'Unmute':'Mute'};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else request()});
const requestedIdentity=new URLSearchParams(location.search).get('identity');
const requestedIndex=atlas.findIndex(item=>item.id===requestedIdentity);
if(requestedIndex>=0)identity(requestedIndex);
resetMode();measures();draw(true);
if(!new URLSearchParams(location.search).has('identity'))setInterval(()=>{if(!frozen&&!isStatic()&&!document.hidden&&!q('dialog[open]')&&segment<.12) identity((mark+1)%atlas.length)},15000);

const wbWorld=q('#world');
window.addEventListener('message',event=>{
 const frame=q('#frame-host iframe');
 if(event.origin!==location.origin||event.source!==frame?.contentWindow||event.data?.type!=='otp:noctiluca-brief'||!wbWorld.open||wbWorld.dataset.activeWorld!=='noctiluca')return;
 const origin=window.OTP_WORLDS.find(x=>x.id==='noctiluca');
 if(origin)document.dispatchEvent(new CustomEvent('otp:beacon-open',{detail:{lane:'website',origin,trigger:q('#world-quote')}}));
});

q('#world-quote').addEventListener('click',e=>{
 const source=window.OTP_WORLDS.find(x=>x.id===wbWorld.dataset.activeWorld);
 if(source)document.dispatchEvent(new CustomEvent('otp:beacon-open',{detail:{lane:'website',origin:source,trigger:e.currentTarget}}));
});

})();
