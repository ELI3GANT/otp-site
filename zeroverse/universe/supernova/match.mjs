import {createBrief as base, samplePalette, getDirection, asText, exampleIdeas} from '../creation/match.mjs';
export {samplePalette,getDirection,asText,exampleIdeas};
export function createBrief(input){
 const footwear=/\b(footwear|sneakers?|running shoes?|shoe brand|shoe soles?)\b/i.test(input.idea);
 const ranked=matchCapabilities(input), lead=ranked[0], family={OUTSOLE:'fashion',APEX:'auto',GRAINWORK:'general','Contour House':'architecture',NOCTILUCA:'general',FieldFlow:'tech',UMAMI:'food',AFTERFORM:'fashion',OTHERWORLD:'general'};
 const brief=base(input,footwear?'fashion':lead&&(lead.subject||lead.purpose>=3)?family[lead.title]:undefined);
 if(footwear){
  brief.idea=String(input.idea).replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,500);
  brief.direction='fashion';brief.industry='Footwear';brief.match.label='Footwear';brief.pages=['Collection','Materials','Fit'];brief.reference={title:'OUTSOLE',url:'world/supernova/outsole/index.html'};
  const features=brief.features.filter(x=>x!=='Collection and commerce scope');brief.features=['Product assembly or material exploration','Fit and purchase pathway',...features].slice(0,7);
 }
 if(ranked.length)brief.capabilityMatches=ranked.slice(0,3);
 if(!footwear&&lead?.subject&&['GRAINWORK','NOCTILUCA'].includes(lead.title)){
  const furniture=lead.title==='GRAINWORK';
  brief.industry=brief.match.label=furniture?'Furniture and product design':'Fragrance and beauty';
  brief.pages=furniture?['Studio','Finishes','Specifications']:['Campaign','Scent notes','Film'];
  brief.serviceCategory='Custom website';
  brief.features=[furniture?'Interactive finish comparison':'Cinematic product reveal',...brief.features].slice(0,7);
 }
 return brief;
}

// A bounded rubric on public OTP examples, not a generative model.
const capabilities=[
 ['OUTSOLE','world/supernova/outsole/index.html',['footwear','sneakers?','sho(es?|e soles?)'],['size guide','fit','material','layers','exploded','product configurator'],'material layers and product fit'],
 ['APEX','world/builder/apex/index.html',['automotive','dealership','car showroom','performance car'],['configurator','trim','wheels','paint','headlights'],'product configuration and 3D inspection'],
 ['GRAINWORK','world/builder/grainwork/index.html',['furniture','woodwork','stools?','cabinetry','timber'],['finishes','joinery','assembly','wood grain','height'],'finish comparison and assembly storytelling'],
 ['Contour House','world/contour.html',['architecture','architectural','floor plans?','residential design'],['floor plans?','walkthrough','terrace','site brief'],'walkthroughs and floor plans'],
 ['NOCTILUCA','world/builder/noctiluca/index.html',['fragrance','perfume','cologne','eau de parfum'],['scent notes','film','cinematic','ritual','product launch'],'scroll-led film and product discovery'],
 ['FieldFlow','world/systems-fieldflow.html',['dispatch','workflow','scheduling tool','service requests?','dashboard','internal tool'],['tracking','appointments','assignment','queue','statuses'],'working queues and status changes'],
 ['UMAMI','world/builder/umami/index.html',['restaurants?','dining','izakaya','food service'],['reservations?','book a table','menu','private dining'],'menu discovery and reservation flow'],
 ['AFTERFORM','world/builder/afterform/index.html',['fashion','streetwear','clothing','capsule collection'],['lookbook','product drop','shop','collections?'],'collection storytelling and an example shop'],
 ['OTHERWORLD','world/infinite/otherworld.html',['exhibitions?','galler(y|ies)','generative art','museum'],['interactive artwork','live art','exhibition','archive'],'interactive artwork and exhibition navigation']
];
const includesPhrase=(input,pattern)=>new RegExp('(?:^|[^a-z0-9])(?:'+pattern+')(?:$|[^a-z0-9])','i').test(input);
export function matchCapabilities({idea='',goal='',audience=''}={}){
 const clean=String(idea).toLowerCase().replace(/\b(?:not|without|no)\s+(?:a\s+)?[a-z]+(?:\s+[a-z]+)?/g,' ').slice(0,500);
 const signals=clean+' '+String(audience).slice(0,90);
 const list=capabilities.map(([title,url,identity,use,reason])=>{
  const subject=identity.filter(pattern=>includesPhrase(clean,pattern)).length;
  const purpose=use.filter(pattern=>includesPhrase(signals,pattern)).length;
  const goalBonus=(goal==='book'&&title==='UMAMI')||(goal==='shop'&&title==='AFTERFORM')||(goal==='demo'&&title==='FieldFlow')?1:0;
  return {title,url,reason,score:Math.min(2,subject)*5+Math.min(4,purpose)*2+goalBonus,subject,purpose};
 }).filter(x=>x.subject||x.purpose>=2);
 return list.sort((a,b)=>b.score-a.score||b.purpose-a.purpose||b.subject-a.subject);
}
