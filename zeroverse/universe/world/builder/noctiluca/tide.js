(()=>{
const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], region=q('.tideline'), pin=q('.tideline-pin'), player=q('#tide-frame'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const chapters=[
 ['01 / BELOW THE SURFACE','Water<br> finds glass.','Scroll to move through the actual film, frame by frame. It moves back when you do.'],
 ['02 / THE BREAK','The tide<br> breaks.','Water pulls away from the glass and the bottle comes into view.'],
 ['03 / AFTER THE TIDE','The trace<br> remains.','The water settles. What’s left is the scent.']
];
let started=false,queued=false,index=-1,desired=0,ready=false;
function seek(){
 if(!ready||player.seeking||reduced.matches||Math.abs(player.currentTime-desired)<1/24)return;
 player.currentTime=desired;
}
function paint(){
 queued=false;if(reduced.matches){region.classList.remove('ready');return}
 const box=region.getBoundingClientRect(),top=parseFloat(getComputedStyle(pin).top)||0,height=Math.max(1,region.offsetHeight-pin.offsetHeight);
 if(box.bottom<0||box.top>innerHeight)return;
 const p=Math.max(0,Math.min(1,(top-box.top)/height));
 region.style.setProperty('--tide',p);
 const part=p<.31?0:p<.72?1:2;
 if(part!==index&&!navigator.connection?.saveData){index=part;const [n,title,desc]=chapters[part];q('#tide-index').textContent=n;q('#tide-title').innerHTML=title;q('#tide-copy').textContent=desc;}
 const frame=Math.max(0,Math.min(142,Math.round(p*142)));
 desired=frame/12;seek();
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
function showFrame(){
 if(reduced.matches||player.readyState<2)return;
 region.dataset.frame=String(Math.round(player.currentTime*12));
 region.classList.add('ready');
}
player.addEventListener('loadedmetadata',()=>{
 ready=true;schedule();
});
player.addEventListener('loadeddata',showFrame);
player.addEventListener('seeked',()=>{showFrame();seek()});
player.addEventListener('error',()=>{ready=false;region.classList.remove('ready');q('#tide-copy').textContent='Scroll to discover the scent, or play the full film below.';});
function load(){
 if(started||reduced.matches||navigator.connection?.saveData)return;
 started=true;player.preload='auto';player.src='tide-scrub.mp4';player.load();
}
if('IntersectionObserver'in window){
 const watcher=new IntersectionObserver(entries=>{if(entries.some(v=>v.isIntersecting))load()},{rootMargin:'350px 0px'});
 watcher.observe(region);
}else load();
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener('change',()=>{if(!reduced.matches)load();else q('#tide-copy').textContent='Continue to the scent, or watch the original film below.';schedule()});
if(reduced.matches||navigator.connection?.saveData)q('#tide-copy').textContent='Continue to the scent, or watch the original film below.';
schedule();
const notes={rain:['Mineral rain.','Cold rain across dark stone, with a bright, metallic edge.','film-rain-hd.webp','Mineral rain on the glass bottle'],amber:['Black amber.','Soft resin and a low warmth, like amber seen through smoked glass.','film-break-hd.webp','Coastal spray breaks around the fragrance bottle'],cedar:['Cedar smoke.','Dry cedar and the faint smoke that remains after a flame goes out.','film-still-hd.webp','The bottle resting on stone as the spray settles']};const options=all('.scent-options button');
for(const button of options)button.addEventListener('click',()=>{const key=button.dataset.facet,[title,copy,image,alt]=notes[key];q('.scent-workbench').dataset.facet=key;for(const b of options)b.setAttribute('aria-pressed',String(b===button));q('#scent-name').textContent=title;q('#scent-copy').textContent=copy;q('#scent-frame').src=image;q('#scent-frame').alt=alt;});
})();
