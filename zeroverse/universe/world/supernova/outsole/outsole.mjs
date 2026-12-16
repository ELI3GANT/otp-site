import * as T from '../../../ascension/vendor/three.module.min.js';
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)], colors={bone:0xd8c7ab,clay:0xb66b56,carbon:0x4e534a};
let tone='bone', open=false, angle=-.19, draw=null;
all('[data-tone]').forEach(b=>b.onclick=()=>{tone=b.dataset.tone;all('[data-tone]').forEach(k=>k.setAttribute('aria-pressed',String(k===b)));draw?.()});
const bag=[];
function updateBag(){
 const host=q('#items');host.replaceChildren();
 bag.forEach((x,i)=>{const li=document.createElement('li'),btn=document.createElement('button');li.textContent=x.finish+' · US '+x.size+' ';btn.textContent='Remove';btn.type='button';btn.onclick=()=>{bag.splice(i,1);updateBag();q('#bag-close').focus()};li.append(btn);host.append(li)});
 q('#bag').textContent='Demo bag ('+bag.length+')';q('#total').textContent=bag.length?'Illustrative subtotal: $'+148*bag.length:'Your bag is empty.';
}
q('#add').onclick=()=>{const size=q('#size').value;if(!size){q('#status').textContent='Choose a sample size first.';q('#size').focus();return}bag.push({size,finish:tone});q('#status').textContent='Added '+tone+' in US '+size+' to the demo bag.';updateBag();};
q('#bag').onclick=()=>q('#cart').showModal();q('#bag-close').onclick=()=>q('#cart').close();updateBag();
try{
 const host=q('#viewer'),r=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'}),sc=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.1,20),shoe=new T.Group();
 r.setPixelRatio(Math.min(devicePixelRatio,1.3));r.setClearColor(0xd3c2ae);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.31;
 sc.add(shoe,new T.HemisphereLight(0xfff3da,0x78665a,2.2));
 const sun=new T.DirectionalLight(0xffdfbe,3.1);sun.position.set(-3,3,3);const bounce=new T.DirectionalLight(0xe0e9ff,1.18);bounce.position.set(3,2,-3);sc.add(sun,bounce);
 const mat=(color,roughness=.76)=>new T.MeshStandardMaterial({color,roughness});
 const outer=mat(colors.bone),foam=mat(0xe8d8ba,.54),rubber=mat(0x3b3831,.89),heel=mat(0xbd3f2d),lace=mat(0xeee0c3,.82);
 const fabric=document.createElement('canvas');fabric.width=fabric.height=96;const ctx=fabric.getContext('2d');ctx.fillStyle='#ded5bb';ctx.fillRect(0,0,96,96);for(let y=0;y<96;y+=4){for(let x=0;x<96;x+=4){ctx.fillStyle=(x+y)%8?'#8d806b66':'#fff0d777';ctx.fillRect(x+(y%8)/2,y,2,1);}}
 const tex=new T.CanvasTexture(fabric);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(10,4);outer.map=tex;
 const profile=[[-1.50,.08,.06],[-1.42,.24,.13],[-1.23,.32,.20],[-1.00,.34,.25],[-.72,.32,.28],[-.41,.28,.40],[-.14,.27,.55],[.17,.29,.67],[.43,.31,.60],[.69,.31,.47],[.91,.28,.51],[1.13,.23,.60],[1.32,.14,.54],[1.39,.04,.37]];
 function layer(m,lo,hi,wide){
  const v=[],uv=[],idx=[],n=28;
  for(let i=0;i<profile.length;i++){let [x,w,h]=profile[i];for(let j=0;j<=n;j++){const p=j/n*Math.PI*2;const y0=lo(x),y1=hi(x,h);v.push(x,y0+(y1-y0)*(.5+.5*Math.cos(p)),w*wide*Math.sin(p));uv.push(i/(profile.length-1),j/n);}}
  for(let i=1;i<profile.length;i++)for(let j=0;j<n;j++){const a=(i-1)*(n+1)+j,b=a+n+1;idx.push(a,b,a+1,b,b+1,a+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();m.side=T.DoubleSide;
  const o=new T.Mesh(g,m);return o;
 }
 const grUpper=new T.Group(),grMid=new T.Group(),grOut=new T.Group();
 grUpper.add(layer(outer,()=>.16,(_x,h)=>.22+h,1));grMid.add(layer(foam,x=>.012+Math.max(0,-1.1-x)*.14,x=>.19+.045*Math.max(0,x),1.12));grOut.add(layer(rubber,x=>-.095+Math.max(0,-1.1-x)*.13,()=>.043,1.11));shoe.add(grUpper,grMid,grOut);
 function tube(points,m,radius){return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),20,radius,7,false),m);}
 for(let i=0;i<5;i++){const x=-.49+i*.142,y=[.51,.57,.64,.75,.79][i];grUpper.add(tube([[x,y-.095,-.14],[x+.021,y+.016,0],[x+.048,y-.089,.14]],lace,.016));}
 grUpper.add(tube([[1.12,.66,-.03],[1.29,.92,-.025],[1.37,.90,0],[1.33,.71,.023]],heel,.031));
 for(let i=0;i<13;i++){const x=-1.3+i*.196;const m=new T.Mesh(new T.BoxGeometry(.128,.054,.45),rubber);m.rotation.y=(i%2?-.25:.25);m.position.set(x,-.073,0);grOut.add(m);}
 host.append(r.domElement);host.dataset.live='true';r.domElement.tabIndex=0;r.domElement.setAttribute('aria-label','Shoe model; use left and right arrow keys to orbit');
 q('#model-controls').hidden=false;q('#render-label').textContent='01 / LIVE 3D CONSTRUCTION STUDY';
 let dir=0,w=0,h=0,spread=0,tweenFrame=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function motion(next){cancelAnimationFrame(tweenFrame);const before=spread;if(reduced.matches){spread=next;draw?.();return;}let start;const step=t=>{start??=t;const p=Math.min(1,(t-start)/690),e=p*p*(3-2*p);spread=before+(next-before)*e;draw?.();if(p<1)tweenFrame=requestAnimationFrame(step)};tweenFrame=requestAnimationFrame(step);}
 draw=()=>{const x=host.clientWidth,y=host.clientHeight;if(!x||!y)return;if(x!==w||y!==h){w=x;h=y;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  outer.color.setHex(colors[tone]);grUpper.position.y=.49*spread;grMid.position.y=.03*spread;grOut.position.y=-.49*spread;shoe.rotation.y=angle;
  cam.position.set(.62,1.33+.21*spread,4.28);cam.lookAt(-.05,.24+.06*spread,0);r.render(sc,cam);
 };
 function turn(d){angle+=d;draw?.()};q('#left').onclick=()=>turn(-.33);q('#right').onclick=()=>turn(.33);q('#reset').onclick=()=>{angle=-.19;open=false;q('#explode').setAttribute('aria-pressed','false');motion(0)};
 q('#explode').onclick=e=>{open=!open;e.currentTarget.setAttribute('aria-pressed',String(open));motion(open?1:0);};
 r.domElement.onpointerdown=e=>{dir=e.clientX;r.domElement.setPointerCapture(e.pointerId)};r.domElement.onpointermove=e=>{if(!e.buttons)return;turn((e.clientX-dir)*.0105);dir=e.clientX};
 r.domElement.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-.28:.28)}};
 const renderScene=draw;
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(tweenFrame);dir=0;r.domElement.hidden=true;delete host.dataset.live;q('#model-controls').hidden=true;draw=null;});
 r.domElement.addEventListener('webglcontextrestored',()=>{spread=open?1:0;host.dataset.live='true';r.domElement.hidden=false;q('#model-controls').hidden=false;draw=renderScene;draw();});
 new ResizeObserver(()=>draw?.()).observe(host);draw();
}catch{q('canvas')?.remove();}
