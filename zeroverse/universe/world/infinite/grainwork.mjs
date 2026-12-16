import * as T from '../../ascension/vendor/three.module.min.js';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const finish={oak:['Oiled oak',0xc78655],walnut:['Walnut',0x70412d],ink:['Ink ash',0x302b2b]};
const heights={counter:['Counter',65],bar:['Bar',75]};
let f='oak',h='counter',render=null,angle=.55;
function ui(){
 all('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.finish===f)));
 all('[data-height]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.height===h)));
 $('#state').textContent=finish[f][0]+' · '+heights[h][0]+' · '+heights[h][1]+' cm';
 render?.();
}
function route(){
 const hash=location.hash.slice(1),target=['configure','materials','care'].includes(hash)?hash:'configure';
 all('[data-page]').forEach(el=>el.hidden=el.id!==target);
 all('nav a').forEach(a=>a.hash==='#'+target?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(target==='configure')render?.();
}
window.addEventListener('hashchange',route);route();
all('[data-finish]').forEach(b=>b.onclick=()=>{f=b.dataset.finish;ui()});
all('[data-height]').forEach(b=>b.onclick=()=>{h=b.dataset.height;ui()});
try{
 const box=$('.viewer'),renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'}),camera=new T.PerspectiveCamera(33,1,.1,40),scene=new T.Scene(),stool=new T.Group();
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.3));renderer.setClearColor(0xceae93);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 box.append(renderer.domElement);renderer.domElement.setAttribute('aria-label','Rotatable 3D model');
 scene.add(stool,new T.HemisphereLight(0xfff2df,0x594e49,2.35));
 const key=new T.DirectionalLight(0xffe5c5,3.4);key.position.set(-2,4,3);scene.add(key);
 const rim=new T.DirectionalLight(0xd7e5ff,1.3);rim.position.set(3,2,-3);scene.add(rim);
 const cloth=document.createElement('canvas');cloth.width=196;cloth.height=512;const c=cloth.getContext('2d');c.fillStyle='#e4d7c7';c.fillRect(0,0,196,512);
 for(let i=0;i<152;i++){const x=i*1.31;c.strokeStyle=i%4?'#a58771a0':'#faf0e2';c.lineWidth=i%5?.45:1.55;c.beginPath();c.moveTo(x,-12);c.bezierCurveTo(x+Math.sin(i)*16,170,x+12*Math.sin(i*.69),329,x+3,530);c.stroke();}
 const texture=new T.CanvasTexture(cloth);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const m=new T.MeshStandardMaterial({color:finish.oak[1],roughness:.41,map:texture});
 const cap=new T.LatheGeometry([[0,0],[.414,0],[.448,.019],[.46,.04],[.46,.085],[.45,.104],[.428,.116],[0,.116]].map(([x,y])=>new T.Vector2(x,y)),56);
 const seat=new T.Mesh(cap,m);stool.add(seat);
 const leggeo=new T.CylinderGeometry(.046,.032,1,16), bracegeo=new T.CylinderGeometry(.027,.027,1,14), axis=new T.Vector3(0,1,0);
 const legs=Array.from({length:3},()=>{const l=new T.Mesh(leggeo,m);stool.add(l);return l});
 const rests=Array.from({length:3},()=>{const l=new T.Mesh(bracegeo,m);stool.add(l);return l});
 const shadeCanvas=document.createElement('canvas');shadeCanvas.width=96;shadeCanvas.height=96;const g=shadeCanvas.getContext('2d'),r=g.createRadialGradient(48,48,2,48,48,46);r.addColorStop(0,'#4631278c');r.addColorStop(1,'#46312700');g.fillStyle=r;g.fillRect(0,0,96,96);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.9,1.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.006;scene.add(shadow);
 function rod(o,a,b){const v=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.y=v.length();o.quaternion.setFromUnitVectors(axis,v.normalize());}
 render=()=>{
  const w=box.clientWidth,l=box.clientHeight;if(!w||!l)return;
  renderer.setSize(w,l,false);camera.aspect=w/l;camera.updateProjectionMatrix();
  const size=h==='bar'?1.73:1.47;seat.position.y=size;m.color.set(finish[f][1]);m.roughness=f==='ink'?.5:.38;
  const joints=[];
  legs.forEach((leg,i)=>{const t=Math.PI*2*i/3+.2,a=new T.Vector3(.47*Math.cos(t),.013,.47*Math.sin(t)),b=new T.Vector3(.30*Math.cos(t),size,.30*Math.sin(t));rod(leg,a,b);joints.push(a.clone().lerp(b,.34))});
  rests.forEach((rodModel,i)=>rod(rodModel,joints[i],joints[(i+1)%3]));
  stool.rotation.y=angle;camera.position.set(2.65,2.22,3.85);camera.lookAt(0,.95,0);renderer.render(scene,camera);box.dataset.render='yes';
 };
 $('#spin').hidden=false;$('#spin').onclick=()=>{angle+=Math.PI/4;render()};let drag=null;
 renderer.domElement.addEventListener('pointerdown',e=>{drag=e.clientX;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(drag===null)return;angle+=(e.clientX-drag)*.013;drag=e.clientX;render()});
 for(const t of ['pointerup','pointercancel'])renderer.domElement.addEventListener(t,()=>{drag=null;});
 renderer.domElement.addEventListener('webglcontextlost',()=>{delete box.dataset.render;renderer.domElement.hidden=true;$('#spin').hidden=true;render=null});
 new ResizeObserver(()=>render?.()).observe(box);ui();
}catch{const c=$('.viewer canvas');c?.remove();}
