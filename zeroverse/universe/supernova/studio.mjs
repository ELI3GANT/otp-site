const q=s=>document.querySelector(s);
const archive=Object.freeze([
 ['SPECTRAL','../assets/spectral.mp4','../assets/spectral.webp','Original OTP studio experiment.'],
 ['FILAMENT','../assets/filament.mp4','../assets/filament.webp','Original OTP studio experiment.'],
 ['NOCTILUCA','world/builder/noctiluca/film-hd.mp4','world/builder/noctiluca/galaxy-poster.webp','Complete 15-second fictional fragrance campaign. No retail product.'],
 ['FLOIVATION','../assets/floivation.mp4','../assets/work-floivation.webp','Real OTP client project excerpt.']
]);
const archives=q('#nova-archive'), player=q('#nova-player'), open=q('#nova-archive-open');
function markup(tag,v){const s=document.createElement(tag);if(v)s.textContent=v;return s;}
archives.querySelector('[data-nova-close]').onclick=()=>archives.close();
archives.addEventListener('close',()=>{player.pause();open.focus({preventScroll:true});});
open.onclick=()=>{if(!archives.open)archives.showModal();q('#nova-archive-title').focus({preventScroll:true});};
for(const [name,src,poster,note] of archive){
 const b=markup('button',name);b.type='button';b.setAttribute('aria-pressed','false');
 b.onclick=()=>{player.pause();player.src=src;player.poster=poster;player.load();[...q('#nova-archive-controls').children].forEach(el=>el.setAttribute('aria-pressed',String(el===b)));q('#nova-film-desc').textContent=name+' · '+note+' Press play to watch.';};
 q('#nova-archive-controls').append(b);
}
