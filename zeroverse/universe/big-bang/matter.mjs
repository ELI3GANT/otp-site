import * as T from '../ascension/vendor/three.module.min.js';
import {glowMap} from '../infinite/kit.mjs';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const profiles={
 fashion:{word:'ATELIER',cross:'LOOKBOOK / COLLECTION / STORY',form:'ribbon'},
 food:{word:'TABLE',cross:'MENU / VISIT / RESERVATIONS',form:'orbital'},
 auto:{word:'MOTOR',cross:'SERVICES / BUILDS / QUOTE',form:'rail'},
 tech:{word:'VECTOR',cross:'PRODUCT / WORKFLOW / DEMO',form:'matrix'},
 general:{word:'ORIGIN',cross:'OVERVIEW / WORK / CONTACT',form:'matrix'}
};
const sat=(n)=>Math.max(0,Math.min(1,n));
export function makeMatter(){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,1,.1,90), group=new T.Group();
 scene.background=new T.Color(0x070610);scene.add(group);
 const k=new T.DirectionalLight(0xffd5e9,2.65);k.position.set(-2,4,6);scene.add(k,new T.HemisphereLight(0xbbb0ff,0x4a2659,1.50));
 const bloom=new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:0xc974b3,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 scene.add(bloom);bloom.position.set(2.4,.7,-4);bloom.scale.set(15,12,1);
 const seed=new T.Mesh(new T.OctahedronGeometry(.87,0), new T.MeshPhysicalMaterial({color:0xd4b4ee,metalness:.55,roughness:.26,emissive:0x6c2757,emissiveIntensity:.37,flatShading:true,clearcoat:.64}));
 const center=V(2.35,.75,0);seed.position.copy(center);scene.add(seed); 
 const shell=new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(1.10,1)),new T.LineBasicMaterial({color:0xd6abc5,transparent:true,opacity:.39}));seed.add(shell);
 const crown=new T.Group();crown.position.copy(center);scene.add(crown);
 const pulseMaterial=new T.MeshBasicMaterial({color:0xd6b0dd,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const wave=new T.Mesh(new T.RingGeometry(.93,1.0,78),pulseMaterial);crown.add(wave);wave.rotation.x=.21;wave.rotation.y=.15;
 const wire=new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:86},(_,i)=>{const a=i/86*6.283;return V(2.3*Math.cos(a),.89*Math.sin(a),0)})),new T.LineBasicMaterial({color:0xd496c6,transparent:true,opacity:.34}));crown.add(wire);wire.rotation.z=.34;

 const leafShape=new T.Shape();leafShape.moveTo(-.22,-.45);leafShape.lineTo(.20,-.33);leafShape.lineTo(.30,.49);leafShape.lineTo(-.17,.42);leafShape.closePath();const leaf=new T.ExtrudeGeometry(leafShape,{depth:.095,bevelEnabled:true,bevelSize:.026,bevelThickness:.018,bevelSegments:1,steps:1});
 const bits=[], discs=new T.CylinderGeometry(.35,.41,.11,12), box=new T.BoxGeometry(.43,.84,.18), gem=new T.OctahedronGeometry(.25,0), rail=new T.BoxGeometry(.63,.082,.12), quad=new T.PlaneGeometry(3.9,2.05);
 const surface=new T.MeshPhysicalMaterial({color:0xd2a3c2,metalness:.48,roughness:.32,clearcoat:.36});
 const ink=new T.MeshPhysicalMaterial({color:0x504970,metalness:.55,roughness:.27,emissive:0x2d3868,emissiveIntensity:.20});
 const glass=new T.MeshPhysicalMaterial({color:0xdcbbdc,metalness:.56,roughness:.29,clearcoat:.72});
 let rng=9387;const rnd=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 const dustPos=new Float32Array(495*3),dustOrigin=[];
 for(let i=0;i<495;i++){const p=V((rnd()-.5)*20,(rnd()-.5)*13,(rnd()-.5)*12);dustOrigin.push(p);dustPos.set(p.toArray(),i*3)}
 const dgeo=new T.BufferGeometry();dgeo.setAttribute('position',new T.BufferAttribute(dustPos,3).setUsage(T.DynamicDrawUsage));
 const dmat=new T.PointsMaterial({color:0xd694bc,size:.095,map:glowMap(),transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending});const dust=new T.Points(dgeo,dmat);dust.frustumCulled=false;scene.add(dust);
 for(let i=0;i<54;i++){
  const m=new T.Mesh(i%2?box:gem,i%3===0?glass:i%3===1?surface:ink);
  const scatter=V((rnd()-.5)*15,(rnd()-.5)*9,-9+rnd()*14);m.visible=false;group.add(m);bits.push({m,scatter});
 }
 const paneCanvas=document.createElement('canvas');paneCanvas.width=720;paneCanvas.height=384;
 const paneTex=new T.CanvasTexture(paneCanvas);paneTex.colorSpace=T.SRGBColorSpace;
 const main=new T.Mesh(quad,new T.MeshBasicMaterial({map:paneTex,side:T.DoubleSide,transparent:true,toneMapped:false}));main.position.copy(center).add(V(0,0,1.13));main.visible=false;group.add(main);
 let theme=profiles.general, begin=-1, settled=false;
 function build(detail,t){
  theme=profiles[detail.direction]||profiles.general;begin=t; settled=false;
  const [bg,accent,fg]=detail.palette??['#171119','#d5a2c1','#f4eaf2'];
  surface.color.set(accent);bloom.material.color.set(accent);dmat.color.set(accent);glass.color.set(fg);ink.color.set(bg);
  const c=paneCanvas.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,720,384);
  c.fillStyle=accent;c.fillRect(16,19,688,3);c.fillRect(17,324,687,2);c.font='600 19px monospace';c.fillText('OTP / CREATIVE DIRECTION',26,53);
  c.fillStyle=fg;c.font=theme.form==='ribbon'?'600 94px Georgia':'700 101px system-ui';c.fillText(theme.word,25,230);
  c.font='600 19px monospace';c.fillText(theme.cross,26,354);
  paneTex.needsUpdate=true;
  for(const [i,b] of bits.entries()){b.m.geometry=theme.form==='orbital'?discs:theme.form==='rail'?rail:theme.form==='matrix'?box:i%3?leaf:gem;}
 }
 function reset(){begin=-1;settled=false;bits.forEach(o=>o.m.visible=false);main.visible=false;bloom.material.color.set(0xc974b3);dmat.color.set(0xd694bc);}
 function frame(t,w,h){
  const mobile=w<761;camera.aspect=w/h;camera.fov=mobile?49:44;camera.updateProjectionMatrix();
  const seconds=t*.001;const p=begin<0?-1:sat((t-begin)/1780), gather=p<0?0:sat(p/.34), explode=p<0?0:sat((p-.32)/.36), arrive=p<0?0:sat((p-.56)/.44);
  camera.position.set(mobile?2.18:0.34,mobile?-.92:1.12,mobile?10.0:10.80);
  camera.lookAt(mobile?2.0:.22,mobile?-1.37:.59,0);
  seed.rotation.set(seconds*.24,seconds*.51,seconds*.18);
 wave.scale.setScalar(1.3+explode*6.5);pulseMaterial.opacity=explode>0?Math.sin(explode*Math.PI)*.35:0;wire.rotation.z=.34+seconds*.042;wire.material.opacity=p<0?.31:.31*(1-arrive);
  seed.scale.setScalar(p<0?1+.045*Math.sin(seconds*2):1-.69*gather+.23*explode);
  bloom.material.opacity=p<0?.48+.04*Math.sin(seconds*.93):.24+.52*Math.sin(explode*Math.PI)**2;
  if(p>=0){
   for(let i=0;i<bits.length;i++){const {m,scatter}=bits[i];m.visible=true; const a=i*.45+kFactor(theme.form)*.54, rad=1.1+(i%8)*.36;let target;
    if(theme.form==='orbital') target=V(Math.cos(a)*rad,Math.sin(a)*rad*.7,(i%4)*.21);
    else if(theme.form==='rail')target=V((i-26.5)*.125,Math.sin(i*.33)*.55,(i%5)*.30);
    else if(theme.form==='ribbon')target=V((i%2?1:-1)*(.49+i*.060),(i%8-3.6)*.36,(i%4)*.28);
    else target=V((i%9-4)*.66,(Math.floor(i/9)-2.5)*.51,(i%3)*.29);
    m.position.copy(scatter).multiplyScalar(1-gather*.89+Math.sin(explode*Math.PI)*.31).lerp(target,arrive).add(center);
    m.rotation.set(i*.73+explode*2.1,i*.55+arrive*.65,i*.22);m.scale.setScalar(.21+.84*explode); }
   if(p>.52){main.visible=true;main.material.opacity=arrive*.88;main.scale.setScalar(.62+.38*arrive);main.rotation.set(0,-.43*(1-arrive),.08*(1-arrive));main.position.copy(center).add(V(0,0,1.22));}
  }
  const ar=dgeo.attributes.position.array;
  for(let i=0;i<dustOrigin.length;i++){const a=dustOrigin[i],scale=p<0?1:.98-.84*gather+.78*explode;ar[i*3]=a.x*scale+center.x;ar[i*3+1]=a.y*scale+center.y+.16*Math.sin(seconds*.42+i);ar[i*3+2]=a.z*.85;}
  dgeo.attributes.position.needsUpdate=true;
  const done=p===1&&!settled;if(done)settled=true;
  return {scene,camera,done};
 }
 return {build,frame,reset};
}
function kFactor(s){return {ribbon:4,orbital:2,rail:7,matrix:3}[s]||0;}
