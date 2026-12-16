(()=>{
const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=q('#ch-art'), route=all('[data-view]'), buttons=all('[data-ch]'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const views=[{e:[-14,8,-25],a:[0,1,2],l:'01 / UPPER RIDGE'},{e:[-10,3.3,-13],a:[0,1.9,1],l:'02 / RECESSED THRESHOLD'},{e:[12,2,-13],a:[1,1.6,4],l:'03 / LOWER TERRACE'}],mesh=[];
function box(x,y,z,w,h,d,c){let p=[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]];[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]].forEach((f,i)=>mesh.push([f.map(j=>p[j]),c[i===4?0:i%2?2:1]]))}
const stone=['#c2ae8b','#978975','#7b6a54'],roof=['#776f54','#574d39','#464232'],glass=['#bdbe9e','#6a7763','#3e5547'];
box(-20,-4,-5,37,1,44,['#96916f','#6c6c55','#515542']);box(-20,-3,0,26,1.45,39,['#a5a07a','#73765c','#676a53']);box(-20,-1.55,7,22,1.55,30,['#b4aa83','#928b69','#706a53']);
box(-7,-1.55,.2,13,1.55,8,stone);box(-7,0,0,13,.23,8.8,stone);box(-6.9,.24,7.05,12.8,2.9,1,stone);box(-7,.24,0,3.9,2.92,7.2,stone);box(-7.9,3.15,-.95,14.8,.37,10.55,roof);box(-3.06,.28,.52,8.95,2.66,.09,glass);
for(let i=0;i<9;i++)box(-3.15+i*1.10,.24,.29,.1,2.9,.33,roof);
box(-3.2,-1.48,-4.9,9.45,.16,4.92,stone);for(let i=0;i<7;i++)box(-7.6+i*.63,-1.53+i*.218,-2.6,.76,.22+i*.217,1.33,stone);
box(-6.91,.25,-.08,1.55,2.42,.085,roof);for(let i=0;i<7;i++)box(-3+i*1.1,-1.34,-4.68,.05,.58,.05,roof);
box(-3,-.8,-4.69,6.65,.05,.05,roof);
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function render(v){
const z=unit(sub(v.a,v.e)),x=unit(cross([0,1,0],z)),y=cross(z,x);
const bg='<defs><linearGradient id="ch-sky" x2="0%" y2="100%"><stop stop-color="#abb5a9"/><stop offset=".7" stop-color="#e5d3b1"/><stop offset="1" stop-color="#beaa87"/></linearGradient></defs><path d="M0 0H800V600H0Z" fill="url(#ch-sky)"/><circle cx="646" cy="108" r="42" fill="#f2d8ad"/><path d="M0 375 119 314 209 339 315 289 430 345 571 264 707 308 800 275V600H0Z" fill="#94947a"/><path d="M0 405 72 359 181 389 301 338 400 382 535 328 665 371 800 321V600H0Z" fill="#7c806b"/>';
const faces=mesh.map(([p,c])=>{const vtx=p.map(pt=>{const u=sub(pt,v.e);return [dot(x,u),dot(y,u),dot(z,u)]});if(vtx.some(pt=>pt[2]<.2))return null;return [vtx.reduce((a,pt)=>a+pt[2],0),'<polygon fill="'+c+'" stroke="#4f4c3b" stroke-width=".4" points="'+vtx.map(pt=>(400+pt[0]*520/pt[2]).toFixed(1)+','+(300-pt[1]*520/pt[2]).toFixed(1)).join(' ')+'"/>']}).filter(Boolean).sort((a,b)=>b[0]-a[0]);
svg.innerHTML=bg+faces.map(f=>f[1]).join('');
}
let active=-1,eye=views[0],frame=0,lock=0;
function select(i){if(active===i)return;active=i;const from=eye,to=views[i];q('#ch-plate').textContent=to.l;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));cancelAnimationFrame(frame);if(reduce.matches||from===to){eye=to;render(to);return}let start;function step(t){start??=t;const k=Math.min(1,(t-start)/480),e=k*k*(3-2*k);eye={e:from.e.map((pt,j)=>pt+(to.e[j]-pt)*e),a:from.a.map((pt,j)=>pt+(to.a[j]-pt)*e)};render(eye);if(k<1)frame=requestAnimationFrame(step)}frame=requestAnimationFrame(step)}
buttons.forEach((b,i)=>b.addEventListener('click',()=>{lock=performance.now()+700;select(i);route[i].scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'})}));
let queued=false;addEventListener('scroll',()=>{if(queued||performance.now()<lock)return;queued=true;requestAnimationFrame(()=>{queued=false;let i=0;route.forEach((c,j)=>{if(c.getBoundingClientRect().top<innerHeight*.62)i=j});select(i)})},{passive:true});select(0);
const plan=q('#plan');plan.insertAdjacentHTML('afterend','<svg id="ch-plan" viewBox="0 0 480 235" role="img"></svg>');
const sheets={ridge:['M67 50H394V190H67Z M67 120H225V50 M225 120H394 M312 120V190','M68 120H225V190H68Z','Ridge: lower living wing'],court:['M67 50H394V190H67Z M148 91H310V154H148Z M67 91H148 M310 154H394','M149 92H309V153H149Z','Courtyard: open central court'],annex:['M67 50H394V190H67Z M254 50V190 M67 126H254 M254 102H394','M255 103H394V190H255Z','Annex: separate guest wing']};
function blueprint(id){const [walls,fill,title]=sheets[id],el=q('#ch-plan');el.setAttribute('aria-label',title);el.innerHTML='<defs><pattern id="ch-grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#aaa18c" opacity=".45"/></pattern></defs><path d="M0 0H480V235H0Z" fill="url(#ch-grid)"/><path d="'+fill+'" fill="#ba9f72"/><path d="'+walls+'" fill="none" stroke="#3d3427" stroke-width="4"/><text x="66" y="214" fill="#3e3325" font-family="monospace" font-size="13">'+title+'</text>'}
all('[data-plan]').forEach(b=>b.addEventListener('click',()=>blueprint(b.dataset.plan)));blueprint('ridge');
})();
