import {createBrief,getDirection,samplePalette,asText,exampleIdeas} from './match.mjs';
const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dlg=q('#particle-dialog'), nav=q('#nav-map'), form=q('#idea-form'), stage=q('#creation-stage'), preview=q('#concept'), canvas=q('#particle-canvas'), status=q('#creation-status');
let current=null,variant=0,tone=0,run=0,lastTrigger=null,lastAction=0;
const names={origin:'Origin',services:'Services Constellation',studio:'Studio Nebula',galaxy:'Website Galaxy',custom:'The Unknown',particle:'The GOD PARTICLE',start:'Project Beacon'};
let locationId='origin'; const visited=new Set(['origin']);
function element(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
const obscured=()=>all('body>.nav,body>main,body>footer,body>.rail,body>.galaxy-targets');
let realmTrigger=null, entryTimer=0;
function enterRealm(){
 clearTimeout(entryTimer);dlg.hidden=false;dlg.open=true;document.body.classList.add('realm-open');
 obscured().forEach(x=>{x.inert=true});
 q('#realm-phase').textContent=current?'MANIFESTATION':'THOUGHT';
 q('#creation-title').setAttribute('tabindex','-1');q('#creation-title').focus({preventScroll:true});
}
function leaveRealm(){
 if(!dlg.open)return;
 dlg.hidden=true;dlg.open=false;run++;q('#skip-genesis').hidden=true;clearTimeout(entryTimer);document.body.classList.remove('realm-open','realm-forming','realm-manifested');
 obscured().forEach(x=>{x.inert=false});
 document.dispatchEvent(new Event('otp:realm-exit'));
 if(current)renderResult(false);realmTrigger?.focus({preventScroll:true});
}
q('#particle-open').addEventListener('click',e=>{
 realmTrigger=e.currentTarget;
 if(dlg.open)return;
 if(document.dispatchEvent(new CustomEvent('otp:realm-approach',{cancelable:true})))enterRealm();
 else {status.textContent='Approaching the GOD PARTICLE.';entryTimer=setTimeout(enterRealm,1550);}
});
document.addEventListener('otp:realm-arrive',()=>{if(!dlg.open)enterRealm()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.open){e.preventDefault();leaveRealm();}});
dlg.querySelector('[data-close]').addEventListener('click',leaveRealm);
let velocityTone=null,velocityGain=null;
document.addEventListener('otp:stellar-velocity',e=>{if(!audioCtx||!bus||ambience.getAttribute('aria-pressed')!=='true'||document.hidden)return;let k=Math.max(0,Math.min(1,Number(e.detail)||0));if(!velocityTone){velocityTone=audioCtx.createOscillator();velocityGain=audioCtx.createGain();velocityTone.type='sine';velocityGain.gain.value=0;velocityTone.connect(velocityGain).connect(bus);velocityTone.start()}velocityTone.frequency.setTargetAtTime(43+k*61,audioCtx.currentTime,.105);velocityGain.gain.setTargetAtTime(.37*k,audioCtx.currentTime,.19);});
q('#map-open').addEventListener('click',e=>{lastTrigger=e.currentTarget;setMap(locationId);nav.showModal();document.body.classList.add('modal-open')});
nav.querySelector('[data-close]').addEventListener('click',()=>nav.close());
q('#choose-id').addEventListener('click',()=>{if(nav.open)nav.close();},true);
nav.addEventListener('close',()=>{document.body.classList.remove('modal-open');lastTrigger?.focus({preventScroll:true})});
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
function filterGalaxy(){
 const k=q('#galaxy-filter').value,term=q('#galaxy-search').value.trim().toLowerCase(),groups=['service','service','food','tech','design'];
 const demos=all('#world-buttons button');demos.forEach((b,j)=>{b.hidden=(k!=='all'&&k!==groups[j])||(term&&!b.textContent.toLowerCase().includes(term));});
 q('#galaxy-empty').hidden=demos.some(b=>!b.hidden);document.dispatchEvent(new Event('otp:filter'));
}
q('#galaxy-filter').addEventListener('change',filterGalaxy);q('#galaxy-search').addEventListener('input',filterGalaxy);
let audioCtx=null, bus=null, oscillators=[];
const ambience=q('#ambience');
function hush(on,fade=.31){
 if(!audioCtx||!bus)return;
 const now=audioCtx.currentTime;bus.gain.cancelScheduledValues(now);bus.gain.setTargetAtTime(on?.052*(Number(q('#cosmic-volume').value)/100):0,now,fade);
}
q('#cosmic-volume').addEventListener('input',()=>hush(ambience.getAttribute('aria-pressed')==='true'));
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
let cueOsc=null;
document.addEventListener('otp:sonic',e=>{
 if(!audioCtx||!bus||ambience.getAttribute('aria-pressed')!=='true'||document.hidden)return;
 const settings={travel:[46,116,44,4.6],flare:[42,72,38,2.4],creation:[121,57,83,2.3]}[e.detail];if(!settings)return;
 const now=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain();if(cueOsc){try{cueOsc.stop(now+.09)}catch{}}cueOsc=o;
 const [a,b,c,len]=settings;o.type='triangle';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+len*.55);o.frequency.exponentialRampToValueAtTime(c,now+len);
 g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.30,now+len*.35);g.gain.linearRampToValueAtTime(0,now+len);o.connect(g).connect(bus);o.start(now);o.stop(now+len+.03);o.onended=()=>{o.disconnect();g.disconnect();if(cueOsc===o)cueOsc=null};
});
document.addEventListener('visibilitychange',()=>hush(!document.hidden&&ambience.getAttribute('aria-pressed')==='true'));
let signalTimer;
function signalIntent(){
 clearTimeout(signalTimer);
 signalTimer=setTimeout(()=>{
  if(!dlg.open||document.body.classList.contains('realm-forming'))return;
  try{
   const b=createBrief({idea:q('#idea').value,audience:q('#audience').value,mood:q('#mood').value,goal:q('#goal').value,material:q('#material').value,type:q('#type').value});
   const [,accent]=samplePalette(b,tone);dlg.style.setProperty('--genesis-input',accent);
   document.dispatchEvent(new CustomEvent('otp:genesis-intent',{detail:{direction:b.direction,material:b.material,accent}}));
  }catch{dlg.style.removeProperty('--genesis-input');}
 },130);
}
form.addEventListener('input',signalIntent);
form.addEventListener('change',signalIntent);
all('[data-example]').forEach(b=>b.addEventListener('click',signalIntent));
function registerArt(target){return target==='architecture'?'./world/contour.webp':'./omnipotence/art/'+(target==='general'?'tech':target)+'.webp'}
function repaintPreview(b){
 const direction=getDirection(b.direction),[surface,accent,ink]=samplePalette(b,tone);
 preview.replaceChildren();
 preview.dataset.layout=b.direction;preview.dataset.material=b.material;preview.dataset.type=b.typography;preview.dataset.variant=String(variant);
 preview.style.setProperty('--c-bg',surface);preview.style.setProperty('--c-accent',accent);preview.style.setProperty('--c-fg',ink);
 const top=element('div',null,'fake-top'),brand=element('b',b.businessName||direction.code),links=element('div',null,'fake-links');top.append(brand,links);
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
 const tags=element('ul',null,'result-tags');for(const x of b.features)tags.append(element('li',x));meta.append(tags);if(b.reference){const a=element('a','Open existing demo: '+b.reference.title,'matched-reference');a.href=b.reference.url;a.target='_blank';a.rel='noopener';meta.append(a);}const n=element('p',b.material+' · '+b.typography+' · '+b.serviceCategory,'genesis-profile');meta.append(n);
}
q("#skip-genesis").addEventListener("click",()=>{if(!dlg.open||!current)return;run++;document.dispatchEvent(new Event('otp:genesis-skip'));renderResult();q("#concept h3")?.setAttribute("tabindex","-1");q("#concept h3")?.focus({preventScroll:true});});
function renderResult(announce=true){
 q("#skip-genesis").hidden=true;
 if(!current)return;
 canvas.hidden=true; q('#no-result').hidden=true;stage.classList.add('revealed');
 repaintPreview(current);preview.hidden=false;q('#result-actions').hidden=false;
 document.body.classList.remove('realm-forming');if(dlg.open)document.body.classList.add('realm-manifested');q('#realm-phase').textContent='MANIFESTATION';
 if(announce){status.textContent='Direction ready: '+current.match.label+'.';if(innerWidth<=760&&dlg.open)stage.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});}
}
function awaken(b){
 const seq=++run;document.body.classList.remove('realm-manifested');stage.classList.remove('revealed');preview.hidden=true;q('#result-actions').hidden=true;
 const still=q('#no-result');still.hidden=true;status.textContent='Assembling your direction.';
 if(reduced.matches||navigator.connection?.saveData){renderResult();return}
 const detail={direction:b.direction,palette:samplePalette(b,tone),material:b.material,typography:b.typography,variant,art:registerArt(b.direction)};
 if(document.dispatchEvent(new CustomEvent('otp:matter',{cancelable:true,detail}))){renderResult();return;}
 document.body.classList.add('realm-forming');q('#skip-genesis').hidden=false;q('#realm-phase').textContent='AWAKENING'; [[.23,'BIG BANG'],[.49,'MATTER'],[.70,'STRUCTURE']].forEach(([p,name])=>setTimeout(()=>{if(seq===run&&dlg.open&&document.body.classList.contains('realm-forming'))q('#realm-phase').textContent=name},2350*p));
 const finish=()=>{if(seq===run&&dlg.open)renderResult();};document.addEventListener('otp:matter-ready',finish,{once:true});
 setTimeout(finish,2750);
}
form.addEventListener('submit',e=>{e.preventDefault();if(lastAction&&performance.now()-lastAction<350)return;lastAction=performance.now();
 try{current=createBrief({idea:q('#idea').value,audience:q('#audience').value,mood:q('#mood').value,goal:q('#goal').value,businessName:q('#project-name').value,material:q('#material').value,type:q('#type').value});variant=0;tone=0;awaken(current)}
 catch(e){status.textContent=e.message}
});
q('#alt').addEventListener('click',()=>{if(!current)return;variant=1-variant;awaken(current)});
for(const [key,other,device] of [['#wide-preview','#phone-preview','wide'],['#phone-preview','#wide-preview','phone']])q(key).addEventListener('click',()=>{preview.dataset.device=device;q(key).setAttribute('aria-pressed','true');q(other).setAttribute('aria-pressed','false');});
q('#tone').addEventListener('click',()=>{if(!current)return;tone=1-tone;renderResult()});
q('#brief-copy').addEventListener('click',async()=>{if(!current)return;try{await navigator.clipboard.writeText(asText(current,variant));status.textContent='Brief copied. Paste it into the OTP inquiry.';q('#brief-copy').textContent='Copied'}catch{status.textContent='Clipboard unavailable. Use Download brief.'}});
q('#brief-save').addEventListener('click',()=>{if(!current)return;
 const body={...current,variant:variant?'alternate':'primary',palette:samplePalette(current,tone)};
 const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'}));const a=element('a');a.href=url;a.download='otp-project-brief.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);status.textContent='Brief downloaded. Nothing was submitted.';
});
