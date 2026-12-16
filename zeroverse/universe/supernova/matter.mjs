import * as T from '../ascension/vendor/three.module.min.js';
import {glowMap} from '../infinite/kit.mjs';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const profiles={
 fashion:{word:'ATELIER',cross:'LOOKBOOK / COLLECTION / STORY',form:'ribbon'},
 food:{word:'TABLE',cross:'MENU / VISIT / RESERVATIONS',form:'orbital'},
 auto:{word:'MOTOR',cross:'SERVICES / BUILDS / QUOTE',form:'rail'},
 architecture:{word:'SECTION',cross:'PROJECTS / APPROACH / INQUIRIES',form:'vault'},
 tech:{word:'VECTOR',cross:'PRODUCT / WORKFLOW / DEMO',form:'matrix'},
 general:{word:'ORIGIN',cross:'OVERVIEW / WORK / CONTACT',form:'matrix'}
};
const eased=(v)=>v*v*(3-2*v);
const sat=(n)=>Math.max(0,Math.min(1,n));
// Architecture is generated once per direction, not updated as new geometry on the render loop.
function makeForge(center) {
 const root=new T.Group();root.position.copy(center);root.scale.setScalar(1);
 const plated=new T.MeshStandardMaterial({color:0x262031,roughness:.58,metalness:.47});
 const traces=new T.MeshBasicMaterial({color:0xd694bc,transparent:true,opacity:.34,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
 const chamber=new T.Mesh(new T.CylinderGeometry(5.7,6.1,.24,10),plated);
 chamber.position.set(0,-2.3,0);root.add(chamber);
 const ports=new Map(), phases=[];
 const forms=['ribbon','orbital','rail','vault','matrix'];
 function stroke(points,r,m){
  const c=new T.CatmullRomCurve3(points,false,'centripetal');
  return new T.Mesh(new T.TubeGeometry(c,Math.max(18,points.length*2),r,5,false),m);
 }
 for(const form of forms){
   const group=new T.Group();ports.set(form,group);root.add(group);group.visible=form==='matrix';
   for(let layer=0;layer<4;layer++){
    const d=layer+1, pts=[];
    if(form==='orbital')for(let i=0;i<=32;i++){const a=i/32*Math.PI*2;pts.push(V(Math.cos(a)*(2.28+d*.55),-.66+d*.42+Math.sin(a)*.39,Math.sin(a)*(1.49+d*.33)-.55));}
    if(form==='ribbon')for(let i=0;i<=24;i++){const a=i/24*2-1;pts.push(V(a*(2.62+d*.25),Math.sin(a*Math.PI*1.16+d*.49)*(.53+d*.18)+.72-d*.39,-1.20-d*.45+Math.cos(a*Math.PI)*.96));}
    if(form==='rail')for(let i=0;i<=20;i++){const a=i/20;pts.push(V((layer-1.5)*(1.17+a*.79),-.90-a*.62+Math.sin(a*Math.PI)*.28,3.4-a*9.1));}
    if(form==='vault')for(let i=0;i<=24;i++){const a=i/24*Math.PI;pts.push(V(Math.cos(a)*(2.38+d*.34),-1.19+Math.sin(a)*(2.37+d*.26),1.35-d*1.47));}
    if(form==='matrix'){const r=2.14+d*.43,y=.94+d*.31,z=1.61-d*1.48;pts.push(V(-r,-1.12,z),V(-r,-1.09,z),V(-r,y-.22,z),V(-r+.26,y,z),V(r-.26,y,z),V(r,y-.22,z),V(r,-1.09,z),V(r,-1.12,z));}
    const track=stroke(pts,.055,plated), stripe=stroke(pts.map(v=>v.clone().add(V(0,.058,.01))),.0125,traces);
    group.add(track,stripe);
    const runner=new T.Mesh(new T.SphereGeometry(.035,9,7),traces);
    group.add(runner);phases.push({form,runner,path:stripe.geometry.parameters.path,i:layer});
   }
 }
 const lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(Array.from({length:24},(_,i)=>{const a=Math.floor(i/2)*Math.PI/6,r=i%2?5.45:2.7;return V(r*Math.cos(a),-2.16,r*Math.sin(a));})),new T.LineBasicMaterial({color:0x606483,transparent:true,opacity:.22,depthWrite:false}));
 root.add(lines);
 function step(t,form,color,gather,release,assembly){
   for(const [name,group] of ports)group.visible=name===form;
   const live=ports.get(form);
   if(live){live.rotation.set(.02*Math.sin(t*.44),t*.024+(1-assembly)*.13*release,-.045*release);live.scale.setScalar(1-.18*gather+.20*release+.04*assembly);}
   plated.color.copy(color).multiplyScalar(.25+assembly*.18);
   traces.color.copy(color);traces.opacity=.29+.34*gather+.27*release+.15*assembly;
   for(const o of phases)if(o.form===form)o.path.getPoint((t*(.14+o.i*.026)+o.i*.18)%1,o.runner.position);
   lines.material.opacity=.18+.29*assembly;
 }
 return {root,step};
}
export function makeMatter(){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(42,1,.1,90), group=new T.Group();
 scene.background=new T.Color(0x070610);scene.add(group);
 const k=new T.DirectionalLight(0xffd5e9,2.65);k.position.set(-2,4,6);scene.add(k,new T.HemisphereLight(0xbbb0ff,0x4a2659,1.50));
 const bloom=new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:0xc974b3,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 scene.add(bloom);bloom.position.set(2.4,.7,-4);bloom.scale.set(15,12,1);
 const seed=new T.Mesh(new T.SphereGeometry(.96,40,30), plasmaMaterial());
 const trace=new T.PointLight(0xecc38e,7,14,2);scene.add(trace);
 const target=V(0,0,0);
 const center=V(2.35,.75,0);seed.position.copy(center);scene.add(seed);
 const forge=makeForge(center); scene.add(forge.root);
 const bounce=new T.PointLight(0xbb63c1,5.75,15,2);bounce.position.set(3.7,-1.6,1.8);scene.add(bounce);
 const shell=new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(1.10,1)),new T.LineBasicMaterial({color:0xd6abc5,transparent:true,opacity:.39}));seed.add(shell);shell.visible=false;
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
 const column=new T.BoxGeometry(.28,1.52,.30);const arch=new T.TorusGeometry(.75,.07,8,32,Math.PI);
 const paneCanvas=document.createElement('canvas');paneCanvas.width=720;paneCanvas.height=384;
 const paneTex=new T.CanvasTexture(paneCanvas);paneTex.colorSpace=T.SRGBColorSpace;
 const main=new T.Mesh(quad,new T.MeshBasicMaterial({map:paneTex,side:T.DoubleSide,transparent:true,toneMapped:false}));main.position.copy(center).add(V(0,0,1.13));main.visible=false;group.add(main);
 const moodColor=new T.Color('#ffb17a');let moodForm='matrix';
 const cue=e=>{const x=e.detail;if(!x||!/^#[a-f0-9]{6}$/i.test(x.accent))return;moodColor.set(x.accent);moodForm=profiles[x.direction]?.form||'matrix';};
 document.addEventListener('otp:genesis-intent',cue);
 const strata=new T.Group();group.add(strata);strata.position.copy(center);
 const paneMaterial=new T.MeshBasicMaterial({color:0xd3a8ff,opacity:.19,transparent:true,wireframe:true,depthWrite:false});
 const localArtLoader=new T.TextureLoader(),artCache=new Map();let activeArt='';
 const artPanel=new T.MeshBasicMaterial({transparent:true,opacity:.88,depthWrite:true,side:T.DoubleSide});
 const layouts=Array.from({length:5},(_,i)=>{const m=new T.Mesh(i===2?new T.PlaneGeometry(2.15,1.46):new T.BoxGeometry(1.85,.91,.08),i===2?artPanel:paneMaterial);m.visible=false;strata.add(m);return m});
 const tracks=Array.from({length:3},()=>{const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270;const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(2.30,1.30),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide}));m.visible=false;scene.add(m);return {canvas,t,m};});
 const slowMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let named=false, theme=profiles.general, begin=-1, settled=false;
 function build(detail,t){
  theme=profiles[detail.direction]||profiles.general;begin=t; settled=false;
  named=Array.isArray(detail.realities)&&detail.realities.length===3;
  if(named)tracks.forEach((o,i)=>{const d=detail.realities[i],ctx=o.canvas.getContext('2d');ctx.fillStyle='#151320';ctx.fillRect(0,0,480,270);ctx.fillStyle=d.color;ctx.fillRect(20,21,440,4);ctx.font='600 17px monospace';ctx.fillText('REALITY 0'+(i+1)+' / '+d.mode.toUpperCase(),24,63,426);ctx.fillStyle='#f7ece8';ctx.font='800 52px system-ui';ctx.fillText(d.name,24,163,426);ctx.fillStyle=d.color;ctx.fillRect(24,220,i===0?296:i===1?190:370,3);o.t.needsUpdate=true;});

  const [bg,accent,fg]=detail.palette??['#171119','#d5a2c1','#f4eaf2'];
  const rough={glass:.17,chrome:.24,stone:.83,organic:.63}[detail.material]||.32;[surface,glass,ink].forEach(m=>{m.roughness=rough;m.metalness=detail.material==='chrome'?.85:detail.material==='stone'?.14:.43});seed.material.uniforms.accent.value.set(accent);surface.color.set(accent);paneMaterial.color.set(accent);activeArt=String(detail.art||'');artPanel.map=null;artPanel.color.set(accent);artPanel.needsUpdate=true;
  if(/^[.][/](world|omnipotence|supernova)[/][a-z0-9/._-]+[.]webp$/i.test(activeArt)){
   const path=activeArt,ready=tex=>{if(activeArt!==path)return;tex.colorSpace=T.SRGBColorSpace;artPanel.map=tex;artPanel.color.set(0xffffff);artPanel.needsUpdate=true;};
   const old=artCache.get(path);if(old)ready(old);else localArtLoader.load(path,tex=>{artCache.set(path,tex);ready(tex);},undefined,()=>{});
  }bloom.material.color.set(accent);dmat.color.set(accent);glass.color.set(fg);ink.color.set(bg);
  const c=paneCanvas.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,720,384);
  c.fillStyle=accent;c.fillRect(16,19,688,3);c.fillRect(17,324,687,2);c.font='600 19px monospace';c.fillText('OTP / CREATIVE DIRECTION',26,53);
  c.fillStyle=fg;c.font=detail.typography==='editorial'?'600 94px Georgia':'700 101px system-ui';c.fillText(theme.word,25,230);
  c.font='600 19px monospace';c.fillText(theme.cross,26,354);
  paneTex.needsUpdate=true;
  for(const [i,b] of bits.entries()){b.m.geometry=theme.form==='orbital'?discs:theme.form==='rail'?rail:theme.form==='matrix'?box:theme.form==='vault'?(i%4===0?arch:column):i%3?leaf:gem;}
 }
 function reset(){begin=-1;settled=false;tracks.forEach(o=>o.m.visible=false);layouts.forEach(m=>m.visible=false);seed.material.uniforms.accent.value.set('#ffb17a');bits.forEach(o=>o.m.visible=false);main.visible=false;bloom.material.color.set(0xc974b3);dmat.color.set(0xd694bc);}
 function frame(t,w,h){
  const mobile=w<761;camera.aspect=w/h;camera.fov=mobile?49:44;camera.updateProjectionMatrix();
  const seconds=slowMotion.matches?0:t*.001;const p=begin<0?-1:slowMotion.matches?1:sat((t-begin)/2350), gather=p<0?0:sat(p/.34), explode=p<0?0:sat((p-.32)/.36), arrive=p<0?0:sat((p-.56)/.44);
  camera.position.set(mobile?2.18:0.34,mobile?-.92:1.12,mobile?10.0:10.80);
  camera.lookAt(mobile?2.0:.22,mobile?-1.37:.59,0);
  if(p>=0){
   const sway={ribbon:-1,orbital:1,rail:1,matrix:-1,vault:-.7}[theme.form]||1;
   camera.position.x+=sway*Math.sin(explode*Math.PI)*(mobile?.65:1.85);
   camera.position.y+=.28*Math.sin(arrive*Math.PI);
   camera.position.z-=.58*Math.sin(gather*Math.PI)-.32*Math.sin(explode*Math.PI);
   camera.lookAt(mobile?2.25:1.65,mobile?.39:.67,0);
   const draw=Math.sin(Math.PI*gather)*(.72+gather*.42),release=Math.sin(Math.PI*explode)*(.88+explode*.52);
   camera.position.z-=draw*(mobile?.63:1.22);camera.position.x+=release*sway*(mobile?.36:.77);camera.position.y-=draw*.30;
   camera.lookAt(mobile?2.25:1.65,mobile?.39:.67,0);
  }
  if(p<0){seed.material.uniforms.accent.value.lerp(moodColor,.105);bloom.material.color.lerp(moodColor,.045);wire.material.color.lerp(moodColor,.065);const d={ribbon:1.05,orbital:1.25,rail:1.38,vault:.83,matrix:1}[moodForm]||1;wire.scale.lerp(V(d,1/d,1),.075);}
  const assembly=eased(sat((p-.47)/.46));
  const motion=slowMotion.matches,motionTime=motion?0:seconds;
  forge.step(motionTime,p<0?moodForm:theme.form,seed.material.uniforms.accent.value,motion?0:Math.sin(Math.PI*gather),motion?0:Math.sin(Math.PI*explode),assembly);
  bounce.color.copy(seed.material.uniforms.accent.value);
  bounce.intensity=3.7+assembly*2.15+(motion?0:Math.sin(Math.PI*explode)*4.4);
  bounce.position.set(center.x+3.5*Math.cos(motionTime*.35),center.y-1.7,1.8+1.1*Math.sin(motionTime*.28));
  trace.position.set(center.x-3.8+9*assembly,center.y+1.45-Math.sin(assembly*Math.PI)*.68,3.6);trace.intensity=(p<0?1.7:3+8*Math.sin(assembly*Math.PI)**2);trace.color.copy(seed.material.uniforms.accent.value);
  paneMaterial.opacity=.08+assembly*.30;
  for(let i=0;i<layouts.length;i++){
   const m=layouts[i],d=sat((assembly-i*.085)/.67),a=(i-2)*.56,spread=(i-2)*1.08,style=theme.form;m.visible=d>.006;
   const X=style==='orbital'?Math.sin(a)*3.6:style==='rail'?spread*1.28:style==='vault'?spread*.89:style==='ribbon'?spread*1.12:spread;
   const Y=style==='vault'?(i%2)*.82-.72:style==='ribbon'?Math.sin(a*2.2)*.84:style==='rail'?-.51:style==='orbital'?Math.cos(a)*.82-.81:(i%2)*.42-.42;
   m.position.set(X*d,Y*d,-.8-(1-d)*3.2+Math.abs(a)*.26);m.rotation.set((1-d)*1.13,(1-d)*1.2+a*.32,style==='ribbon'?a*.33:0);m.scale.set(Math.max(.02,d),Math.max(.02,d),1);
  }
  seed.material.uniforms.clock.value=seconds;
  seed.material.uniforms.energy.value=.72+.28*Math.sin(explode*Math.PI);
  seed.rotation.set(seconds*.24,seconds*.51,seconds*.18);
 wave.scale.setScalar(1.3+explode*6.5);pulseMaterial.opacity=explode>0?Math.sin(explode*Math.PI)*.35:0;wire.rotation.z=.34+seconds*.042;wire.material.opacity=p<0?.31:.31*(1-arrive);
  seed.scale.setScalar(p<0?1+.045*Math.sin(seconds*2):1-.69*gather+.23*explode);
  bloom.material.opacity=p<0?.48+.04*Math.sin(seconds*.93):.24+.52*Math.sin(explode*Math.PI)**2;
  if(p>=0){
   for(let i=0;i<bits.length;i++){const {m,scatter}=bits[i];m.visible=true; const a=i*.45+kFactor(theme.form)*.54, rad=1.1+(i%8)*.36;
    if(theme.form==='orbital') target.set(Math.cos(a)*rad,Math.sin(a)*rad*.7,(i%4)*.21);
    else if(theme.form==='vault')target.set((i%2?1:-1)*(.92+Math.floor(i/18)*.95),i%4===0?1.16:-.29,(i%9-4)*.45);
   else if(theme.form==='rail')target.set((i-26.5)*.125,Math.sin(i*.33)*.55,(i%5)*.30);
    else if(theme.form==='ribbon')target.set((i%2?1:-1)*(.49+i*.060),(i%8-3.6)*.36,(i%4)*.28);
    else target.set((i%9-4)*.66,(Math.floor(i/9)-2.5)*.51,(i%3)*.29);
    const lock=eased(sat((arrive-(i%9)*.023)/.8));
    m.position.copy(scatter).multiplyScalar(1-gather*.89+Math.sin(explode*Math.PI)*.37).lerp(target,lock).add(center);
    m.rotation.set(i*.73*(1-arrive)+explode*2.1*(1-arrive),i*.55*(1-arrive),i*.22*(1-arrive));m.scale.setScalar(.21+.84*explode); }
   if(p>.52){main.visible=true;main.material.opacity=arrive*.88;main.scale.setScalar(.62+.38*arrive);main.rotation.set(0,-.43*(1-arrive),.08*(1-arrive));main.position.copy(center).add(V(0,0,1.22));}
  }
  const ar=dgeo.attributes.position.array;
  for(let i=0;i<dustOrigin.length;i++){const a=dustOrigin[i],scale=p<0?1:.98-.84*gather+.78*explode;ar[i*3]=a.x*scale+center.x;ar[i*3+1]=a.y*scale+center.y+.16*Math.sin(seconds*.42+i);ar[i*3+2]=a.z*.85;}
  dgeo.attributes.position.needsUpdate=true;
  if(named&&p>=0){
   if(p>.68)main.material.opacity*=1-sat((p-.68)/.27);
   for(const [i,o] of tracks.entries()){const q=eased(sat((p-.65-i*.051)/.22));o.m.visible=q>.016;o.m.material.opacity=q*.95;
    const spacing=mobile?1.62:2.27;
    o.m.position.set(center.x+(i-1)*spacing*q,center.y+(mobile?(1-i)*.95:(i===1?.37:-.33))*.84*q,1.22+.48*q-Math.abs(i-1)*.73);
    o.m.rotation.set((1-q)*.75,(i-1)*.25+(1-q)*.8,0);const scale=mobile?.80:1.04;o.m.scale.set(scale*Math.max(.02,q),scale*(.62+.38*q),1);}
  }
  const done=p===1&&!settled;if(done)settled=true;
  return {scene,camera,done};
 }
 return {build,frame,reset,finish(t){if(begin>=0)begin=t-2350;}};
}
function kFactor(s){return {ribbon:4,orbital:2,rail:7,matrix:3}[s]||0;}

export function plasmaMaterial(){
 return new T.ShaderMaterial({uniforms:{clock:{value:0},energy:{value:.65},accent:{value:new T.Color('#ffb17a')}},
 vertexShader:`varying vec3 P,N,W;void main(){P=position;N=normalize(mat3(modelMatrix)*normal);W=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 P,N,W;uniform float clock,energy;uniform vec3 accent;
 float h(vec3 p){return fract(sin(dot(p,vec3(17.17,51.7,114.9)))*42751.3);}
 float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
 void main(){vec3 p=P*4.9;vec3 drift=vec3(clock*.38,-clock*.27,clock*.13);
 float a=n(p+drift),b=n(p*2.6+a*2.+drift*.7),c=n(p*8.+b*2.3-drift);
 float filament=pow(clamp(1.-abs(.51-(a*.51+b*.36+c*.13))*15.,0.,1.),1.45);
 float rim=pow(1.-abs(dot(normalize(N),normalize(cameraPosition-W))),3.2);
 vec3 light=accent*(.07+filament*(.93+c*1.45)+rim*.65)+vec3(0.56,0.22,0.12)*filament*filament*.54;
 gl_FragColor=vec4(light*energy+vec3(.019,.011,.032),1.);
 #include <colorspace_fragment>
 }`});
}
