const names={
 auto:['ELEGANCE','VELOCITY','PRECISION'],
 fashion:['ATELIER','MOTION STUDY','DROP DAY'],
 food:['THE TABLE','CHEF’S COUNTER','TAKE A SEAT'],
 architecture:['THE MONOGRAPH','SECTION STUDY','PROJECT DESK'],
 tech:['THE PRODUCT','CONTROL ROOM','FAST TRACK'],
 general:['THE STORY','THE STUDIO','THE NEXT STEP']
};
const headlines={
 auto:['Finish worth looking closer.','See what changes in the light.','Get the right finish for your car.'],
 fashion:['A collection with a point of view.','Move through the collection.','An easier way to shop the drop.'],
 food:['A seat worth slowing down for.','Go behind the menu.','Find your next table.'],
 architecture:['Space with a point of view.','See how the space comes together.','Start with the right project brief.'],
 tech:['A clearer story for complex tools.','Put the workflow in motion.','Find the right product path.'],
 general:['Make a memorable first impression.','Show what makes this different.','Make the next step obvious.']
};
const inspect={
 auto:{key:'paint',items:['Satin graphite','Liquid silver','Track red'],label:'Inspect paint finishes'},
 fashion:{key:'material',items:['Draped cotton','Nylon shell','Raw denim'],label:'Try collection materials'},
 food:{key:'ingredient',items:['Citrus','Smoked miso','Roasted sesame'],label:'Explore ingredients'},
 architecture:{key:'study',items:['Site approach','Daylight','Interior circulation'],label:'Explore spatial studies'},
 tech:{key:'workflow',items:['Intake','Operations','Reporting'],label:'Explore the workflow'},
 general:{key:'demo',items:['First impression','Core feature','Next step'],label:'Explore key details'}
};
const palette={
 auto:[['#eae6db','#785839','#191611'],['#0d1519','#79e4df','#effcfc'],['#eff4f3','#226753','#152921']],
 fashion:[['#eee6d7','#8f4832','#201713'],['#1a151a','#dffe55','#f7faf2'],['#f9f4f7','#7b375e','#302035']],
 food:[['#f0e5d2','#954432','#271a15'],['#291c15','#f3ac5e','#fff1d8'],['#fbf1e1','#9b4f20','#312719']],
 architecture:[['#ede9dd','#785f43','#232018'],['#121a29','#91c2ff','#e8f3ff'],['#eef3f5','#27566a','#172b35']],
 tech:[['#e9ebf7','#4633a0','#251d47'],['#151728','#7e99ff','#e9edff'],['#eff6ff','#235f9f','#112f46']],
 general:[['#efe8dc','#886447','#2d231c'],['#171623','#d499e8','#f3edf6'],['#eef6f4','#17665f','#193a38']]
};
const catalog={auto:{title:'APEX',url:'world/infinite/apex.html'},fashion:{title:'AFTERFORM',url:'world/infinite/afterform.html'},food:{title:'UMAMI',url:'world/infinite/umami.html'},architecture:{title:'FORMA',url:'world/infinite/forma.html'},tech:{title:'FieldFlow',url:'world/systems-fieldflow.html'},general:{title:'OTHERWORLD',url:'world/infinite/otherworld.html'}};
const families=['editorial','immersive','conversion'];
const descriptions=['Editorial storytelling with a full-bleed feature and a focused reading path.','Large interactive stage with controls for exploring different details.','Task-first layout with a clear next step and a guided workflow sample.'];
export function makeRealities(b){
 const key=names[b.direction]?b.direction:'general';
 const found=(b.features??[]).join(' ').toLowerCase(),asked=b.idea.toLowerCase();
 const topPriority=/earliest|reservation|book|quotation|quote|schedule|inquir/.test(found)?'conversion':/showcase|immersive|interactive|walkthrough|explore/.test(asked)?'immersive':'editorial';
 return families.map((layout,k)=>{
  const highlight=(b.features??[])[0]||b.goal;
  return {id:layout,name:names[key][k],headline:headlines[key][k],layout,description:descriptions[k],recommended:layout===topPriority,highlight,interaction:inspect[key],palette:palette[key][k],reference:catalog[key],type:k===0?'Editorial serif':k===1?'Wide display':'Modern sans'};
 });
}
export function buildExport(b,d,overrides={}){
 return {...b,projectState:'local-draft-not-submitted',selectedReality:d.id,creativeDirection:d.name,interaction:d.interaction.key,reference:d.reference,preferences:{palette:overrides.palette??d.palette,typography:overrides.typography||d.type,material:b.material},hypothesis:'parameterized direction; neither a commissioned design nor a submitted inquiry'};
}
