import * as T from './vendor/three.module.min.js';
import {emblemGeometry} from './mesh.mjs';
const slow=matchMedia('(prefers-reduced-motion: reduce)'), body=document.body, host=document.querySelector('.asc-canvas'), service=document.querySelector('#services');
const first=new URLSearchParams(location.search).get('view')!=='static'&&!slow.matches&&!navigator.connection?.saveData;
const m=(q)=>document.querySelector(q);
const xyz=(a,b,c)=>new T.Vector3(a,b,c);
const flat=(color,metalness=.35,roughness=.48)=> new T.MeshStandardMaterial({color,metalness,roughness});
const light=(color,intensity,distance,position)=>{const l=new T.PointLight(color,intensity,distance,2);l.position.set(...position);scene.add(l);return l};
let scene;
function illumination(){
 const w=256,h=128,data=new Float32Array(w*h*4), lobes=[
  [ .18,.31,.059,.10,22,[1,.84,.62] ],[ .44,.68,.07,.115,6,[.48,.68,1] ],
  [ .83,.42,.07,.04,14,[1,.96,.86] ],[.61,.20,.19,.02,7,[.78,.85,1]]];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,o=4*(y*w+x);data[o]=data[o+1]=data[o+2]=.055+(.035*Math.cos(v*6.28));
  for(const [a,b,fx,fy,m,col] of lobes){const dx=Math.min(Math.abs(a-u),1-Math.abs(a-u));const n=m*Math.exp(-((dx/fx)**4+((b-v)/fy)**4));for(let k=0;k<3;k++)data[o+k]+=n*col[k]}data[o+3]=1;
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t;
}
function beam(a,b,wx,wy,material,parent=scene){let d=xyz(...b).sub(xyz(...a));const o=new T.Mesh(new T.BoxGeometry(wx,wy,d.length()),material);o.position.copy(xyz(...a).addScaledVector(d,.5));o.quaternion.setFromUnitVectors(xyz(0,0,1),d.normalize());parent.add(o);return o;}
function part(geo,mat,x,y,z,parent=scene){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o;}
function striation(){
 const size=128,d=new Uint8Array(size*size*4);for(let i=0;i<size*size;i++){const y=i/size|0,x=i%size;const h=128+14*Math.sin(y*1.94)+5*Math.sin(x*.58+y*4.1)+3*Math.sin(y*.21);d[4*i]=d[4*i+1]=d[4*i+2]=h;d[4*i+3]=255;}
 const texture=new T.DataTexture(d,size,size);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(.62,.62);texture.needsUpdate=true;return texture;
}

function stoneMap(roughness){
 const w=256, data=new Uint8Array(w*w*4);
 const hash=(a,b)=>{let x=Math.imul(a^8479,15731)^Math.imul(b^3753,789221);x=Math.imul(x^(x>>>13),1376312589);return (x>>>0)/4294967295};
 const n=(x,y)=>{let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return T.MathUtils.lerp(T.MathUtils.lerp(hash(i,j),hash(i+1,j),a),T.MathUtils.lerp(hash(i,j+1),hash(i+1,j+1),a),b)};
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){let v=.41*n(x/39,y/28)+.24*n(x/8,y/8)+.18*n(x/3,y/3)+.17*hash(x,y);v=(roughness?114:149)+v*99;const k=4*(y*w+x);data[k]=data[k+1]=data[k+2]=v;data[k+3]=255}
 const texture=new T.DataTexture(data,w,w);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;return texture;
}
function softLight(position,width,color,opacity){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,249,230,.5)');g.addColorStop(.32,'rgba(255,241,226,.22)');g.addColorStop(1,'rgba(255,230,215,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const tex=new T.CanvasTexture(canvas);
 const o=new T.Sprite(new T.SpriteMaterial({map:tex,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));o.position.set(...position);o.scale.set(width,width,1);scene.add(o);
}
function batchStatic(){
 scene.updateMatrixWorld(true);
 const sets=new Map(), marked=[];
 for(const o of scene.children){if(o.isMesh&&!Array.isArray(o.material)){(sets.get(o.material)||sets.set(o.material,[]).get(o.material)).push(o);marked.push(o)}}
 for(const o of scene.children){if(!o.isGroup||Math.abs(o.position.x)>.001)continue;for(const b of o.children){if(b.isMesh&&!Array.isArray(b.material)){(sets.get(b.material)||sets.set(b.material,[]).get(b.material)).push(b);marked.push(b)}}}
 for(const [material,os] of sets){
  const arrays={position:[],normal:[],uv:[]};
  for(const o of os){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);for(const [k,a] of Object.entries(arrays))a.push(g.attributes[k].array);g.dispose()}
  const g=new T.BufferGeometry();
  for(const [k,ls] of Object.entries(arrays)){const arr=new Float32Array(ls.reduce((s,x)=>s+x.length,0));let j=0;for(const x of ls){arr.set(x,j);j+=x.length}g.setAttribute(k,new T.BufferAttribute(arr,k==='uv'?2:3))}
  scene.add(new T.Mesh(g,material));
 }
 marked.forEach(o=>{o.geometry.dispose();o.removeFromParent()});
}

async function init(){
 if(!first)return;
 let renderer;
 try{renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'default'});}catch(e){host.dataset.state='fallback';return;}
 const rings=await fetch('./ascension/emblem.json').then(r=>{if(!r.ok)throw new Error('mark');return r.json()});
 if(slow.matches)return;
 renderer.setClearColor(0x090c12,1);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.domElement.setAttribute('aria-hidden','true');host.prepend(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();body.classList.remove('asc-rendering');host.dataset.state='fallback';});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{resize();draw(true)});
 scene=new T.Scene();scene.background=new T.Color(0x0b0e14);scene.fog=new T.FogExp2(0x111621,.021);
 const pm=new T.PMREMGenerator(renderer), env=illumination(), reflected=pm.fromEquirectangular(env);scene.environment=reflected.texture;scene.environmentIntensity=.64;env.dispose();pm.dispose();
 const camera=new T.PerspectiveCamera(38,1,.2,150), gold=new T.MeshPhysicalMaterial({color:0xa77135,metalness:.86,roughness:.31,clearcoat:.2,envMapIntensity:1.04});
 const metal=new T.MeshPhysicalMaterial({color:0xc1a887,metalness:.97,roughness:.29,clearcoat:.30,clearcoatRoughness:.32,bumpMap:striation(),bumpScale:.006,envMapIntensity:1.16});
 const edge=new T.MeshPhysicalMaterial({color:0x75573b,metalness:.88,roughness:.36,clearcoat:.15});
 const graphite=flat(0x30333b,.54,.45), stone=flat(0x293039,.43,.59), seam=flat(0x555868,.85,.38), black=flat(0x141719,.55,.36);
 stone.map=stoneMap(false);stone.bumpMap=stone.map;stone.bumpScale=.082;graphite.roughnessMap=stoneMap(true);graphite.color.setHex(0x222a34);
 const hot=new T.MeshBasicMaterial({color:0xffd1a1}), low=new T.MeshBasicMaterial({color:0x857564}), blue=new T.MeshBasicMaterial({color:0x7e9aa6});
 const idol=new T.Group();idol.position.set(2.38,.33,-1.45);scene.add(idol);
 const sculpture=new T.Group();idol.add(sculpture);let sign=part(emblemGeometry(rings),[metal,edge],0,0,.08,sculpture);sign.name='Official silhouette extruded and beveled';
 const machinery=new T.Group();idol.add(machinery);
 part(new T.TorusGeometry(2.59,.091,10,104),graphite,0,0,-.58,machinery);
 part(new T.TorusGeometry(2.61,.019,6,104),hot,0,0,-.48,machinery);
 part(new T.TorusGeometry(2.76,.031,7,108),seam,0,0,-.75,machinery);
 part(new T.CylinderGeometry(2.49,2.58,.29,104),black,0,0,-.73,machinery).rotation.x=Math.PI/2;
 const plates=[];for(let i=0;i<8;i++){const arc=i*Math.PI/4+.055;
  const s=part(new T.TorusGeometry(2.81,.104,9,22,.685),gold,0,0,-.54,machinery); s.rotation.z=arc;plates.push([s,arc]);
  const d=part(new T.BoxGeometry(.09,.155,.095),hot,2.59*Math.cos(arc),2.59*Math.sin(arc),-.43,machinery);d.rotation.z=arc;
  const tip=part(new T.BoxGeometry(.19,.46,.34),graphite,2.99*Math.cos(arc-.055),2.99*Math.sin(arc-.055),-.65,machinery);tip.rotation.z=arc-Math.PI/2;
 }
 beam([2.38,-2.06,-1.9],[2.38,-3.04,-1.9],.59,.33,gold);
 part(new T.BoxGeometry(3.6,.19,2.1),black,2.38,-3.13,-1.8);
 part(new T.BoxGeometry(19,.38,77),stone,0,-3.25,6);
 part(new T.BoxGeometry(19,.3,74),graphite,0,5.82,6);
 for(const side of [-1,1]){
  const x=side*6.1;
  part(new T.BoxGeometry(.37,8.9,76),stone,x,-.07,5);
  beam([side*5.72,-2.79,-28],[side*5.72,-2.79,40],.045,.038,hot);
  beam([side*5.77,3.8,-27],[side*5.77,3.8,40],.038,.025,blue);
  beam([side*2.85,-3.052,-30],[side*2.85,-3.052,40],.017,.03,low);
  for(let k=0;k<12;k++){
   const z=-19+k*4.8;
   const w=side*5.58;
   part(new T.BoxGeometry(.44,8.9,.52),black,w,1.25,z);
   beam([w,-2.95,z+.3],[w+side*.13,4.6,z+.3],.025,.045,k%3===0?hot:seam);
   const panel=part(new T.BoxGeometry(.19,1.35,3.85),k%3===0?seam:graphite,side*5.62,.18,z+2.5);panel.rotation.z=-side*.19;
   beam([side*3.55,4.97,z],[side*5.51,3.48,z],.32,.28,seam);
  }
 }
 for(let x=-6;x<=6;x+=3)beam([x,-3.048,-29],[x,-3.048,42],.021,.012,black);
 for(let z=-25;z<41;z+=4.8)beam([-6,-3.044,z],[6,-3.044,z],.012,.021,black);
 // The two arch assemblies live on the camera track, not on a screen plane.
 for(const [i,z] of [-11,8.6,18.2,28.0].entries()){
  const g=new T.Group();g.position.z=z;scene.add(g); const x=i>1?5.72:5.35;
  for(const s of [-1,1]){
   beam([s*x,-2.98,0],[s*x,2.95,0],.52,.59,black,g);
   beam([s*x,2.95,0],[s*(x-1.5),4.72,0],.57,.63,gold,g);
   beam([s*x,-2.94,.34],[s*x,2.94,.34],.022,.024,low,g);
   beam([s*x,2.99,.34],[s*(x-1.5),4.78,.34],.029,.027,hot,g);
  }
  beam([-(x-1.5),4.72,0],[x-1.5,4.72,0],.53,.57,black,g);
  beam([-(x-1.5),4.79,.34],[x-1.5,4.79,.34],.026,.027,hot,g);
 }
 // Services arrival: three solid pylons carry the warm practicals and form a separate room on the same track.
 for(let i=0;i<3;i++){
   const z=13+i*2.85, x=4.05+i*.18,h=2.4+i*.2;
   const p=part(new T.BoxGeometry(.68,h,1.35),i===1?gold:graphite,x,-3.01+h/2,z);
   p.rotation.y=-.11;
   beam([x-.36,-2.68,z+.67],[x-.36,-3.01+h-.16,z+.67],.025,.027,hot);
   beam([x-.37,-3.026,z-1.64],[x-.37,-3.026,z+1.54],.025,.026,hot);
   if(i===1)light(0xed9a4c,31,9,[x-.3,-1.09,z+.25]);
 }
 const amb=new T.HemisphereLight(0xbcd8ff,0x584335,1.21);scene.add(amb);
 const key=light(0xffce97,127,22,[3,2.95,5.34]); const rim=light(0x88b6ff,115,19,[5.6,.25,-.23]);light(0xa3c8ff,165,34,[-2,1.78,23]);light(0xffbe7d,110,31,[2,3.05,15]);
 const fill=new T.DirectionalLight(0xd0dded,1.13);fill.position.set(-3,6,5);scene.add(fill);
 softLight([2.38,1.2,-1.96],8.6,0xffb76b,.28);softLight([4.16,.55,13.25],4.8,0xeb9e51,.26);softLight([-4.2,1.1,8.5],5,0x6296ba,.16);
 batchStatic();
 const points=new Float32Array(144*3);let rand=25131;const next=()=>((rand=(Math.imul(rand,1664525)+1013904223)>>>0)/4294967296);
 for(let j=0;j<144;j++)points.set([(next()-.5)*10,-2.65+next()*6,-18+next()*50],j*3);
 const dustG=new T.BufferGeometry();dustG.setAttribute('position',new T.BufferAttribute(points,3));scene.add(new T.Points(dustG,new T.PointsMaterial({color:0xdfcbb7,transparent:true,opacity:.22,size:.022,sizeAttenuation:true,depthWrite:false})));
 let w=0,h=0,target=0,progress=0,prev=0,req=0,pause=false,drawn=false,began=performance.now(),until=began+3650;
 const vecs=(a)=>a.map(v=>xyz(...v));
 const desktop=new T.CatmullRomCurve3(vecs([[-.32,.59,8.35],[-.16,.55,10.2],[.22,.59,15.7],[.75,.72,22.3],[-.10,.97,28.5]]));
 const mobile=new T.CatmullRomCurve3(vecs([[1.37,-1.59,10.2],[1.29,-1.42,11.8],[.64,-.91,15.7],[.53,-.56,21.9],[-.25,-.42,27.8]]));
 const looks=new T.CatmullRomCurve3(vecs([[.11,.32,-1.4],[-.06,.25,-1.45],[.05,.30,4.9],[.52,.47,11.5],[.48,.62,16.5]]));
 const mobileLook=new T.CatmullRomCurve3(vecs([[2.22,-2.49,-1.45],[1.92,-1.97,-1.45],[1.15,-.58,4], [1.55,-.28,10.25],[1.65,-.39,17.0]]));
 const arrive=()=> Math.min(1000,service.offsetTop);
 function resize(){w=innerWidth;h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,w<760?1:1.28));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<760?48:40;camera.updateProjectionMatrix();recheck();}
 function recheck(){const pos=scrollY;target=T.MathUtils.clamp(pos/Math.max(1,arrive()),0,1);const within=pos<service.offsetTop+Math.min(innerHeight*.48,410);
  const enabled=within&&!slow.matches&&!document.body.classList.contains('static')&&!renderer.getContext().isContextLost();body.classList.toggle('asc-rendering',enabled);if(enabled){if(!drawn)draw(true);else queue()}
 }
 function queue(){if(!req)req=requestAnimationFrame(t=>{req=0;draw(false,t)})}
 function draw(immediate=false,t=performance.now()){
  if(!body.classList.contains('asc-rendering')||document.hidden)return;
  const d=immediate?1:prev?1-Math.exp(-(t-prev)/68):1;prev=t;drawn=true;
  progress+= (target-progress)*d;if(Math.abs(target-progress)<.002)progress=target;
  const track=w<760?mobile:desktop, look=w<760?mobileLook:looks, path=T.MathUtils.clamp(progress,0,1);
  camera.position.copy(track.getPointAt(path));camera.lookAt(look.getPoint(path));
  const settle=pause?1:T.MathUtils.smootherstep((t-began)/2450,.13,1);
  sculpture.position.z=-.29+(settle*.29);
  sculpture.rotation.y=(.31*(1-settle))-.096+(path*.14);
  sculpture.rotation.x=(.11*(1-settle))-.022;
  for(const [s,a] of plates){const gap=(1-settle)*.24;s.position.x=gap*Math.cos(a+.33);s.position.y=gap*Math.sin(a+.33);s.position.z=-.54+.17*(1-settle);}
  key.intensity=105+44*settle;rim.intensity=118-30*settle;
  renderer.render(scene,camera);
  host.dataset.progress=path.toFixed(3);
  host.dataset.camera=camera.position.toArray().map(x=>x.toFixed(2)).join(',');
  host.dataset.triangles=String(renderer.info.render.triangles);
  host.dataset.calls=String(renderer.info.render.calls);
  if((!pause&&t<until&&path<.9)||progress!==target)queue();
 }
 host.dataset.state='ready';host.dataset.emblemVertices=String(sign.geometry.attributes.position.count);
 window.addEventListener('resize',resize,{passive:true});
 window.addEventListener('scroll',recheck,{passive:true});
 document.addEventListener('visibilitychange',()=>{prev=0;if(!document.hidden)recheck()});
 slow.addEventListener('change',recheck);
 m('#freeze')?.addEventListener('click',()=>{pause=m('#freeze').getAttribute('aria-pressed')==='true';recheck()});
 resize();
}
init().catch(()=>{host.dataset.state='fallback';document.body.classList.remove('asc-rendering')});
