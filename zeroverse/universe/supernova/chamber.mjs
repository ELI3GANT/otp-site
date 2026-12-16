import {workbenchPages,workbenchArtwork} from './workbench.mjs';
import {noteStep} from '../realization/review.mjs';
import {makeRealities, buildExport} from './realities.mjs';
import {createBrief,getDirection,samplePalette,asText,exampleIdeas} from './match.mjs';
const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dlg=q('#particle-dialog'), nav=q('#nav-map'), form=q('#idea-form'), stage=q('#creation-stage'), preview=q('#concept'), canvas=q('#particle-canvas'), status=q('#creation-status');
let origin=null;
let current=null,variant=0,tone=0,typographyOverride=false,run=0,lastTrigger=null,lastAction=0,lastIdeaRequest="";
const names={origin:'Origin',services:'Services Constellation',studio:'Studio Nebula',galaxy:'Website Galaxy',custom:'The Unknown',particle:'The GOD PARTICLE',start:'Project Beacon'};
let locationId='origin'; const visited=new Set(['origin']);
function element(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
const obscured=()=>all('body>.nav,body>main,body>footer,body>.rail,body>.galaxy-targets');
let realmTrigger=null, entryTimer=0, journeyScroll=0, signalTimer=0;
const chamberScroll=q('#chamber-scroll');
function chamberTop(){chamberScroll.scrollTo({top:0,behavior:'instant'});}

function enterRealm(){
 clearTimeout(entryTimer);journeyScroll=window.scrollY;dlg.hidden=false;dlg.open=true;dlg.dataset.workspace=current?'result':'intake';document.body.classList.add('realm-open');
 obscured().forEach(x=>{x.inert=true});chamberTop();if(!current)signalIntent();
 q('#realm-phase').textContent=current?'MANIFESTATION':'THOUGHT';
 q('#creation-title').setAttribute('tabindex','-1');q('#creation-title').focus({preventScroll:true});
}
function leaveRealm(){
 if(!dlg.open)return;
 clearTimeout(signalTimer);dlg.hidden=true;dlg.open=false;run++;q('#skip-genesis').hidden=true;clearTimeout(entryTimer);document.body.classList.remove('realm-open','realm-forming','realm-manifested');
 obscured().forEach(x=>{x.inert=false});
 if(Math.abs(window.scrollY-journeyScroll)>1)window.scrollTo({top:journeyScroll,behavior:'instant'});
 document.dispatchEvent(new Event('otp:realm-exit'));
 if(current)renderResult(false);realmTrigger?.focus({preventScroll:true});
}
q('#particle-open').addEventListener('click',e=>{
 noteStep('particle_open');
 realmTrigger=e.currentTarget;
 if(dlg.open)return;
 if(document.dispatchEvent(new CustomEvent('otp:realm-approach',{cancelable:true})))enterRealm();
 else {status.textContent='Approaching the GOD PARTICLE.';entryTimer=setTimeout(enterRealm,1550);}
});
document.addEventListener('otp:realm-arrive',()=>{if(!dlg.open)enterRealm()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.open&&!document.querySelector('dialog[open]')){e.preventDefault();leaveRealm();}});
dlg.querySelector('[data-close]').addEventListener('click',leaveRealm);
let velocityTone=null,velocityGain=null;
document.addEventListener('otp:stellar-velocity',e=>{if(!audioCtx||!bus||ambience.getAttribute('aria-pressed')!=='true'||document.hidden)return;let k=Math.max(0,Math.min(1,Number(e.detail)||0));if(!velocityTone){velocityTone=audioCtx.createOscillator();velocityGain=audioCtx.createGain();velocityTone.type='sine';velocityGain.gain.value=0;velocityTone.connect(velocityGain).connect(bus);velocityTone.start()}velocityTone.frequency.setTargetAtTime(43+k*61,audioCtx.currentTime,.105);velocityGain.gain.setTargetAtTime(.37*k,audioCtx.currentTime,.19);});
q('#map-open').addEventListener('click',e=>{lastTrigger=e.currentTarget;setMap(locationId);nav.showModal();document.body.classList.add('modal-open')});
nav.querySelector('[data-close]').addEventListener('click',()=>nav.close());
q('#choose-id').addEventListener('click',()=>{if(nav.open)nav.close();},true);
nav.addEventListener('close',()=>{document.body.classList.remove('modal-open');lastTrigger?.focus({preventScroll:true})});
const buttons=[],instantControl=q('#instant');
const descriptions={origin:'The OTP sun',services:'Websites and pricing',studio:'Original OTP films',galaxy:'Explore working demos',custom:'Apps, tools, and custom work',particle:'Turn your idea into a brief',start:'Start a project'};
try{instantControl.checked=localStorage.getItem('otp-nav-instant')!=='false'}catch{}
instantControl.addEventListener('change',()=>{try{localStorage.setItem('otp-nav-instant',String(instantControl.checked))}catch{}});
for(const [number,[id,name]] of Object.entries(names).entries()){
 const li=element('li'),b=element('button',null);b.type='button';b.dataset.dest=id;const label=element('span',null,'dest-label'),count=element('i',String(number+1).padStart(2,'0'),'dest-number');count.setAttribute('aria-hidden','true');label.append(element('strong',name),element('span',descriptions[id],'dest-copy'));b.append(count,label,element('small','', 'visited'));
 b.addEventListener('click',()=>{lastTrigger=null;nav.close();const dest=q('#'+id);const flat=reduced.matches||q('#instant').checked;if(!flat&&!document.dispatchEvent(new CustomEvent('otp:warp',{cancelable:true,detail:{id}})))return;dest.scrollIntoView({behavior:flat?'instant':'smooth',block:'start'});const title=dest.querySelector('h1,h2');title?.setAttribute('tabindex','-1');title?.focus({preventScroll:true});history.replaceState(null,'','#'+id);});
 li.append(b);q('#nav-sectors').append(li);buttons.push(b);
}
function setMap(id){if(!names[id])return;locationId=id;visited.add(id);q('#map-location').textContent='You’re at '+names[id]+'.';for(const item of buttons){const active=item.dataset.dest===id;if(active)item.setAttribute('aria-current','location');else item.removeAttribute('aria-current');item.querySelector('small').textContent=active?'Current':visited.has(item.dataset.dest)?'Visited':'';}}
document.addEventListener('otp:sector',e=>setMap(e.detail));
const io=new IntersectionObserver(es=>{if(document.body.classList.contains('cosmos-on'))return;const a=es.find(x=>x.isIntersecting);if(a)setMap(a.target.id)},{threshold:.55});Object.keys(names).forEach(id=>{const e=q('#'+id);if(e)io.observe(e)});
all('[data-example]').forEach(b=>b.addEventListener('click',()=>{q('#idea').value=exampleIdeas[b.dataset.example];q('#idea').focus();}));
function filterGalaxy(){
 const k=q('#galaxy-filter').value,term=q('#galaxy-search').value.trim().toLowerCase();
 const demos=all('#world-buttons button');demos.forEach((b,j)=>{b.hidden=(k!=='all'&&k!==b.dataset.group)||(term&&!b.textContent.toLowerCase().includes(term));});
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
function signalIntent(){
 clearTimeout(signalTimer);
 signalTimer=setTimeout(()=>{
  if(!dlg.open||document.body.classList.contains('realm-forming'))return;
  try{
   const b=createBrief({idea:q('#idea').value,audience:q('#audience').value,mood:q('#mood').value,goal:q('#goal').value,material:q('#material').value,type:q('#type').value});
   const [,accent]=samplePalette(b,tone);
   dlg.style.setProperty('--genesis-input',accent);
   dlg.style.setProperty('--idea-charge',String(Math.min(.58,.18+b.idea.length*.0035)));
   dlg.dataset.particleIntent=b.direction;
   q('#no-result').textContent='Reading your idea · '+b.industry;
   document.dispatchEvent(new CustomEvent('otp:genesis-intent',{detail:{direction:b.direction,material:b.material,accent}}));
  }catch{
   dlg.style.removeProperty('--genesis-input');dlg.style.removeProperty('--idea-charge');
   delete dlg.dataset.particleIntent;
   q('#no-result').textContent='The chamber takes shape around your idea.';
  }
 },130);
}
form.addEventListener('input',signalIntent);
form.addEventListener('change',signalIntent);
all('[data-example]').forEach(b=>b.addEventListener('click',signalIntent));
function registerArt(target,brief){const hero=brief?.industry==='Footwear'?'metamorphosis':target==='auto'?'velocity':target==='architecture'?'utopia':null;if(hero)return './supernova/'+hero+'.webp';return target==='architecture'?'./world/contour.webp':'./omnipotence/art/'+(target==='general'?'tech':target)+'.webp'}
function repaintPreview(b){
 const previews=makeRealities(b),dir=previews[variant]||previews[0], [bg,accent,ink]=tone?samplePalette(b,tone):dir.palette;
 preview.replaceChildren();
 preview.dataset.reality=dir.id;preview.dataset.material=b.material;preview.dataset.type=typographyOverride?(dir.type==='Editorial serif'?'Modern sans':'Editorial serif'):dir.type;preview.dataset.layout=b.direction;
 preview.style.setProperty('--c-bg',bg);preview.style.setProperty('--c-accent',accent);preview.style.setProperty('--c-fg',ink);
 const top=element('div',null,'reality-navbar'),brand=element('b',b.businessName||dir.name),links=element('nav',null,'reality-links');links.setAttribute('aria-label','Explore sample pages');top.append(brand,links);
 const linkedWorld=window.OTP_WORLDS?.find(w=>w.title.toLowerCase()===dir.reference.title.toLowerCase());
 const samplePages=workbenchPages(b,dir);
 const view=element('div',null,'reality-composition'),art=element('img',null,'reality-art');art.src=dir.id==='immersive'&&dir.reference.url.includes('/infinite/')?('./'+dir.reference.url.replace(/\.html$/,'.svg')):registerArt(b.direction,b);art.alt=dir.id==='immersive'?'Original concept-study artwork':'Illustrative direction artwork';
 const leadTitle=b.capabilityMatches?.[0]?.title;
 const leadWorld=window.OTP_WORLDS?.find(w=>w.title.toLowerCase()===leadTitle?.toLowerCase());
 const artWorld=linkedWorld||leadWorld;
 const linkedArt=workbenchArtwork(artWorld);
 if(linkedArt){art.src=linkedArt;art.alt='Illustrative artwork from the existing '+artWorld.title+' demo';art.onerror=()=>{art.onerror=null;art.src=registerArt(b.direction,b);art.alt='Illustrative direction artwork';};}
 art.decoding='async';
 const specimen=element('div',null,'genesis-specimen');
 specimen.append(element('span','CREATIVE STUDY'),element('b',String(variant+1).padStart(2,'0')+' / 03'),element('span',b.industry));
 specimen.setAttribute('aria-label','Creative study '+String(variant+1)+' of 3 for '+b.industry);
 const copy=element('div',null,'reality-copy'),tag=element('p',dir.id==='immersive'?'THE INTERACTIVE EDITION':dir.id==='conversion'?'PROJECT INTAKE · DEMO':'THE EDITORIAL EDITION','reality-tag');
 const title=element('h3',dir.headline), desc=element('p',dir.description);
 const intent=element('p',b.goal,'genesis-intent');
 copy.append(tag,title,desc,intent);
 const task=element('div',null,'reality-task'), label=element('p',dir.highlight,'reality-feature');
 const panel=element('div',null,'reality-task-body'), live=element('p',null,'reality-live');live.setAttribute('role','status');
 function showFeature(text){live.textContent=text}
 if(dir.id==='editorial'){
  const note=element('button','Read the direction');note.type='button';note.addEventListener('click',()=>showFeature('Lead with one strong image, then explain '+dir.highlight.toLowerCase()+'.'));panel.append(note);
 } else if(dir.id==='immersive'){
  const ar=dir.interaction.items;for(const [i,name] of ar.entries()){const option=element('button',name);option.type='button';option.addEventListener('click',()=>{view.dataset.study=String(i);for(const child of panel.children)child.setAttribute('aria-pressed',String(child===option));showFeature(name+' selected. Preview lighting and detail focus updated.');});option.setAttribute('aria-pressed','false');panel.append(option);}
 }else{
  const select=element('select');select.setAttribute('aria-label','Demo next step');for(const choice of [b.goal,dir.highlight,'Talk to the studio']){const o=element('option',choice);o.value=choice;select.append(o);}
  const btn=element('button','Preview this step');btn.type='button';btn.addEventListener('click',()=>showFeature('Sample next step: '+select.value+'. No request was sent.'));panel.append(select,btn);
 }
 for(const [i,[name,heading,body]] of samplePages.entries()){
  const bt=element('button',name);bt.type='button';bt.setAttribute('aria-pressed',String(i===0));bt.addEventListener('click',()=>{
   for(const sibling of links.children)sibling.setAttribute('aria-pressed',String(sibling===bt));
   view.dataset.samplePage=String(i);
   title.textContent=i===0?dir.headline:heading;desc.textContent=i===0?dir.description:body;tag.textContent='SAMPLE PAGE / '+name.toUpperCase();showFeature('');
  });links.append(bt);
 }
 const previewLabel=element('p','ILLUSTRATIVE PREVIEW','workbench-preview-label');top.append(previewLabel);
 task.append(label,panel,live);
 view.append(art,copy,task);preview.append(specimen,top,view);
 const chooser=q('#reality-switch');chooser.replaceChildren();for(const [i,item] of previews.entries()){const bt=element('button');bt.type='button';bt.append(element('b',item.name),element('small',item.recommended?'Suggested for your brief':item.layout==='editorial'?'Story first':item.layout==='immersive'?'Experience first':'Action first'));bt.setAttribute('aria-pressed',String(i===variant));bt.dataset.pick=item.id;
  bt.addEventListener('click',()=>{noteStep('direction_selected');variant=i;tone=0;typographyOverride=false;renderResult(false);q('#reality-switch [data-pick="'+item.id+'"]')?.focus({preventScroll:true});});chooser.append(bt);}
 const meta=q('#concept-meta');meta.replaceChildren(element('p','Illustrative direction · '+b.match.label,'result-label'));
 const tags=element('ul',null,'result-tags');for(const x of b.features)tags.append(element('li',x));meta.append(tags);const demo=element('a','Explore existing demo: '+dir.reference.title,'matched-reference');const match=window.OTP_WORLDS?.find(w=>w.title.toLowerCase()===dir.reference.title.toLowerCase());demo.href=match?'world/'+match.link:dir.reference.url;demo.target='_blank';demo.rel='noopener';if(match){demo.textContent='Step inside '+match.title+' · existing demo';demo.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;if(window.OTP_OPEN_MATCHED_WORLD?.(match.id,demo))e.preventDefault();});}meta.append(demo);
 if(dir.reference.reason)meta.append(element('p','Why this example: '+dir.reference.reason+'.','reference-why'));
 const n=element('p',b.material+' · '+dir.type+' · '+b.serviceCategory,'genesis-profile');meta.append(n);
}
q("#skip-genesis").addEventListener("click",()=>{if(!dlg.open||!current)return;run++;document.dispatchEvent(new Event('otp:genesis-skip'));renderResult();q("#concept h3")?.setAttribute("tabindex","-1");q("#concept h3")?.focus({preventScroll:true});});
function renderResult(announce=true,animate=false){
 q("#skip-genesis").hidden=true;
 if(!current)return;
 dlg.dataset.workspace='result';
 canvas.hidden=true; q('#no-result').hidden=true;stage.classList.add('revealed');
 repaintPreview(current);preview.hidden=false;q('#result-actions').hidden=false;
 preview.classList.toggle('genesis-first-frame',animate&&!reduced.matches&&!navigator.connection?.saveData);
 if(animate){const art=preview.querySelector('.reality-art');art?.addEventListener('animationend',()=>{if(preview.contains(art))preview.classList.remove('genesis-first-frame')},{once:true});}
 document.body.classList.remove('realm-forming');if(dlg.open)document.body.classList.add('realm-manifested');q('#realm-phase').textContent='MANIFESTATION';
 if(announce){status.textContent='Direction ready: '+current.match.label+'.';}
}
function awaken(b){
 const seq=++run;chamberTop();dlg.dataset.workspace='forming';document.body.classList.remove('realm-manifested');stage.classList.remove('revealed');preview.hidden=true;q('#result-actions').hidden=true;
 const still=q('#no-result');still.hidden=true;status.textContent='Assembling your direction.';
 if(reduced.matches||navigator.connection?.saveData){renderResult();return}
 const variants=makeRealities(b);const detail={direction:b.direction,realities:variants.map(x=>({name:x.name,color:x.palette[1],mode:x.layout})),palette:variants[variant]?.palette||samplePalette(b,tone),material:b.material,typography:b.typography,variant,art:registerArt(b.direction,b)};
 if(document.dispatchEvent(new CustomEvent('otp:matter',{cancelable:true,detail}))){renderResult(true,true);return;}
 document.body.classList.add('realm-forming');q('#skip-genesis').hidden=false;q('#realm-phase').textContent='AWAKENING'; [[.23,'BIG BANG'],[.49,'MATTER'],[.70,'STRUCTURE']].forEach(([p,name])=>setTimeout(()=>{if(seq===run&&dlg.open&&document.body.classList.contains('realm-forming'))q('#realm-phase').textContent=name},2350*p));
 let delivered=false;const finish=()=>{if(delivered||seq!==run||!dlg.open)return;delivered=true;renderResult(true,true);};document.addEventListener('otp:matter-ready',finish,{once:true});
 setTimeout(finish,2750);
}
form.addEventListener('submit',e=>{e.preventDefault();const incoming=q("#idea").value;if(incoming===lastIdeaRequest&&lastAction&&performance.now()-lastAction<350)return;lastIdeaRequest=incoming;lastAction=performance.now();
 try{current=createBrief({idea:q('#idea').value,audience:q('#audience').value,mood:q('#mood').value,goal:q('#goal').value,businessName:q('#project-name').value,material:q('#material').value,type:q('#type').value});variant=Math.max(0,makeRealities(current).findIndex(x=>x.recommended));tone=0;typographyOverride=false;awaken(current)}
 catch(e){status.textContent=e.message}
});
q('#alt').addEventListener('click',()=>{if(!current)return;variant=(variant+1)%3;renderResult()});
for(const [key,other,device] of [['#wide-preview','#phone-preview','wide'],['#phone-preview','#wide-preview','phone']])q(key).addEventListener('click',()=>{preview.dataset.device=device;q(key).setAttribute('aria-pressed','true');q(other).setAttribute('aria-pressed','false');});
q('#change-reality-type').addEventListener('click',()=>{if(!current)return;typographyOverride=!typographyOverride;renderResult(false);});
q('#tone').addEventListener('click',()=>{if(!current)return;tone=1-tone;renderResult()});
q('#brief-copy').addEventListener('click',async()=>{if(!current)return;try{await navigator.clipboard.writeText(asText(current,0)+'\nSelected creative direction: '+makeRealities(current)[variant].name);status.textContent='Brief copied. Paste it into the OTP inquiry.';q('#brief-copy').textContent='Copied'}catch{status.textContent='Clipboard unavailable. Use Download brief.'}});
q('#brief-save').addEventListener('click',()=>{if(!current)return;
 const dir=makeRealities(current)[variant];const body=buildExport(current,dir,{palette:tone?samplePalette(current,tone):dir.palette,typography:preview.dataset.type});
 const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'}));const a=element('a');a.href=url;a.download='otp-project-brief.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);status.textContent='Brief downloaded. Nothing was submitted.';
});

const getReview=()=>{
 if(!current)return null;
 const dir=makeRealities(current)[variant],art=preview.querySelector('img.reality-art');
 return {brief:current,dir,origin, palette:tone?samplePalette(current,tone):dir.palette,typography:preview.dataset.type, previewImage:art?.getAttribute('src')||'',device:preview.dataset.device||'wide'};
};
document.addEventListener('otp:beacon-request-selection', e=>e.detail(getReview()));
const labels={automotive:'Build my automotive website',design:'Build my architecture website',fashion:'Build my brand website',food:'Build my food business website',art:'Build my exhibition website',tech:'Build my product website',service:'Build my service website'};
const galaxy=document.querySelector('#world'), pick=document.querySelector('#world-project');
galaxy.addEventListener('otp:concept-open',e=>{pick.textContent=e.detail.id==='outsole'?'Build my footwear website':e.detail.id==='grainwork'?'Build my product configurator':labels[e.detail.group]||'Build a site like this';noteStep('concept_open');});
pick.addEventListener('click',()=>{
 const source=window.OTP_WORLDS.find(x=>x.id===galaxy.dataset.activeWorld);
 if(!source)return;
 origin=source;galaxy.dataset.exitDestination='particle';galaxy.close();
 const h=q('#origin-context')||element('p',null,'result-label');h.id='origin-context';h.textContent='Inspired by '+source.title+' · '+source.tag;
 q('#idea-form').prepend(h);
 history.replaceState(null,'','#particle');q('#particle').scrollIntoView({behavior:'instant'});
 noteStep('particle_open');realmTrigger=q('#particle-open');
 let tries=0;const open=()=>{if(!dlg.open&&document.body.classList.contains('cosmos-flying')&&tries++<10){setTimeout(open,100);return;}if(!dlg.open){if(document.dispatchEvent(new CustomEvent('otp:realm-approach',{cancelable:true})))enterRealm();else{status.textContent='Approaching the GOD PARTICLE.';entryTimer=setTimeout(enterRealm,1550);}}};setTimeout(open,180);
});
