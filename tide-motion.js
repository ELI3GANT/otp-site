const target=document.querySelector('#tide-selection');
const picks=[...document.querySelectorAll('.tide-pick')];
for(const pick of picks) pick.addEventListener('click',()=>{
 picks.forEach(p=>p.setAttribute('aria-pressed',String(p===pick)));
 target.textContent=pick.dataset.service;
 pick.childNodes[0].textContent='Selected ';
 for(const other of picks) if(other!==pick)other.childNodes[0].textContent='Select ';
 const box=target.closest('.tide-status');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)box.animate([{transform:'translateX(-4px)'},{transform:'translateX(0)'}],{duration:220,easing:'ease-out'});
});
