import {createBrief,getDirection,samplePalette,asText,exampleIdeas} from '../omnipotence/match.mjs';
const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dlg=q('#particle-dialog'), nav=q('#nav-map'), form=q('#idea-form'), stage=q('#creation-stage'), preview=q('#concept'), canvas=q('#particle-canvas'), status=q('#creation-status');
let current=null,variant=0,tone=0,run=0,lastTrigger=null,lastAction=0;
const names={origin:'Origin',services:'Services Constellation',studio:'Studio Nebula',galaxy:'Website Galaxy',custom:'The Unknown',particle:'The GOD PARTICLE',start:'Project Beacon'};
let locationId='origin'; const visited=new Set(['origin']);
function element(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
function show(d,e){if(!d?.open){lastTrigger=e.currentTarget;d.showModal();document.body.classList.add('modal-open')}}
q('#particle-open').addEventListener('click',e=>show(dlg,e));
q('#map-open').addEventListener('click',e=>{setMap(locationId);show(nav,e)});
[dlg,nav].forEach(d=>{
 d.querySelector('[data-close]').addEventListener('click',()=>d.close());
 d.addEventListener('close',()=>{document.body.classList.remove('modal-open');lastTrigger?.focus({preventScroll:true});if(d===dlg&&canvas&&!canvas.hidden){run++;renderResult(false)}});
});
const buttons=[];
for(const [id,name] of Object.entries(names)){
 const li=element('li'),b=element('button',null);b.type='button';b.dataset.dest=id;b.append(element('span',name),element('small','', 'visited'));
 b.addEventListener('click',()=>{nav.close();const dest=q('#'+id);const flat=reduced.matches||q('#instant').checked;if(!flat&&!document.dispatchEvent(new CustomEvent('otp:warp',{cancelable:true,detail:{id}})))return;dest.scrollIntoView({behavior:flat?'instant':'smooth',block:'start'});const title=dest.querySelector('h1,h2');title?.setAttribute('tabindex','-1');title?.focus({preventScroll:true});history.replaceState(null,'','#'+id);});
 li.append(b);q('#nav-sectors').append(li);buttons.push(b);
}
function setMap(id){if(!names[id])return;locationId=id;visited.add(id);q('#map-location').textContent='You’re at '+names[id]+'.';for(const item of buttons){const active=item.dataset.dest===id;item.setAttribute('aria-current',active?'location':'false');item.querySelector('small').textContent=active?'Current':visited.has(item.dataset.dest)?'Visited':'';}}
document.addEventListener('otp:sector',e=>setMap(e.detail));
const io=new IntersectionObserver(es=>{if(document.body.classList.contains('cosmos-on'))return;const a=es.find(x=>x.isIntersecting);if(a)setMap(a.target.id)},{threshold:.55});Object.keys(names).forEach(id=>{const e=q('#'+id);if(e)io.observe(e)});
all('[data-example]').forEach(b=>b.addEventListener('click',()=>{q('#idea').value=exampleIdeas[b.dataset.example];q('#idea').focus();}));
q('#galaxy-filter').addEventListener('change',e=>{const k=e.target.value,groups=['service','service','food','tech','design'];all('#world-buttons button').forEach((b,j)=>{b.hidden=k!=='all'&&k!==groups[j]});document.dispatchEvent(new Event('otp:filter'))});
let audioCtx=null, bus=null, oscillators=[];
const ambience=q('#ambience');
function hush(on,fade=.31){
 if(!audioCtx||!bus)return;
 const now=audioCtx.currentTime;bus.gain.cancelScheduledValues(now);bus.gain.setTargetAtTime(on?.045:0,now,fade);
}
ambience.addEventListener('click',async()=>{
 const on=ambience.getAttribute('aria-pressed')!=='true';
 if(on&&(window.AudioContext||window.webkitAudioContext)){
  if(!audioCtx){
   const C=window.AudioContext||window.webkitAudioContext;audioCtx=new C;
   bus=audioCtx.createGain();bus.gain.value=0;bus.connect(audioCtx.destination);
   [41.20,61.74,82.55].forEach((hz,i)=>{const o=audioCtx.createOscillator(), g=audioCtx.createGain();o.type='sine';o.frequency.value=hz;g.gain.value=[.25,.12,.06][i];o.connect(g).connect(bus);o.start();oscillators.push(o);});
  }
  try{await audioCtx.resume();hush(!document.hidden)}catch{status.textContent='Sound can’t play in this browser.';return;}
 }else hush(false);
 if(on&&!audioCtx)return;
 ambience.setAttribute('aria-pressed',String(on));ambience.textContent=on?'Ambience on':'Ambience off';
});
document.addEventListener('visibilitychange',()=>hush(!document.hidden&&ambience.getAttribute('aria-pressed')==='true'));
function registerArt(target){return './omnipotence/art/'+(target==='general'?'tech':target)+'.webp'}
function repaintPreview(b){
 const direction=getDirection(b.direction),[surface,accent,ink]=samplePalette(b,tone);
 preview.replaceChildren();
 preview.dataset.layout=b.direction;preview.dataset.variant=String(variant);
 preview.style.setProperty('--c-bg',surface);preview.style.setProperty('--c-accent',accent);preview.style.setProperty('--c-fg',ink);
 const top=element('div',null,'fake-top'),brand=element('b',direction.code),links=element('div',null,'fake-links');top.append(brand,links);
 const view=element('div',null,'fake-view'),art=element('img',null,'fake-art');art.src=registerArt(b.direction);art.alt='Illustrative mood artwork';
 const copy=element('div',null,'fake-copy'),eyebrow=element('div',direction.label,'fake-kicker');
 const title=element('h3',variant?direction.alternate:direction.title), label=element('p',b.goal,'fake-goal');
 const btn=element('button',direction.cta,'fake-cta');btn.type='button';
 const detail=element('div',direction.result,'fake-detail');detail.hidden=true;
 btn.addEventListener('click',()=>{detail.hidden=!detail.hidden;btn.setAttribute('aria-expanded',String(!detail.hidden))});btn.setAttribute('aria-expanded','false');
 const history=direction.structure.map((s,j)=>{const a=element('button',s);a.type='button';a.addEventListener('click',()=>{detail.textContent=j===0?direction.result:j===1?'Suggested next step: '+b.features[0]+'.':'Visitor goal: '+b.goal+'.';detail.hidden=false;btn.setAttribute('aria-expanded','true')});return a});links.append(...history);
 copy.append(eyebrow,title,label,btn,detail);view.append(art,copy);
 preview.append(top,view);
 const meta=q('#concept-meta');meta.replaceChildren(element('p',(variant?'Alternate direction':'Matched direction')+' · '+b.match.label,'result-label'),element('p',b.result||b.notes,'result-notes'));
 const tags=element('ul',null,'result-tags');for(const x of b.features)tags.append(element('li',x));meta.append(tags);
}
function renderResult(announce=true){
 if(!current)return;
 canvas.hidden=true; q('#no-result').hidden=true;stage.classList.add('revealed');
 repaintPreview(current);preview.hidden=false;q('#result-actions').hidden=false;
 if(announce){status.textContent='Direction ready: '+current.match.label+'.';if(innerWidth<=760&&dlg.open)stage.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});}
}
function awaken(b){
 const seq=++run;stage.classList.remove('revealed');preview.hidden=true;q('#result-actions').hidden=true;
 const still=q('#no-result');still.hidden=true;status.textContent='Assembling your direction.';
 if(reduced.matches||navigator.connection?.saveData){renderResult();return}
 canvas.hidden=false;const C=canvas.getContext('2d');if(!C){renderResult();return}
 const W=560,H=340;canvas.width=W;canvas.height=H;
 const [surface,accent,ink]=samplePalette(b,tone);
 let seed=[...b.idea].reduce((n,ch)=>Math.imul(n^ch.charCodeAt(0),16777619),2166136261); const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const n=b.direction==='tech'?88:94,pts=Array.from({length:n},(_,i)=>{const a=rnd()*Math.PI*2,r=.31+rnd()*.61;return {a,r,x:rnd(),y:rnd(),k:rnd(),i}});
 const begin=performance.now(), duration=1260, ease=t=>t*t*(3-2*t);
 function tick(t){
  if(seq!==run||!dlg.open)return;
  const v=Math.min(1,(t-begin)/duration),k=ease(v);
  C.fillStyle='#0d0b16';C.fillRect(0,0,W,H);C.save();C.translate(W/2,H/2.06);
  const ramp=C.createRadialGradient(0,0,2,0,0,190);ramp.addColorStop(0,accent);ramp.addColorStop(.23,accent+'42');ramp.addColorStop(1,accent+'00');C.globalAlpha=.22+Math.sin(k*Math.PI)*.58;C.fillStyle=ramp;C.fillRect(-280,-170,560,340);C.globalAlpha=1;
  for(const p of pts){let x,y,toX,toY;
   x=Math.cos(p.a+v*2)*p.r*340;y=Math.sin(p.a+v*2)*p.r*183;
   if(b.direction==='food'){const a=p.a+k*2.8;toX=Math.cos(a)*(49+p.k*91);toY=Math.sin(a)*(28+p.k*61);}
   else if(b.direction==='auto'){toX=-192+p.x*384;toY=Math.sin(toX*.014)*30-5+(p.i%4)*13;}
   else if(b.direction==='tech'){toX=(p.i%11-5)*27;toY=(Math.floor(p.i/11)-4)*21;}
   else{toX=(p.i%2?-1:1)*40+(p.y-.5)*182;toY=(p.i%5-2)*26+p.x*24;}
   const hx=x*(1-k)+toX*k,hy=y*(1-k)+toY*k;
   C.globalAlpha=.15+.85*p.k;C.fillStyle=p.i%5?accent:ink;
   if(b.direction==='tech')C.fillRect(hx,hy,2+p.k*3.5,2+p.k*3.5);
   else if(b.direction==='auto')C.fillRect(hx,hy,8+p.k*14,1.5);
   else {C.beginPath();C.ellipse(hx,hy,1+p.k*2,1+p.k*1.4,0,0,7);C.fill()}
  }
  C.restore();
  if(v<1)requestAnimationFrame(tick);else renderResult();
 }
 requestAnimationFrame(tick);
}
form.addEventListener('submit',e=>{e.preventDefault();if(lastAction&&performance.now()-lastAction<350)return;lastAction=performance.now();
 try{current=createBrief({idea:q('#idea').value,audience:q('#audience').value,mood:q('#mood').value,goal:q('#goal').value});variant=0;tone=0;awaken(current)}
 catch(e){status.textContent=e.message}
});
q('#alt').addEventListener('click',()=>{if(!current)return;variant=1-variant;awaken(current)});
q('#tone').addEventListener('click',()=>{if(!current)return;tone=1-tone;renderResult()});
q('#brief-copy').addEventListener('click',async()=>{if(!current)return;try{await navigator.clipboard.writeText(asText(current,variant));status.textContent='Brief copied. Paste it into the OTP inquiry.';q('#brief-copy').textContent='Copied'}catch{status.textContent='Clipboard unavailable. Use Download brief.'}});
q('#brief-save').addEventListener('click',()=>{if(!current)return;
 const body={...current,variant:variant?'alternate':'primary',palette:samplePalette(current,tone)};
 const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'}));const a=element('a');a.href=url;a.download='otp-project-brief.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);status.textContent='Brief downloaded. Nothing was submitted.';
});
