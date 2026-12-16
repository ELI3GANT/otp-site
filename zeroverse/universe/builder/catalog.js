(()=>{
const worlds=[
 ['noctiluca','NOCTILUCA','Fragrance atelier','builder/noctiluca/index.html','builder/noctiluca/hero.webp','fashion','#ce9e90'],
 ['grainwork','GRAINWORK','Made-to-order furniture','builder/grainwork/index.html','infinite/grainwork.svg','design','#fdc695'],
 ['apex','APEX','Performance vehicles','builder/apex/index.html','infinite/apex.svg','automotive','#f37149'],
 ['afterform','AFTERFORM','Independent streetwear','builder/afterform/index.html','infinite/afterform.svg','fashion','#d7f951'],
 ['umami','UMAMI','Japanese dining room','builder/umami/index.html','infinite/umami.svg','food','#ed9c72'],
 ['forma','FORMA','Architecture and plans','builder/forma/index.html','infinite/forma.svg','design','#8faff0'],
 ['otherworld','OTHERWORLD','Interactive art museum','infinite/otherworld.html','infinite/otherworld.svg','art','#d8b9fb'],
 ['tide-and-torque','Tide & Torque','Auto detailing','starter-tide-and-torque.html','starter-tide-and-torque-art.webp','automotive','#6ce0da'],
 ['bloom-room','Bloom Room','Floristry','starter-bloom-room.html','starter-bloom-room-art.webp','service','#fcb3ba'],
 ['first-light','First Light','Coffee shop','starter-first-light.html','starter-first-light-art.webp','food','#f8cc89'],
 ['fieldflow','FieldFlow','Dispatch software','systems-fieldflow.html','fieldflow.webp','tech','#80bad2'],
 ['contour-house','Contour House','Architecture','contour.html','contour.webp','design','#c0a79b'],
].map(([id,title,tag,link,art,group,tint])=>Object.freeze({id,title,tag,link,art,group,tint}));
let previous=[];try{previous=JSON.parse(sessionStorage.getItem('otp-world-builder-featureds')||'[]');if(!Array.isArray(previous))previous=[];}catch{}
const prior=new Set(previous);
function shuffled(list){const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
const feature=shuffled(worlds.filter(x=>!prior.has(x.id))).concat(shuffled(worlds.filter(x=>prior.has(x.id)))).slice(0,5);
try{sessionStorage.setItem('otp-world-builder-featureds',JSON.stringify(feature.map(x=>x.id)))}catch{}
window.OTP_WORLDS=Object.freeze(worlds);window.OTP_FEATURE=Object.freeze(feature);
})();
