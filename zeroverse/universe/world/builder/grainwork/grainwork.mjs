import * as T from '../../../ascension/vendor/three.module.min.js';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const finish={oak:['Oiled oak',0xc78655],walnut:['Walnut',0x70412d],ink:['Ink ash',0x302b2b]};
const heights={counter:['Counter',65],bar:['Bar',75]};
let f='oak',h='counter',room='day',render=null,angle=.55;
function ui(){
 all('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.finish===f)));
 all('[data-height]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.height===h)));
 all('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===room)));
 $('#finish-note').textContent=finishCopy[f];
 $('#state').textContent=finish[f][0]+' · '+heights[h][0]+' · '+heights[h][1]+' cm';
 render?.();
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const story=$('.workshop-story'), stage=$('.viewer'), beats=all('[data-beat]');
const finishCopy={oak:'Honey-toned oak, with long growth rings and a low sheen.',walnut:'Deep brown with fine striations and warmer shadows under evening light.',ink:'An ebonized ash look with a charcoal surface that still shows the grain.'};
const sceneLabels={form:'01 / THE TURN STOOL',join:'02 / SEAT, LEGS & STRETCHERS',material:'03 / FINISH STUDY',fit:'04 / COUNTER OR BAR'};
let pose=0,manual=null,progress=0,scrollQueued=false,chapter='form';
function scrollScene(){
 scrollQueued=false;
 const center=innerHeight*(innerWidth<=730?.77:.52);let active=beats[0];
 for(const b of beats)if(b.getBoundingClientRect().top<center)active=b;
 chapter=active.dataset.beat;const bounds=beats[1].getBoundingClientRect(),lead=bounds.height*.18;
 const enter=Math.max(0,Math.min(1,(center-bounds.top+lead)/(lead*2)));
 const exit=Math.max(0,Math.min(1,(center-bounds.bottom+lead)/(lead*2)));
 pose=reduced.matches?0:enter*(1-exit);progress=reduced.matches?0:Math.max(0,Math.min(1,(center-story.getBoundingClientRect().top)/Math.max(1,story.offsetHeight)));
 stage.dataset.beat=chapter;$('#scene-label').textContent=sceneLabels[chapter];
 const navID=chapter==='material'?'materials':chapter==='fit'?'care':'configure';
 all('nav a').forEach(a=>a.hash==='#'+navID?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 syncExplode();render?.();
}
function syncExplode(){const on=manual??(pose>.52);const b=$('#explode');b.setAttribute('aria-pressed',String(on));b.textContent=on?'Assemble stool':'Separate parts';}
function requestScene(){if(!scrollQueued){scrollQueued=true;requestAnimationFrame(scrollScene)}}
window.addEventListener('scroll',requestScene,{passive:true});window.addEventListener('resize',requestScene,{passive:true});reduced.addEventListener('change',requestScene);
$('#explode').onclick=()=>{manual=!(manual??(pose>.52));syncExplode();render?.();};
requestScene();
all('[data-finish]').forEach(b=>b.onclick=()=>{f=b.dataset.finish;ui()});
all('[data-height]').forEach(b=>b.onclick=()=>{h=b.dataset.height;ui()});
all('[data-room]').forEach(b=>b.onclick=()=>{room=b.dataset.room;ui()});
try{
 const box=$('.viewer'),renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'}),camera=new T.PerspectiveCamera(33,1,.1,40),scene=new T.Scene(),stool=new T.Group();
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.3));renderer.setClearColor(0xceae93);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 box.append(renderer.domElement);renderer.domElement.setAttribute('aria-label','Rotatable 3D model');
 const fill=new T.HemisphereLight(0xfff2df,0x594e49,2.35);scene.add(stool,fill);
 scene.fog=new T.FogExp2(0xc9ab94,.21);
 const floor=new T.Mesh(new T.PlaneGeometry(85,85),new T.MeshStandardMaterial({color:0xbc9b7a,roughness:.79}));floor.rotation.x=-Math.PI/2;scene.add(floor);
 const key=new T.DirectionalLight(0xffe5c5,3.4);key.position.set(-2,4,3);scene.add(key);
 const rim=new T.DirectionalLight(0xd7e5ff,1.3);rim.position.set(3,2,-3);scene.add(rim);
 const cloth=document.createElement('canvas');cloth.width=196;cloth.height=512;const c=cloth.getContext('2d');c.fillStyle='#e4d7c7';c.fillRect(0,0,196,512);
 for(let i=0;i<152;i++){const x=i*1.31;c.strokeStyle=i%4?'#a58771a0':'#faf0e2';c.lineWidth=i%5?.45:1.55;c.beginPath();c.moveTo(x,-12);c.bezierCurveTo(x+Math.sin(i)*16,170,x+12*Math.sin(i*.69),329,x+3,530);c.stroke();}
 const texture=new T.CanvasTexture(cloth);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const m=new T.MeshStandardMaterial({color:finish.oak[1],roughness:.41,map:texture});
 const cap=new T.LatheGeometry([[0,0],[.414,0],[.448,.019],[.46,.04],[.46,.085],[.45,.104],[.428,.116],[0,.116]].map(([x,y])=>new T.Vector2(x,y)),56);
 const pos=cap.attributes.position,uv=cap.attributes.uv,normal=cap.attributes.normal;
 for(let i=0;i<uv.count;i++)if(Math.abs(normal.getY(i))>.96)uv.setXY(i,.5+pos.getX(i)*.98,.5+pos.getZ(i)*.98);
 uv.needsUpdate=true;
 const seat=new T.Mesh(cap,m);stool.add(seat);
 const leggeo=new T.CylinderGeometry(.046,.032,1,16), bracegeo=new T.CylinderGeometry(.027,.027,1,14), axis=new T.Vector3(0,1,0);
 const legs=Array.from({length:3},()=>{const l=new T.Mesh(leggeo,m);stool.add(l);return l});
 const rests=Array.from({length:3},()=>{const l=new T.Mesh(bracegeo,m);stool.add(l);return l});
 const shadeCanvas=document.createElement('canvas');shadeCanvas.width=96;shadeCanvas.height=96;const g=shadeCanvas.getContext('2d'),r=g.createRadialGradient(48,48,2,48,48,46);r.addColorStop(0,'#4631278c');r.addColorStop(1,'#46312700');g.fillStyle=r;g.fillRect(0,0,96,96);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.9,1.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.006;scene.add(shadow);
 function rod(o,a,b){const v=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.y=v.length();o.quaternion.setFromUnitVectors(axis,v.normalize());}
 let lastW=0,lastH=0;
 render=()=>{
  const w=box.clientWidth,l=box.clientHeight;if(!w||!l)return;const boxRect=box.getBoundingClientRect();if(boxRect.bottom<0||boxRect.top>innerHeight)return;
  if(lastW!==w||lastH!==l){lastW=w;lastH=l;renderer.setSize(w,l,false);camera.aspect=w/l;camera.updateProjectionMatrix();}
  const size=h==='bar'?1.73:1.47;const blend=manual===null?pose:Number(manual);box.dataset.assembly=blend.toFixed(2);seat.position.y=size+.32*blend;m.color.set(finish[f][1]);m.roughness=f==='ink'?.5:.38;
  const joints=[];
  legs.forEach((leg,i)=>{const t=Math.PI*2*i/3+.2,a=new T.Vector3((.47+.32*blend)*Math.cos(t),.013,(.47+.32*blend)*Math.sin(t)),b=new T.Vector3((.30+.32*blend)*Math.cos(t),size-.13*blend,(.30+.32*blend)*Math.sin(t));rod(leg,a,b);const jt=2*Math.PI*i/3+.2;joints.push(new T.Vector3((.412-.045*blend)*Math.cos(jt),size*.34-.15*blend,(.412-.045*blend)*Math.sin(jt)))});
  rests.forEach((rodModel,i)=>rod(rodModel,joints[i],joints[(i+1)%3]));
  const ambientTone=room==='day'?0xc9ab94:0x4d4552;renderer.setClearColor(ambientTone);scene.fog.color.setHex(ambientTone);floor.material.color.setHex(room==='day'?0xbc9b7a:0x5a4c59);key.color.setHex(room==='day'?0xffe5c5:0xffaa63);key.intensity=room==='day'?3.4:1.8;fill.intensity=room==='day'?2.35:.8;rim.intensity=room==='day'?1.3:2.2;stool.rotation.y=angle+progress*1.14;const distance=(1.075+.07*blend)*Math.max(1,1.06/Math.min(1,camera.aspect+.3));camera.position.set((2.36-.17*pose)*distance,(2.46-.35*progress)*distance,(3.46+.16*blend)*distance);camera.lookAt(0,.93+.14*blend,0);renderer.render(scene,camera);box.dataset.render='yes';
 };
 $('#spin').hidden=false;$('#explode').hidden=false;$('#spin').onclick=()=>{angle+=Math.PI/4;render()};let drag=null;
 renderer.domElement.addEventListener('pointerdown',e=>{drag=e.clientX;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(drag===null)return;angle+=(e.clientX-drag)*.013;drag=e.clientX;render()});
 for(const t of ['pointerup','pointercancel'])renderer.domElement.addEventListener(t,()=>{drag=null;});
 renderer.domElement.addEventListener('webglcontextlost',()=>{delete box.dataset.render;renderer.domElement.hidden=true;$('#spin').hidden=true;$('#explode').hidden=true;render=null});
 new ResizeObserver(()=>render?.()).observe(box);ui();
}catch{const c=$('.viewer canvas');c?.remove();}
