import {hasReceipt,noteStep} from '../realization/review.mjs';
const clean=(value,max)=>String(value??'').trim().slice(0,max);
const advanced=/\b(booking(?:s)?|appointments?|reservations?|e.?commerce|checkout|payments?|products? (?:store|shop)|online (?:shop|store|orders?)|shop|store|catalog(?:ue)?|cart|menu ordering|members? area|login|accounts?|portal|database|api|automati\w+|integrat\w+|upload\w*|configurator|calculator|app|software|dashboard|3d|interactive|custom functionality|multiple pages|multi.?page|subpages|scheduling)\b/i;
export function starterEligible(data,source,selected){
 return data.scope===true&&clean(data.idea,700).length>=12&&!advanced.test(data.idea)&&!advanced.test(data.features??'')&&
   (!source||['first-light','bloom-room','tide-and-torque'].includes(source.id))&&(!selected||selected.dir.id==='editorial');
}
export function starterPayload(data,attempt){
 return {service_id:'starter-website',features:[],enhancements:[],customer_email:clean(data.email,180),customer_name:clean(data.name||data.business,120),
   requirements:{checkout_eligible:true,service_id:'starter-website'},idempotency_key:'LAUNCH-CHK-'+attempt};
}
export function trustedCheckout(raw){
 try{const u=new URL(raw);return u.origin==='https://checkout.stripe.com'&&u.pathname.startsWith('/c/pay/')&&!u.username&&!u.password?u.href:null}catch{return null;}
}
export function customPayload(lane,data,source,selected,token,consent){
 const p=[
  clean(data.idea,700), 'Business: '+clean(data.business,70), 'Category: '+(lane==='digital'?'Custom digital project':'Custom website'),
  ...(source?['Creative reference: '+clean(source.title,65)+' ('+clean(source.id,45)+')']:[]),
  ...(selected?['Chosen direction: '+clean(selected.dir.name,60)+' ('+clean(selected.dir.id,28)+')',
   'Objective: '+clean(selected.brief.goal,85),
   ...(selected.brief.audience?['Audience: '+clean(selected.brief.audience,90)]:[]),
   'Design: '+[selected.brief.style,selected.brief.material,selected.typography,selected.palette?.join(' / ')].map(x=>clean(x,115)).filter(Boolean).join(' · '),
   'Suggested features and pages: '+[...selected.brief.features,...selected.brief.pages].join(', ').slice(0,440),'Preview: '+(selected.device==='phone'?'Mobile':'Desktop')]:[]),
  ...(data.features?['Requested functionality: '+clean(data.features,300)]:[]),
  ...(data.timing?['Budget or timing: '+clean(data.timing,180)]:[])
 ];
 return {booking_token:token,name:clean(data.name||data.business,120),business_name:clean(data.business,70),email:clean(data.email,180),service_type:lane==='digital'?'Business System':'Website / Digital System',package_interest:'Not Sure Yet',project_description:p.join('\n').slice(0,2500),desired_deliverables:clean(data.features||selected?.brief?.features?.join(', '),620),contact_consent:consent===true,preferred_next_step:'Send me the best next step',source_tracking:{cta_source:'zeroverse_beacon',intake_path:'quick_inquiry'}};
}
if(typeof document!=='undefined')boot();
function boot(){
 const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
 const dialog=q('#creation-beacon'), form=q('#beacon-form'), confirm=q('#beacon-confirm-form'), status=q('#beacon-status'), official=q('#beacon-official');
 const ready=document.querySelector('meta[name="otp-beacon-intake"]')?.content==='otp-site'&&location.origin==='https://www.onlytrueperspective.tech';
 const handoff=document.querySelector('meta[name="otp-beacon-intake"]')?.content==='official-handoff';
 const links={starter:'https://www.onlytrueperspective.tech/launch?source=zeroverse&service=starter-website#starter-order',custom:'https://www.onlytrueperspective.tech/start-project?source=zeroverse'};

 const lanes={
  starter:['STARTER / $199','A focused first website.','One mobile-ready informational page. This is not an immersive site, e-commerce checkout or booking system.'],
  website:['CUSTOM / WEBSITE','A site built around you.','Show us what you sell, how people find you and what you need the site to do. We’ll quote the actual scope.'],
  digital:['CUSTOM / DIGITAL','Build what you need.','Tell us what should work better. It could be an app, a workflow or a tool built around your business.']
 };
 let choice='choose', picked=null, origin=null, trigger=null, fields=null, busy=false, finished=false, lastFingerprint='', attempt='';
 const currentWorld=()=>window.OTP_WORLDS?.find(w=>w.id===form.elements.example.value)||origin||window.OTP_WORLDS?.find(w=>w.title===picked?.dir.reference?.title)||null;
 const example=form.elements.example;
 function field(name){return form.elements.namedItem(name);}
 function notify(){document.dispatchEvent(new Event('otp:beacon-visibility'));}
 function toggle(step){
  for(const n of ['choose','input','review'])q('#beacon-'+n).hidden=n!==step;
  const h=q(step==='choose'?'#beacon-heading':step==='input'?'#beacon-route-title':'#beacon-summary-title');
  h.focus({preventScroll:true});dialog.scrollTop=0;
 }
 function fillReference(){
  const w=currentWorld(), drawing=picked?.previewImage||(w?'world/'+w.art:'');
  q('#beacon-reference').hidden=!drawing;
  if(drawing){q('#beacon-reference-art').src=drawing;q('#beacon-reference-art').alt=picked?'Illustrative preview of the selected direction':'Fictional '+w.title+' concept';q('#beacon-reference-copy').textContent=(w?w.title+' · ':'')+(picked?picked.dir.name+' · Illustrative direction':'Inspiration · '+w.tag);}
  q('#beacon-preferences').hidden=!picked;
  q('#beacon-direction').textContent=picked?[picked.dir.name,picked.brief.style,picked.brief.material,picked.typography,picked.palette?.join(' / '),picked.device==='phone'?'Mobile preview':'Desktop preview'].filter(Boolean).join(' · '):'';
 }
 function choose(lane){
  choice=lane;
  if(!lanes[lane]){toggle('choose');return;}
  const [tag,title,note]=lanes[lane];q('#beacon-lane').textContent=tag;q('#beacon-route-title').textContent=title;q('#beacon-route-note').textContent=note;
  q('#beacon-included').hidden=lane!=='starter';q('#beacon-starter-check').hidden=lane!=='starter';field('scope').required=lane==='starter';example.disabled=!!picked||!!origin;
  q('#beacon-reference-field').hidden=!!picked||!!origin;
  q('#beacon-mode').textContent=ready?'No account needed.':'Private review: use sample details. Nothing will be sent or charged.';
  fillReference();toggle('input');
 }
 function open(lane,context={}){
  if(busy)return; trigger=context.trigger||document.activeElement;
  // A new opening is a new inquiry. Back/Edit below, not external CTAs, resume the current details.
  picked=context.selection||null;origin=context.origin||picked?.origin||null;
  form.reset();confirm.reset();field('email').setCustomValidity('');status.textContent='';
  fields=null;attempt='';lastFingerprint='';finished=false;
  if(picked){field('business').value=picked.brief.businessName||'';field('idea').value=picked.brief.idea||'';field('features').value=picked.brief.features.join(', ').slice(0,300);}
  example.replaceChildren(new Option('No reference',''));
  for(const w of window.OTP_WORLDS??[])example.add(new Option(w.title,w.id));
  if(origin)example.value=origin.id;else if(fields?.example)example.value=fields.example;
  if(!dialog.open)dialog.showModal();
  choose(lane);notify();
 }
 qa('[data-beacon]').forEach(el=>el.addEventListener('click',e=>{
  const lane=el.dataset.beacon;
  if(lane==='selected'){let selection=null;document.dispatchEvent(new CustomEvent('otp:beacon-request-selection',{detail:v=>selection=v}));if(!selection)return;
    noteStep('build_click');open(selection.brief.serviceCategory==='Custom digital project'?'digital':'website',{selection,trigger:e.currentTarget});}
  else open(lane,{trigger:e.currentTarget});
 }));
 document.addEventListener('otp:beacon-open',e=>open(e.detail.lane,e.detail));
 qa('[data-beacon-pick]').forEach(el=>el.onclick=()=>choose(el.dataset.beaconPick));
 q('#beacon-choose-back').onclick=()=>choose('choose');
 q('#beacon-close').onclick=()=>{if(!busy)dialog.close();};
 q('#beacon-edit').onclick=()=>{if(!busy)choose(choice);};
 example.onchange=fillReference;
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 dialog.addEventListener('close',()=>{notify();if(trigger?.isConnected)trigger.focus({preventScroll:true});});
 function facts(rows){
  const dl=q('#beacon-summary');dl.replaceChildren();for(const [k,v] of rows){if(!v)continue;
   const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;dl.append(dt,dd);}
 }
 function checkReview(){
  const allowed=starterEligible(fields,currentWorld(),picked);
  const starter=choice==='starter'; const blocked=starter&&!allowed;
  const fingerprint=JSON.stringify({choice,fields,ref:currentWorld()?.id,direction:picked?.dir.id});
  if(lastFingerprint!==fingerprint){attempt=crypto.randomUUID();lastFingerprint=fingerprint;finished=false;}
  status.textContent=finished?'Your inquiry was already received.':'';
  q('#beacon-summary-title').textContent=blocked?'This needs a custom quote.':starter?'Review your $199 order.':'Review your project.';
  facts([['Business',fields.business],['Contact',[fields.name,fields.email].filter(Boolean).join(' · ')],['Idea',fields.idea],['Reference',currentWorld()?.title],['Direction',picked?.dir.name],['Preferences',picked?[picked.brief.material,picked.typography,picked.palette?.join(' / ')].filter(Boolean).join(' · '):''],['Features',fields.features],['Budget / timing',fields.timing],['Pathway',blocked?'Custom scope · no final price':starter?'$199 · one informational page · hosting separate':'Custom quote · no final price']]);
  q('#beacon-review-note').textContent=blocked?'The scope or example suggests work outside Starter. Keep the same details and switch to a custom quote.':starter?'Card details are handled on Stripe. A redirect or return link does not confirm payment.':ready?'OTP reviews your request before any project or payment begins.':'Preview only. Sending is off; no customer record will be created.';
  q('#beacon-customize').hidden=!blocked;
  official.hidden=blocked||ready||(!starter&&!handoff);
  if(handoff){
   official.href=starter?links.starter:links.custom;
   official.textContent=starter?'Open OTP’s existing $199 offer ↗':'Open OTP’s existing inquiry form ↗';
   if(!blocked)q('#beacon-review-note').textContent=starter?'Finish through the existing OTP offer. Nothing is purchased on this preview.':'Use the existing OTP inquiry form to submit. This preview does not send or transfer the details you typed.';
  }
  q('#beacon-consent-label').hidden=starter||!ready;
  confirm.elements.consent.required=!starter&&ready;
  q('#beacon-send').textContent=starter?'Continue to secure checkout':'Send my project inquiry';
  q('#beacon-send').disabled=!ready||blocked||finished;
  confirm.hidden=!ready||blocked;
  toggle('review');
 }
 form.onsubmit=e=>{
  e.preventDefault();if(busy)return;
  fields={business:clean(field('business').value,70),name:clean(field('name').value,120),email:clean(field('email').value,180),idea:clean(field('idea').value,700),features:clean(field('features').value,300),timing:clean(field('timing').value,180),scope:field('scope').checked,example:example.value};
  if(!ready&&!/@example\.test$/i.test(fields.email)){field('email').setCustomValidity('Use a fictional address ending in @example.test in the preview.');field('email').reportValidity();return;}
  checkReview();
 };
 field('email').addEventListener('input',()=>field('email').setCustomValidity(''));
 q('#beacon-customize').onclick=()=>{choose(picked?.brief.serviceCategory==='Custom digital project'?'digital':'website');};
 confirm.onsubmit=async e=>{
  e.preventDefault();if(!ready||busy||!fields||finished)return;
  const starter=choice==='starter', src=currentWorld(), submit=q('#beacon-send');
  if(starter&&!starterEligible(fields,src,picked))return;
  const token='WEB-'+attempt;
  if(!starter&&!confirm.elements.consent.checked)return;
  const payload=starter?starterPayload(fields,attempt):customPayload(choice,fields,src,picked,token,true);
  busy=true;submit.disabled=true;q('#beacon-close').disabled=true;status.textContent=starter?'Opening secure checkout…':'Sending your inquiry…';
  try{
   const resp=await fetch(starter?'/api/launch/checkout':'/api/bookings/submit',{method:'POST',credentials:'same-origin',redirect:'error',headers:{'Content-Type':'application/json',Accept:'application/json','Idempotency-Key':starter?payload.idempotency_key:token},body:JSON.stringify(payload),signal:AbortSignal.timeout(11000)});
   const data=await resp.json();
   if(starter){
    if(resp.status===409&&data.code==='checkout_session_expired'){attempt=crypto.randomUUID();status.textContent='The old session expired. Continue again to open a fresh one.';return;}
    const url=resp.ok&&data.ok===true&&trustedCheckout(data.checkout_url);
    if(!url)throw new Error('checkout_unavailable');
    location.assign(url);return;
   }
   if(!resp.ok||!hasReceipt(data))throw new Error('missing_receipt');
   finished=true;noteStep('inquiry_complete');status.textContent='Inquiry received. Reference: '+data.writerEvidence.booking_reference;
   confirm.hidden=true;
  }catch{status.textContent=starter?'Could not open a verified checkout. Please try again.':'Could not verify the receipt. Retry with the same details to avoid a duplicate.';}
  finally{busy=false;submit.disabled=finished;q('#beacon-close').disabled=false;}
 };
}
