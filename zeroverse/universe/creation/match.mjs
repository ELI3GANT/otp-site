const catalog={
 fashion:{name:'Fashion studio',label:'Campaign / Lookbook',code:'ATELIER', title:'A collection, not a catalog.',alternate:'Designed to be worn.',structure:['Lookbook','Collections','Story'],cta:'View the collection',result:'Explore an editorial landing with a collection path, product detail pages, and a clear shop handoff.',goal:'shop',palette:['#161312','#c6a87d','#f3ead9'],matches:['Editorial art direction','Collection layout','Commerce integration evaluation'],pattern:/\b(fashion|clothes|apparel|streetwear|garment|lookbook|clothing|boutique|couture|capsule|wardrobe|sneakers)\b/gi},
 food:{name:'Restaurant',label:'Hospitality / Menu',code:'TABLE',title:'Good food. A place to stay.',alternate:'Dinner starts here.',structure:['Menu','Visit','Reservations'],cta:'Explore the menu',result:'Lead with the menu and hours, then make reservations or pickup easy on a phone.',goal:'book',palette:['#241915','#e79b70','#fff0d9'],matches:['Menu architecture','Reservation handoff','Mobile location and hours'],pattern:/\b(restaurant|bakery|coffee|caf[eé]|food|menu|dine|bistro|dining|pasta|chef|sushi|pizza|food truck|catering|brunch|tacos|cocktails)\b/giu},
 auto:{name:'Automotive',label:'Service / Showroom',code:'MOTOR',title:'Make every detail count.',alternate:'A better finish.',structure:['Services','Builds','Contact'],cta:'See service options',result:'Show services and transformations, then route interest to a quote or booking flow.',goal:'quote',palette:['#101617','#76d6d4','#f0fbfb'],matches:['Showroom presentation','Before and after walkthrough','Quote and booking scope'],pattern:/\b(automotive|detailing|car|cars|vehicle|mechanic|motors|motorsport|garage|auto|dealership|showroom|wrap)\b/gi},
 tech:{name:'Technology',label:'Software / Product',code:'VECTOR',title:'Explain the product in one breath.',alternate:'Make the complex feel simple.',structure:['Product','Workflow','FAQ'],cta:'View product workflow',result:'Show the problem and product workflow first, then introduce a scoped demo request.',goal:'demo',palette:['#101423','#9aa8ff','#ecf1ff'],matches:['Product story','Interactive system demo','Technical scope evaluation'],pattern:/\b(tech|startup|software|saas|platform|dashboard|app|application|automation|api|analytics|ai|ios|workflow|system|systems)\b/gi},
 architecture:{name:'Architecture studio',label:'Architecture / Selected work',code:'SECTION',title:'Space, shaped with intent.',alternate:'Drawn to the way we live.',structure:['Projects','Approach','Inquiries'],cta:'Study the projects',result:'Organize projects by typology, lead with photography and plan details, and make the first consultation straightforward.',goal:'learn',palette:['#262727','#dbbf97','#faf0dd'],matches:['Spatial portfolio','Project case studies','Consultation pathway'],pattern:/\b(architect|architects|architecture|architectural|interior design|built environment|floor plans|residential design)\b/gi},
 general:{name:'Custom concept',label:'Studio / Intro',code:'ORIGIN',title:'Make the first impression count.',alternate:'Start with what makes you different.',structure:['Overview','Work','Contact'],cta:'Explore the direction',result:'Start with an introduction, proof of work, and one clear path for visitors to get in touch.',goal:'learn',palette:['#171119','#d5a2c1','#f4eaf2'],matches:['Content architecture','Mobile website evaluation','Custom scope review'],pattern:/$a/g}
};
const goalLabels={shop:'Shop a collection',book:'Make a booking',quote:'Request a quote',demo:'Request a demo',learn:'Explore the work'};
const moodLabels={auto:'Match the idea',dark:'Dark and cinematic',light:'Light and editorial',bold:'High contrast'};
const allowedGoals=new Set(['auto',...Object.keys(goalLabels)]),allowedMoods=new Set(Object.keys(moodLabels));
const trim=(s,n)=>String(s||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
export function createBrief(input,preferredDirection){
 const idea=trim(input.idea,500),audience=trim(input.audience,90),mood=allowedMoods.has(input.mood)?input.mood:'auto';
 if(idea.length<3)throw new Error('Enter a project idea first.');
 let direction='general',win=0;
 for(const [k,c] of Object.entries(catalog)){
  const hits=[...idea.matchAll(c.pattern)].map(a=>a[0].toLowerCase());const n=new Set(hits).size;
  if(n>win){win=n; direction=k;}
 }
 if(typeof preferredDirection==='string'&&Object.hasOwn(catalog,preferredDirection))direction=preferredDirection;
 const refs={fashion:null,food:{title:'First Light',url:'world/starter-first-light.html'},auto:{title:'Tide & Torque',url:'world/starter-tide-and-torque.html'},architecture:{title:'Contour House',url:'world/contour.html'},tech:{title:'FieldFlow',url:'world/systems-fieldflow.html'}};
 const material=['glass','chrome','stone','organic'].includes(input.material)?input.material:({fashion:'organic',food:'organic',auto:'chrome',architecture:'stone',tech:'glass',general:'stone'})[direction];
 const typography=['editorial','modern'].includes(input.type)?input.type:({fashion:'editorial',food:'editorial',auto:'modern',architecture:'editorial',tech:'modern',general:'modern'})[direction];
 const color=idea.match(/\b(emerald|cobalt|burgundy|lavender|gold|ivory|orange|teal)\b/i)?.[0].toLowerCase()||null;
 const choice=allowedGoals.has(input.goal)?input.goal:'auto',c=catalog[direction],goal=choice==='auto'?c.goal:choice;
 const features=[];
 if(/\b(book|reservation|appointments?)\w*\b/i.test(idea)||goal==='book')features.push('Booking or reservation handoff');
 if(/\b(shop|store|collection|e-?commerce|checkout)\b/i.test(idea)||goal==='shop')features.push('Collection and commerce scope');
 if(/\b(app|system|dashboard|portal|automation|workflow|saas)\w*\b/i.test(idea)||goal==='demo')features.push('Custom application scope review');
 if(/\b(video|cinematic|motion|film)\w*\b/i.test(idea))features.push('Film or motion direction');
 if(/\b(photo|gallery|portfolio)\w*\b/i.test(idea)||goal==='learn')features.push('Portfolio or gallery layout');
 for(const [pattern,label] of [[/\b(scheduler|scheduling|availability|calendar)\b/i,'Scheduling and availability'],[/\b(client portal|account|login|member)\b/i,'Client access and sign-in evaluation'],[/\b(floor plans?|plan drawings?)\b/i,'Project plans and detail views'],[/\b(quote|estimate)\b/i,'Quote request path']])if(pattern.test(idea))features.push(label);
 if(goal==='quote'||!features.length)features.push('Clear website inquiry route');
 return {schema:'otp.project-brief.v1',status:'local-draft-not-submitted',idea,audience,businessName:trim(input.businessName,70),industry:c.name,material,typography,color,reference:refs[direction]||null,pages:[...c.structure],serviceCategory:direction==='tech'?'Custom digital project':direction==='general'?'Discovery and scope review':'Custom website',goal:goalLabels[goal],style:moodLabels[mood],direction,match:{label:c.name,principles:[...c.matches]},features,notes:c.result,founderReviewRequired:true};
}
export function getDirection(k){return catalog[k]||catalog.general}
export function samplePalette(brief,pick=0){
 const c=getDirection(brief.direction);const [a,base,d]=c.palette;const b=({emerald:'#67d7a4',cobalt:'#8cafff',burgundy:'#eb8fa5',lavender:'#c5acff',gold:'#f6ce84',ivory:'#f5e9d5',orange:'#ffad73',teal:'#69dace'})[brief.color]||base;
 if((brief.style==='Light and editorial')!==Boolean(pick%2))return [d,a,a];
 if(brief.style==='High contrast')return ['#090910',b,'#ffffff'];
 return [a,b,d];
}
export const exampleIdeas={
 fashion:'A luxury clothing website for a capsule collection. Include a lookbook and a shop.',
 food:'A neighborhood restaurant with a seasonal menu and table reservations.',
 auto:'An automotive detailing business that showcases before-and-after work and takes quote requests.',
 architecture:'An architecture studio specializing in residential design. Show project photography and floor plans.',
 tech:'A custom application for field teams with a scheduling dashboard, crew workflow and a client portal.'
};
export function asText(b,variant){
 return ['ONLYTRUEPERSPECTIVE — Project brief (unsent)', '', 'Idea: '+b.idea,...(b.businessName?['Business: '+b.businessName]:[]),'Material and type: '+b.material+' / '+b.typography,'Suggested pages: '+b.pages.join(', '), ...(b.audience?['Audience: '+b.audience]:[]), 'Suggested direction: '+b.match.label, 'Preferred style: '+b.style, 'Visitor goal: '+b.goal, 'Potential scope: '+b.features.join('; '), 'Selected route: '+(variant?'Alternate editorial direction':'Primary direction'), 'Notes: '+b.notes, '', 'This is a starting point. OTP reviews feasibility and pricing separately.'].join('\n');
}
