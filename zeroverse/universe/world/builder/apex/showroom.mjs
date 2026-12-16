import * as T from '../../../ascension/vendor/three.module.min.js';
const stage=document.querySelector('#stage');
let renderer;
try { renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'}); } catch { /* Accessible SVG fallback remains visible. */ }
if(renderer) launch(renderer);
function launch(r){
const scene=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.1,120), car=new T.Group();scene.add(car);
r.setPixelRatio(Math.min(devicePixelRatio,1.65));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.21;r.outputColorSpace=T.SRGBColorSpace;
r.domElement.setAttribute('aria-hidden','true');stage.prepend(r.domElement);
const mat=(c,p={})=>new T.MeshStandardMaterial({color:c,roughness:.35,metalness:.28,...p});
const body=new T.MeshPhysicalMaterial({color:'#adc366',roughness:.27,metalness:.36,clearcoat:.92,clearcoatRoughness:.18,side:T.DoubleSide});
const trim=mat('#343d39',{side:T.DoubleSide}), black=mat('#101611',{roughness:.67}), tire=mat('#181a17',{roughness:.9,metalness:.05}), rim=mat('#c7c0a0',{roughness:.3,metalness:.6});
const brake=mat('#484b48',{roughness:.5}), caliper=mat('#e3f471'), glass=mat('#273b49',{roughness:.15,metalness:.44,side:T.DoubleSide});
const lamp=mat('#d9fff0',{emissive:'#c4fff0',emissiveIntensity:1.8}), tail=mat('#fd5142',{emissive:'#ff2913',emissiveIntensity:.75});
const logo=mat('#d9ec9e'), groundY=.006;
function add(g,m,x=0,y=0,z=0,root=car){const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o}
const block=(w,h,d,m,x=0,y=0,z=0,root=car)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,root);
function shell(rows,m){
 const corners=[[-1,0],[-1,.37],[-.97,.72],[-.89,.86],[-.66,.97],[0,1],[.66,.97],[.89,.86],[.97,.72],[1,.37],[1,0],[.8,-.02],[-.8,-.02]], p=[],ix=[],n=corners.length;
 for(const [x,w,y0,y1] of rows)for(const [z,y] of corners)p.push(x,y0+(y1-y0)*y,w*z);
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){let a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+j,d=(i+1)*n+(j+1)%n;ix.push(a,c,b,b,c,d)};
 for(let i=1;i<n-1;i++){ix.push(0,i,i+1);const j=(rows.length-1)*n;ix.push(j,j+i+1,j+i)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return add(g,m);
}
// Wide shoulder ahead of both wheel centers, clipped nose and low rising rear deck.
shell([[-2.53,.71,.25,.48],[-2.44,.93,.21,.57],[-2.23,1.04,.30,.69],[-1.92,1.11,.43,.77],[-1.57,1.15,.51,.85],[-1.27,1.11,.44,.82],[-.96,1.05,.29,.77],[-.47,.99,.21,.77],[.05,1.00,.22,.79],[.55,1.07,.27,.80],[.89,1.13,.35,.89],[1.30,1.16,.49,.95],[1.60,1.15,.48,.96],[1.96,1.10,.34,.87],[2.24,.98,.27,.74],[2.44,.86,.28,.65],[2.51,.78,.34,.58]],body);
shell([[-1.03,.82,.74,.80],[-.80,.82,.74,1.00],[-.46,.73,.76,1.27],[-.13,.68,.76,1.36],[.26,.66,.76,1.36],[.62,.71,.76,1.28],[.85,.74,.78,1.05],[1.09,.83,.81,.91]],glass);
shell([[-.57,.69,1.20,1.25],[-.34,.64,1.29,1.32],[-.08,.60,1.34,1.38],[.26,.60,1.34,1.39],[.46,.62,1.30,1.35],[.61,.67,1.23,1.29]],trim);
shell([[-2.58,.76,.197,.216],[-2.46,.99,.196,.23],[-2.20,1.06,.197,.26],[-2.05,1.04,.215,.25]],trim);
block(.10,.38,1.54,black,-2.47,.36,0);block(.19,.12,1.18,black,2.41,.45,0);
for(const s of [-1,1]){
 block(1.56,.11,.09,trim,.06,.24,s*1.024);
 const duct=block(.5,.263,.06,black,.72,.58,s*1.069);duct.rotation.y=s*.195;duct.rotation.z=.20;
 const h=block(.34,.036,.31,lamp,-2.26,.62,s*.79);h.rotation.y=s*.31;h.rotation.z=.13;
 block(.028,.041,.52,tail,2.514,.575,s*.53);
 block(.095,.34,.105,trim,2.05,1.025,s*.59);
 block(.12,.15,.06,trim,2.31,.29,s*.62);
 const stem=block(.14,.05,.23,trim,-.54,.87,s*.92);stem.rotation.y=s*.28;
 block(.28,.092,.172,body,-.54,.91,s*1.04);
 for(let v=0;v<5;v++){const vent=block(.043,.014,.47,trim,1.33+v*.085,.948,s*.44);vent.rotation.y=s*.18}
}
// Recessed parallel brake ducts, tow eye and rear diffuser vanes furnish the close pass.
for(let side of [-1,1]){
 const ductM=mat('#181916',{roughness:.79});
 for(let v=0;v<5;v++){const slat=block(.035,.024,.24,trim,-2.528,.318+v*.037,side*.43);slat.rotation.y=side*.11;}
 for(let v=0;v<4;v++){const vane=block(.33,.099,.024,ductM,2.34,.229,side*(.25+v*.143));vane.rotation.y=side*.11;}
 const DRL=block(.22,.018,.06,lamp,-2.37,.576,side*.87);DRL.rotation.y=side*.49;
 const stem=block(.30,.032,.038,trim,1.06,.394,side*1.111);stem.rotation.z=side*.15;
}
const tow=add(new T.TorusGeometry(.056,.014,9,22),mat('#dd3e2d',{roughness:.29}),-2.553,.304,.46);tow.rotation.y=Math.PI*.5;
const wing=block(.43,.036,2.08,trim,2.12,1.211,0);wing.rotation.z=-.09;
for(let s of [-1,1])block(.34,.13,.026,trim,2.12,1.19,s*1.04);
const cylinder=(a,b,h,n,m,x,y,z)=>{let o=add(new T.CylinderGeometry(a,b,h,n),m,x,y,z);o.rotation.x=Math.PI/2;return o};
for(const [x,z] of [[-1.58,1.04],[-1.58,-1.04],[1.45,1.045],[1.45,-1.045]]){
 let s=Math.sign(z);cylinder(.46,.46,.293,40,tire,x,.461,z);cylinder(.35,.35,.044,40,black,x,.461,z+s*.157);
 const outer=add(new T.TorusGeometry(.337,.017,12,42),rim,x,.461,z+s*.182);
 cylinder(.226,.226,.035,28,brake,x,.461,z+s*.170);
 block(.089,.151,.043,caliper,x-.16,.50,z+s*.181);
 for(let i=0;i<10;i++){let a=i*Math.PI/5;const spoke=block(.265,.027,.035,rim,x+.163*Math.cos(a),.461+.163*Math.sin(a),z+s*.194);spoke.rotation.z=a+.12}
 cylinder(.072,.071,.029,32,rim,x,.461,z+s*.22);
 for(let i=0;i<5;i++){let a=i*2*Math.PI/5;const nut=cylinder(.008,.008,.008,8,black,x+.045*Math.cos(a),.461+.045*Math.sin(a),z+s*.237);nut.rotation.z=a}
}
const mark=block(.12,.009,.075,logo,-1.87,.770,0);mark.rotation.y=.29;
const shade=new T.CanvasTexture(makeFade());
function makeFade(){const b=document.createElement('canvas');b.width=b.height=128;const c=b.getContext('2d'),g=c.createRadialGradient(64,64,7,64,64,63);g.addColorStop(0,'rgba(0,0,0,.9)');g.addColorStop(.48,'rgba(0,0,0,.63)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,128,128);return b}
const shadow=add(new T.PlaneGeometry(6.4,3.25),new T.MeshBasicMaterial({transparent:true,map:shade,depthWrite:false}),0,.012,0,scene);shadow.rotation.x=-Math.PI/2;
const apron=add(new T.CircleGeometry(4.1,100),mat('#262c26',{roughness:.77,metalness:.16}),0,groundY,0,scene);apron.rotation.x=-Math.PI/2;
for(const [rad,color] of [[4.02,'#7e845f'],[3.72,'#5a644b']]){const ring=add(new T.RingGeometry(rad,rad+.012,120),new T.MeshBasicMaterial({color,transparent:true,opacity:.77,side:T.DoubleSide}),0,.009,0,scene);ring.rotation.x=-Math.PI/2}
for(let i=0;i<18;i++){const a=i*Math.PI/9;const q=block(.16,.0019,.011,logo,Math.cos(a)*4.041,.013,Math.sin(a)*4.041,scene);q.rotation.y=-a}
scene.add(new T.HemisphereLight('#e6f1ff','#5e6844',2.26));
const directional=(col,i,x,y,z)=>{const l=new T.DirectionalLight(col,i);l.position.set(x,y,z);scene.add(l)};
directional('#fff1c8',3.7,-4,8,3);directional('#a7d5ff',3.6,4,5,-3);directional('#ffe1ac',.64,4,2,6);
const headlights=[];for(let s of [-1,1]){const l=new T.PointLight('#dcffdf',1.5,4,1.7);l.position.set(-2.58,.47,s*.66);scene.add(l);headlights.push(l)}
const views={hero:[-7,3.05,7.0],profile:[-.3,2.35,10.1],rear:[6.8,2.45,6.6],cockpit:[-3.15,6.35,4.85]}, end=new T.Vector3(...views.hero);
camera.position.copy(end);const focus=new T.Vector3(0,.56,0);let raf=0,interpolation=false,connected=true,drag=null;
const rail=document.querySelector('.driveRail'), driveLabel=document.querySelector('#drive-label');
const travel=new T.CatmullRomCurve3([[-5.65,1.64,4.9],[-7.6,3.23,7.9],[-1.25,2.31,9.3],[6.65,2.5,6.9],[8.02,3.35,5.58]].map(p=>new T.Vector3(...p)),false,'centripetal');
const travelAim=new T.CatmullRomCurve3([[-.46,.55,0],[0,.62,0],[.23,.59,0],[.48,.61,0],[.66,.77,0]].map(p=>new T.Vector3(...p)),false,'centripetal');
let touring=true,tourPosition=0,tourGoal=0,tourChapter=-1;
const tourOpts=['01 / THE APPROACH','02 / THE SILHOUETTE','03 / THE EXIT'];
const m=matchMedia('(prefers-reduced-motion: reduce)');
function draw(){raf=0;if(!connected)return;
if(touring&&!m.matches){tourPosition=T.MathUtils.lerp(tourPosition,tourGoal,.20);if(Math.abs(tourPosition-tourGoal)<.0007)tourPosition=tourGoal;travel.getPoint(tourPosition,camera.position);travelAim.getPoint(tourPosition,focus);stage.style.setProperty('--drive-position',(tourPosition*100).toFixed(2)+'%');const chapter=tourPosition<.35?0:tourPosition<.70?1:2;if(chapter!==tourChapter){driveLabel.textContent=tourOpts[chapter];tourChapter=chapter}if(tourPosition!==tourGoal)frame();}
if(interpolation&&!touring){camera.position.lerp(end,.13);if(camera.position.distanceToSquared(end)<.0003){camera.position.copy(end);interpolation=false}}camera.lookAt(focus);r.render(scene,camera);if(interpolation&&!touring) frame();}
function frame(){if(!raf)raf=requestAnimationFrame(draw)}
function syncTravel(){if(!touring||m.matches)return;const box=rail.getBoundingClientRect();const room=Math.max(1,box.height-stage.clientHeight);tourGoal=T.MathUtils.clamp(-box.top/room,0,1);frame();}
function changeAngle(name){touring=name==='tour';interpolation=false;if(touring){if(m.matches){camera.position.set(...views.hero);focus.set(0,.56,0);frame()}else syncTravel();return;}focus.set(0,.56,0);end.set(...views[name]);if(m.matches)camera.position.copy(end);else interpolation=true;frame();}
window.addEventListener('scroll',syncTravel,{passive:true});m.addEventListener('change',()=>{if(touring)changeAngle('tour')});
for(const b of document.querySelectorAll('[data-angle]')){b.disabled=false;b.onclick=()=>{for(const el of document.querySelectorAll('[data-angle]'))el.setAttribute('aria-pressed',el===b);changeAngle(b.dataset.angle)}}
function spec(){const x=window.apexSpec();body.color.set(x.paint[1]);trim.color.set(x.trim[1]);trim.roughness=x.trim[0]==='Raw carbon'?.71:x.trim[0]==='Titanium'?.25:.42;trim.metalness=x.trim[0]==='Titanium'?.75:.28;rim.color.set(x.wheel[1]);lamp.emissiveIntensity=x.lamp?1.8:0;lamp.color.set(x.lamp?'#d9fff0':'#43554d');headlights.forEach(l=>l.visible=x.lamp);frame()}
document.addEventListener('apexspec',spec);
function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.fov=w<520?50:34;camera.updateProjectionMatrix();r.setSize(w,h,false);syncTravel();frame()}
new ResizeObserver(resize).observe(stage);
stage.classList.add('ready');document.querySelector('#mode').textContent='LIVE 3D / SCROLL OR DRAG';resize();spec();
r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();connected=false;r.domElement.hidden=true;stage.classList.remove('ready');document.querySelector('#mode').textContent='ILLUSTRATED PROFILE';for(const b of document.querySelectorAll('[data-angle]'))b.disabled=true});
r.domElement.addEventListener('webglcontextrestored',()=>{connected=true;r.domElement.hidden=false;stage.classList.add('ready');document.querySelector('#mode').textContent='LIVE 3D / SCROLL OR DRAG';for(const b of document.querySelectorAll('[data-angle]'))b.disabled=false;resize();spec()});
r.domElement.addEventListener('pointerdown',e=>{if(e.button!==0)return;touring=false;drag={id:e.pointerId,x:e.clientX,cur:camera.position.clone()};r.domElement.setPointerCapture(e.pointerId);interpolation=false});
r.domElement.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;let a=(e.clientX-drag.x)*.008;camera.position.copy(drag.cur).applyAxisAngle(new T.Vector3(0,1,0),-a);for(const b of document.querySelectorAll('[data-angle]'))b.setAttribute('aria-pressed','false');frame()});
for(let evt of ['pointerup','pointercancel','lostpointercapture'])r.domElement.addEventListener(evt,()=>{drag=null});
}
