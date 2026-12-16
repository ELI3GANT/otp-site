(()=>{
const q=s=>document.querySelector(s), v=q('#original'), status=q('#playback');
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{
 if(entries.some(e=>!e.isIntersecting)&&!v.paused&&!document.fullscreenElement&&!v.webkitDisplayingFullscreen&&!document.pictureInPictureElement)v.pause()
},{threshold:.02}).observe(v);
function watch(jump){
 if(jump){q('#film').scrollIntoView({block:'start',behavior:'instant'});q('#screening-title').focus({preventScroll:true});}
 v.play().then(()=>{status.textContent='';}).catch(()=>{status.textContent='Use the play control on the film to start playback.';});
}
q('#watch').addEventListener('click',()=>watch(true));q('#watch-here').addEventListener('click',()=>watch(false));
const campaign=q('#campaign-request');
if(campaign&&window.parent!==window)campaign.addEventListener('click',event=>{
 event.preventDefault();window.parent.postMessage({type:'otp:noctiluca-brief'},window.location.origin);
});

})();
