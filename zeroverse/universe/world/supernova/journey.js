(()=>{
const script=document.currentScript, key=script.dataset.world;
const base=new URL('.',script.src), art=p=>new URL(p,base).href;
const journeys={
 apex:['01 / NIGHT TEST','Grip after dark.','Tour the R01 design study, then put your own paint and trim under the showroom lights.','Configure the R01','#stage','../../supernova/velocity.webp','chrome','#ff9b70','67% 54%'],
 outsole:['01 / COMPONENT STUDY','Built from the ground up.','See what each layer does. Then pull the shoe apart and try a different finish.','Explore the layers','#inspect','../../supernova/metamorphosis.webp','editorial','#ffa67f','58% center'],
 forma:['01 / SITE STUDY','A house shaped by the ravine.','Start with the forest threshold, then step inside and examine how the plan uses daylight.','Enter the space','#forma-space','../../supernova/utopia.webp','right','#f7dfaa','53% center'],
 afterform:['01 / THE DROP','Made to move.','Explore the collection by silhouette and build a mock bag from the first drop.','Shop the drop','#shop','../builder/afterform/afterform.svg','editorial','#d7f951'],
 umami:['01 / DINNER SERVICE','From the fire to the table.','Explore the kitchen’s menu and try the reservation flow without booking an actual table.','Explore the menu','#menu','../builder/umami/charcoal-crop.webp','center','#ffc095'],
 noctiluca:['01 / THE ATELIER','The darkness has notes.','From the bottle to the base notes, explore the fragrance and watch its original OTP film.','Discover the notes','#notes','../builder/noctiluca/hero.webp','editorial','#edb3a9'],
 grainwork:['01 / MATERIAL STUDY','A piece starts with the grain.','Compare wood and finishes, then configure a made-to-order piece.','See the materials','#materials','../infinite/grainwork.svg','right','#fdd79e'],
 otherworld:['01 / EXHIBITION','The room reacts to you.','Step into the generative work and change the piece without leaving the exhibition.','Enter the exhibition','#exhibition','../infinite/otherworld.svg','center','#ecd0fc'],
 'tide-and-torque':['01 / THE DETAIL','Proof in the reflections.','Compare detailing services and see what a focused, single-page booking journey can do.','Explore detailing','#services-1','../starter-tide-and-torque-art.webp','chrome','#93f0e0'],
 'bloom-room':['01 / IN SEASON','Flowers with a point of view.','Explore arrangements and see how a small florist can turn browsing into an inquiry.','Explore arrangements','#offerings','../starter-bloom-room-art.webp','editorial','#ffd4e2'],
 'first-light':['01 / FIRST POUR','Stay for another cup.','Find the coffee, see the space, and get to the essentials in one easy scroll.','See the menu','#offerings','../starter-first-light-art.webp','center','#ffdaab'],
 fieldflow:['01 / DISPATCH FLOOR','The workday in focus.','Try a live demo queue: search jobs, change their status and reset the fictional dispatch board.','Open the dispatch desk','#queue-desk','../fieldflow.webp','chrome','#a6d8ff'],
 'contour-house':['01 / THE PLAN','Find the shape of the project.','Explore the plans and see how a clear brief turns a visit into the start of a design conversation.','Explore the plans','#plans','../contour.webp','right','#f6d3ae']
};
const d=journeys[key], main=document.querySelector('main');if(!d||!main)return;
const [k,title,copy,label,href,image,style,accent,focus]=d;
if(window.self===window.top&&new URLSearchParams(location.search).get('from')==='studio'&&['apex','outsole','forma'].includes(key)){
 const trail=document.createElement('div');trail.className='tour-studio-trail';
 const back=document.createElement('a');back.textContent='← Back to Studio Nebula';back.href=new URLSearchParams(location.search).get('return')==='home'?'/?from=world&entry=studio-return#studio':new URL('../../supernova.html?from=world&entry=studio-return#studio',base).href;
 trail.append(back); document.body.prepend(trail);
}
const target=document.querySelector(href);
const chapter=document.createElement('section');chapter.className='tour-chapter';chapter.dataset.style=style;chapter.setAttribute('aria-labelledby','journey-scene-title');chapter.style.setProperty('--accent',accent);if(focus)chapter.style.setProperty('--focus',focus);
const imageNode=new Image();imageNode.className='tour-art';imageNode.alt='';imageNode.decoding='async';imageNode.loading='lazy';imageNode.src=art(image);imageNode.addEventListener('error',()=>imageNode.remove());
const content=document.createElement('div');content.className='tour-copy';
for(const [tag,text,klass] of [['p',k,'tour-kicker'],['h2',title,'tour-title'],['p',copy,'tour-description']]){const el=document.createElement(tag);el.className=klass;el.textContent=text;if(tag==='h2')el.id='journey-scene-title';content.append(el)}
if(target){const link=document.createElement('a');link.className='tour-cta';link.href=href;link.textContent=label;content.append(link);}
chapter.append(imageNode,content);
const direct=[...main.children].filter(el=>el.tagName!=='SCRIPT'&&el.tagName!=='STYLE');
const hero=direct.find(el=>el.matches('section,.hero,article'));
if(hero===target||hero?.contains(target))hero.before(chapter);
else if(hero)hero.after(chapter);
else main.prepend(chapter);
const bar=document.createElement('span');bar.className='tour-story-meter';bar.setAttribute('aria-hidden','true');bar.style.setProperty('--journey-accent',accent);document.body.append(bar);
let pending=false;const paint=()=>{pending=false;bar.style.setProperty('--journey-progress',Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))))};
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(paint)}},{passive:true});paint();
})();
