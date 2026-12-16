import {makeRealities as base,buildExport} from '../creation/realities.mjs';
export {buildExport};
const campaignRef={APEX:['world/builder/apex/index.html','velocity'],FORMA:['world/builder/forma/index.html','utopia'],OUTSOLE:['world/supernova/outsole/index.html','metamorphosis']};
const shoe={
 editorial:['THE FIELD NOTES','A shoe built from the ground up.',['#eee6d8','#973825','#29211a']],
 immersive:['THE ASSEMBLY','See how the layers meet.',['#2b2520','#ff8d6e','#eee0c8']],
 conversion:['FIND YOUR FIT','Pick a finish. Find your size.',['#efe9dc','#813228','#2f271c']]
};
export function makeRealities(b){
 let results=base(b);
 if(b.industry==='Footwear')results=results.map(v=>({...v,name:shoe[v.id][0],headline:shoe[v.id][1],palette:shoe[v.id][2],interaction:{key:'layers',items:['Woven upper','Sculpted foam','Graphite tread']},reference:{title:'OUTSOLE',url:campaignRef.OUTSOLE[0]}}));
 const craft=b.industry==='Furniture and product design', fragrance=b.industry==='Fragrance and beauty';
 if(craft||fragrance){
  const voice=craft?{editorial:['THE WORKSHOP','Tell the story in the grain.'],immersive:['THE JOINERY','Take the piece apart.'],conversion:['MAKE IT YOURS','Compare the finishes.']}:{editorial:['THE ATELIER','Lead with the ritual.'],immersive:['THE REVEAL','Let the film introduce the scent.'],conversion:['THE ACCORD','Help a visitor find their notes.']};
  results=results.map(x=>({...x,name:voice[x.id][0],headline:voice[x.id][1]}));
 }
 return results.map(x=>{
  const matched=b.capabilityMatches?.[x.recommended?0:x.id==='immersive'?1:2];
  if(matched)return {...x,reference:{title:matched.title,url:matched.url,reason:matched.reason,masterframe:campaignRef[matched.title]?.[1]}};
  const r=campaignRef[x.reference.title];return r?{...x,reference:{title:x.reference.title,url:r[0],masterframe:r[1]}}:x});
}
