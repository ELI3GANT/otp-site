const COUNTERS=new Set(['concept_open','particle_open','direction_selected','build_click','inquiry_complete']);
const counters=Object.create(null);
export function noteStep(stage){if(COUNTERS.has(stage)){counters[stage]=(counters[stage]||0)+1;}}
export function journeyCounts(){return {...counters};} // Memory only. No logging, identifiers, or network.
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const hex=v=>/^#[0-9a-f]{6}$/i.test(v??'')?v:'';
const join=(v,n)=>Array.isArray(v)?v.slice(0,12).map(s=>clean(s,90)).filter(Boolean).join(', ').slice(0,n):'';
const extra=/\b(booking|appointments?|reservations?|checkout|e.?commerce|store|payment|shop|cart|inventory|login|auth|portal|membership|members|automati[oc]\w*|integrations?|interactive|configurator|calculator|software|app|dashboard|multi.?page|subpages|multiple pages|uploads?|bilingual|multilingual|database|custom (?:tools?|features?|functionality))\b/i;
export function canRecommendStarter(selection,confirmed){
 const {brief:b,dir:d,origin}=selection;
 return confirmed===true && d.id==='editorial' && b.serviceCategory!=='Custom digital project' &&
 !['apex','afterform','umami','forma','otherworld','fieldflow','grainwork'].includes(origin?.id) &&
 /\b(one.page|single.page|informational|landing page)\b/i.test(b.idea) && !extra.test(b.idea);
}
function selectedScope(s,starter){
 const b=s.brief,d=s.dir;
 const palette=Array.isArray(s.palette)?s.palette.slice(0,3).map(hex).filter(Boolean).join(' / '):'';
 const reference=clean(d.reference?.title,60);
 const refPath=/^world\/[a-z0-9/_-]+\.html$/i.test(d.reference?.url??'')?'/universe/'+d.reference.url:'';
 return [
  clean(b.idea,700),
  'Business: '+(clean(b.businessName,70)||'Not specified'),
  'Business objective: '+clean(b.goal,60),
  ...(b.audience?['Audience: '+clean(b.audience,90)]:[]),
  'Industry: '+clean(b.industry,50),
  'Selected direction: '+clean(d.name,60)+' ('+clean(d.id,32)+')',
  'Preferred design: '+[clean(b.style,80),clean(b.material,45),clean(s.typography,50),palette].filter(Boolean).join(' / '),
  'Preview: '+(s.device==='phone'?'Mobile':'Desktop')+' · '+reference+' (illustrative reference)'+(refPath?' · '+refPath:''),
  ...(s.origin?['Originating concept: '+clean(s.origin.title,65)+' ('+clean(s.origin.id,45)+')']:[]),
  'Requested or suggested scope: '+(starter?'One informational page; no advanced features':join(b.features,500)||'Confirm with OTP'),
  'Suggested pages: '+(starter?'One page':join(b.pages,310)||'Confirm with OTP'),
  'Route: '+(starter?'Potential $199 Starter fit; review required, no commitment':'Custom quote; final price not set')
 ].join('\n').slice(0,2380);
}
export function buildInquiry(s,contact,bookingToken){
 const starter=canRecommendStarter(s,contact.small);
 return {
  booking_token:bookingToken,name:clean(contact.name,120),email:clean(contact.email,180),
  business_name:clean(s.brief.businessName,70),service_type:'Website / Digital System',
  package_interest:'Not Sure Yet',project_description:selectedScope(s,starter),
  desired_deliverables:starter?'One informational page only':join(s.brief.features,650),
  contact_consent:contact.consent===true,preferred_next_step:'Send me the best next step',
  source_tracking:{cta_source:'zeroverse_realization',intake_path:'quick_inquiry',service_intent:starter?'starter-review':'custom-review'}
 };
}
export function hasReceipt(data){
 const e=data?.writerEvidence;
 return data?.ok===true&&e?.writer==='otp_os'&&e?.contract_version==='otp-booking-intake-v1'&&
 ['persisted','duplicate_replay'].includes(e.status)&&/^BOOK-[A-Z0-9-]{6,70}$/.test(e.booking_reference??'');
}
export function installReview(getSelection){
 const q=s=>document.querySelector(s),dlg=q('#realization-review'),form=q('#review-form'),mode=q('#review-mode'),result=q('#review-receipt'),submit=q('#review-send');
 const config=document.querySelector('meta[name="otp-realization-intake"]')?.content;
 const sandbox=config==='isolated'&&['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 const connected=config==='otp-site'&&location.origin==='https://www.onlytrueperspective.tech';
 const enabled=sandbox||connected;
 let selection=null,lastFingerprint='',token='',busy=false,finished=false;
 function route(){
  const starter=canRecommendStarter(selection,form.elements.small.checked);
  const t=starter?'Likely fit: $199 Starter Website. OTP confirms scope.':'Custom quote. OTP reviews scope first; no price is set.';
  q('#review-route').textContent=t;q('#review-static-route').textContent=t;
 }
 function addFact(t,v){if(!v)return;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=t;dd.textContent=v;q('#review-facts').append(dt,dd)}
 q('#build-project').onclick=()=>{
  const next=getSelection();if(!next)return; if(busy)return;
  const sig=JSON.stringify(next);if(!selection||JSON.stringify(selection)!==sig){form.reset();finished=false;lastFingerprint='';token='';}
  selection=next;noteStep('build_click');
  const {brief:b,dir:d,origin,palette}=next;
  q('#review-title').textContent=b.businessName||'Make it real.';q('#review-direction').textContent=d.name;
  q('#review-art').src=next.previewImage;q('#review-art').alt=d.name+' illustrative preview';
  q('#review-preview').style.setProperty('--rr-bg',hex(palette?.[0])||'#17161a');q('#review-preview').style.setProperty('--rr-accent',hex(palette?.[1])||'#d2aa73');
  q('#review-source').textContent=origin?'Inspired by '+origin.title+' · '+origin.tag:'Illustrative direction · '+d.reference.title+' reference';
  q('#review-idea').textContent=b.idea;q('#review-facts').replaceChildren();
  addFact('Goal',b.goal);addFact('Audience',b.audience);addFact('Features',join(b.features,460));addFact('Suggested pages',join(b.pages,270));addFact('Design',[b.style,b.material,next.typography,palette?.join(' / ')].filter(Boolean).join(' · '));addFact('Preview size',next.device==='phone'?'Mobile':'Desktop');
  q('#review-scope-label').hidden=!canRecommendStarter(next,true);
  form.hidden=!enabled||finished;q('#review-static-route').hidden=enabled;
  mode.textContent=sandbox?'Isolated test. Use an example.test email. No client is contacted and no payment is collected.':connected?'Share your contact details so OTP can respond. No payment is collected.':'Private design review only. Contact fields and sending are disabled. Your idea hasn’t been sent anywhere.';
  submit.textContent=sandbox?'Submit test inquiry':'Send my project inquiry';
  if(!finished)result.textContent='';
  route();dlg.showModal();q('#review-title').focus();
 };
 q('#review-back').onclick=()=>{if(!busy)dlg.close()};dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});dlg.addEventListener('close',()=>q('#build-project').focus({preventScroll:true}));
 form.elements.small.onchange=route;
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!enabled||busy||finished||!selection)return;
  const c={name:form.elements.name.value.trim(),email:form.elements.email.value.trim(),consent:form.elements.consent.checked,small:form.elements.small.checked};
  if(!c.name||!c.email||!c.consent){result.textContent='Add a name and email, then confirm OTP can contact you.';return;}
  if(sandbox&&!/@example\.test$/i.test(c.email)){result.textContent='Use an example.test email in this isolated test.';return;}
  const fp=JSON.stringify(c);if(lastFingerprint!==fp){token='WEB-'+crypto.randomUUID();lastFingerprint=fp;}
  busy=true;submit.disabled=true;q('#review-back').disabled=true;result.textContent='Sending the project brief…';
  try{
   const resp=await fetch('/api/bookings/submit',{method:'POST',credentials:'same-origin',redirect:'error',headers:{'Content-Type':'application/json',Accept:'application/json','Idempotency-Key':token},body:JSON.stringify(buildInquiry(selection,c,token)),signal:AbortSignal.timeout(10000)});
   const data=await resp.json();
   if(!resp.ok||!hasReceipt(data))throw new Error('unverified');
   finished=true;noteStep('inquiry_complete');form.reset();form.hidden=true;
   result.textContent=(sandbox?'Test inquiry verified. Reference: ':'Inquiry received. Reference: ')+data.writerEvidence.booking_reference;
  }catch{result.textContent='Could not verify receipt. Retry with the same details to avoid a duplicate.';}
  finally{busy=false;submit.disabled=false;q('#review-back').disabled=false;}
 });
}
