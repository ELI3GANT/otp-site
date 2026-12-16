(() => {
 const films={
  noctiluca:['NOCTILUCA','FICTIONAL FRAGRANCE CAMPAIGN · 0:15','The full 1080 × 1920 cut, with its original stereo sound. A fictional fragrance campaign by OTP.','world/builder/noctiluca/film-hd.mp4','supernova/noctiluca-screening-poster.webp','portrait'],
  filament:['FILAMENT','OTP FLAGSHIP · 0:18','The full 18-second edit in its archive preview resolution. An original OTP studio film.','supernova/archive-filament.mp4','../assets/filament.webp','portrait'],
  spectral:['SPECTRAL','MOTION STUDY / V2 PREVIEW · 0:10','The longer V2 preview of this original OTP motion study.','supernova/archive-spectral-v2.mp4','../assets/spectral.webp','portrait'],
  floivation:['FLOIVATION','CLIENT WORK / EXCERPT · 0:05','A short excerpt from real OTP client work.','../assets/floivation.mp4','../assets/work-floivation.webp','landscape']
 };
 const $=s=>document.querySelector(s),video=$('#screen-film'),screen=$('#screen'),status=$('#film-status');
 const links=[...document.querySelectorAll('[data-film]')];
 const fromHome=new URLSearchParams(location.search).get('from')==='home';
 if(fromHome) {
  for(const link of document.querySelectorAll('[data-studio-back]')) link.href='/?from=archive&entry=studio-return#studio';
  for(const link of links) link.href='?film='+link.dataset.film+'&from=home';
 }
 let current='noctiluca';
 function select(id,play=false){
  if(!Object.hasOwn(films,id))id='noctiluca';
  const [title,kind,note,src,poster,shape]=films[id];
  if(current!==id){video.pause();video.muted=true;video.src=src;video.poster=poster;video.load();}
  current=id;document.body.dataset.screeningFilm=id;screen.dataset.shape=shape;screen.style.setProperty('--still','url("'+new URL(poster,location.href).href+'")');
  video.setAttribute('aria-label',title+' film');$('#film-kind').textContent=kind;$('#film-title').textContent=title;$('#film-note').textContent=note;$('#film-file').href=src;
  links.forEach(a=>a.dataset.film===id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  status.textContent='';
  if(play)video.play().catch(e=>{if(current===id&&e.name!=='AbortError')status.textContent='Press play in the player or use Open video.';});
 }
 for(const link of links)link.addEventListener('click',e=>{
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const id=link.dataset.film;history.replaceState(null,'','?film='+id+(fromHome?'&from=home':''));select(id,true);
  if(matchMedia('(max-width:730px)').matches)screen.scrollIntoView({block:'start',behavior:'instant'});
 });
 video.addEventListener('error',()=>{status.textContent='This film couldn’t play here. Try the Open video link.';});
 select(new URLSearchParams(location.search).get('film'));
 const setSkyState=()=>{document.body.toggleAttribute('data-sky-paused',document.hidden);};
 document.addEventListener('visibilitychange',setSkyState);
 setSkyState();

})();
