import * as T from '../ascension/vendor/three.module.min.js';
import {emblemGeometry} from '../ascension/mesh.mjs';
import {glowMap,envMap,planetMat,starMesh,arc} from '../infinite/kit.mjs';
import {makeUnknown} from './unknown.mjs';
import {makeRelay} from './relay.mjs';
import {makeMatter,plasmaMaterial} from './matter.mjs';
import {sunSurface,solarWeather,atmosphere} from '../creation/cosmos-motion.mjs';
import {flightCue,makeFlight} from '../creation/flight.mjs';
import {starlight} from '../creation/starlight.mjs';
import {deepSky,featheredCloud,ringMaterial,eruptionCurtains} from '../creation/atmosphere.mjs';
import {solarScore,journeyFor} from '../creation/director.mjs';
const q=s=>document.querySelector(s), list=s=>[...document.querySelectorAll(s)];
const body=document.body,host=q('.cosmic-stage'), reduced=matchMedia('(prefers-reduced-motion: reduce)');const opt=new URLSearchParams(location.search);
let renderer;
const runtime=(location.hostname==='127.0.0.1'||location.hostname==='localhost')&&opt.get('runtime')==='1';
let perfStart=0,perfLast=0;const perfGaps=[];
function runtimeFrame(stamp){if(!runtime)return;if(!perfStart){perfStart=stamp;perfLast=stamp;return;}if(stamp-perfStart>5000)return;perfGaps.push(stamp-perfLast);perfLast=stamp;if(perfGaps.length>2){const sorted=[...perfGaps].sort((a,b)=>a-b);host.dataset.runtime=JSON.stringify({fps:Number((perfGaps.length*1000/(stamp-perfStart)).toFixed(1)),p95ms:Number(sorted[Math.floor((sorted.length-1)*.95)].toFixed(1)),frames:perfGaps.length,elapsedMs:Math.round(stamp-perfStart)});}}
const v=(x,y,z)=>new T.Vector3(x,y,z);
const curve=a=>new T.CatmullRomCurve3(a.map(p=>v(...p)),false,'catmullrom',.37);
function sideDrift(layer,t){layer.position.y=5.15+Math.sin(t*.029)*.65;layer.rotation.z=-.16+t*.002;}
const stageInfo=[['ORIGIN','#e1b77f'],['SERVICES CONSTELLATION','#8ce0cf'],['STUDIO ORBIT','#b9adf0'],['WEBSITE GALAXY','#8aeeda'],['CUSTOM SECTOR','#e8acfa'],['THE GOD PARTICLE','#ffcde9'],['PROJECT BEACON','#feb472']];
const sign=stageInfo.map(a=>a[0]);
const activeSections=list('main > section.chapter');
const anchors=[[-.82,.35,9.40],[-.20,.8,58],[-3,-.15,124],[.3,.95,202],[-4.2,1.9,278],[1.15,.82,351],[-.3,.6,424]];
const aims=[[.18,.13,0],[.35,.33,44],[-3.05,-.12,110],[.9,.54,187],[-3.1,.55,255],[.75,.62,336],[-.12,.35,405]];
const phoneCam=[[1.62,-.83,11.0],[1.72,-.68,60],[-.85,-1.18,127],[2.55,-1.69,204],[-.6,-.88,280],[1.5,-1.2,354],[1.55,-1.12,426]];
const phoneAims=[[2.12,-1.53,0],[2.62,-.9,44],[-.2,-.83,110],[2.8,-.95,187],[.2,-1.28,257],[3,-1.1,336],[1.8,-.9,406]];
const desktop=curve(anchors),look=curve(aims),small=curve(phoneCam),smallLook=curve(phoneAims);
const starsColor=[0xf6d8aa,0x86a8ff,0xc6f1ff,0xffefda,0xb0acff];
let rng=73093;const rnd=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
const pair=new T.Color();
const rgba=(hex,a=1)=>{const c=new T.Color(hex).convertLinearToSRGB();return `rgba(${Math.round(c.r*255)},${Math.round(c.g*255)},${Math.round(c.b*255)},${a})`};
const spotWorlds=window.OTP_FEATURE,texts=spotWorlds.map(x=>x.title);
const arts=spotWorlds.map(x=>x.art);
async function init(){
 if(reduced.matches||navigator.connection?.saveData||opt.get('view')==='static')return;
 try{renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'default'});}catch{return;}
 const data=await fetch('./ascension/emblem.json').then(r=>{if(!r.ok)throw Error('emblem');return r.json()});
 const scene=new T.Scene();scene.background=new T.Color(0x03040a);scene.environment=envMap(renderer);scene.environmentIntensity=1;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 const bgLoader=new T.TextureLoader();const bg=bgLoader.load('./cosmos/nebula.webp');bg.colorSpace=T.SRGBColorSpace;
 const localQA=opt.get('proof')==='1'&&['127.0.0.1','localhost'].includes(location.hostname);
 const sky=deepSky(scene,bg);
 const backdrop=new T.Mesh(new T.PlaneGeometry(680,453),new T.MeshBasicMaterial({map:bg,color:0xc1bacb,toneMapped:false,depthWrite:false}));backdrop.position.set(63,36,-215);backdrop.renderOrder=-10;if(localQA)scene.add(backdrop);backdrop.visible=false;
 const camera=new T.PerspectiveCamera(42,1,.19,990);
 const stellar=starlight(scene), optics=makeFlight(), weather=atmosphere(scene);
 let matter=null,realm=null,realmFormed=false;
 const glow=glowMap();
 const map=(x,y,z,sx,sy,c,a)=>{const g=new T.Sprite(new T.SpriteMaterial({map:glow,color:c,opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));g.position.set(x,y,z);g.scale.set(sx,sy,1);scene.add(g);return g};
 map(4.5,1.1,-5,19,19,0xfaa66c,.47);map(0,6,-15,56,18,0x723b74,.39);
 const distantStars=starMesh(1500,-177,482,132);scene.add(distantStars);
 const hemisphere=new T.HemisphereLight(0xc0e0ff,0x222432,1.07);scene.add(hemisphere);
 const k=new T.DirectionalLight(0xffdbb0,3.0);k.position.set(-4,7,5);scene.add(k);
 const blue=new T.DirectionalLight(0x96bbff,1.15);blue.position.set(4,-2,1);scene.add(blue);
 const mk=(geo,mat,x,y,z,parent=scene)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o};
 const sphere=new T.SphereGeometry(1,44,25), pCloud=planetMat(0x305d79,0x7dcbff), pLav=planetMat(0x56478a,0xa998ff), pRed=planetMat(0x6d264c,0xff997a), pEarth=planetMat(0x366179,0x9becf2), sunMat=sunSurface();
 const orb=mk(sphere,sunMat,3.83,.20,-4.05);orb.scale.setScalar(3.44);
 map(3.83,.20,-4.11,20,20,0xff662a,.14);
 const emblem=new T.Group();emblem.position.set(3.19,.19,.11);emblem.scale.setScalar(.87);scene.add(emblem);
 const amber=new T.MeshPhysicalMaterial({color:0xf4cd8b,metalness:.81,roughness:.34,clearcoat:.31,emissive:0xa66b38,emissiveIntensity:.24});
 const edge=new T.MeshStandardMaterial({color:0x915638,metalness:.88,roughness:.34});
 mk(emblemGeometry(data),[amber,edge],0,0,0,emblem);
 const logoKey=new T.DirectionalLight(0xffd995,1.5);logoKey.position.set(1,2,5);logoKey.target=emblem;scene.add(logoKey);
 const logoLightGroup=new T.Group();logoLightGroup.position.set(3.2,.2,.48);scene.add(logoLightGroup);
 const logoStars=[];
 for(let i=0;i<14;i++){
  const mark=new T.Mesh(new T.OctahedronGeometry(.023+(i%3)*.012,0),new T.MeshBasicMaterial({color:i%4===0?0xc2d6ff:0xffdca5,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));logoStars.push(mark);logoLightGroup.add(mark);
 }
 function polishLogo(t,amount){
  logoLightGroup.visible=amount>.002;
  const sweep=Math.pow(Math.max(0,Math.sin(t*.69)),6);
  logoKey.position.set(2.1+2.6*Math.sin(t*.63),2.25+Math.cos(t*.43)*.58,3.0);
  logoKey.intensity=amount*(.32+2.2*sweep);amber.emissiveIntensity=.24+amount*(.12+sweep*.28);
  if(!logoLightGroup.visible)return;
  for(let i=0;i<logoStars.length;i++){
   const phase=i*2.399963+t*(.075+(i%4)*.021),rad=1.7+(i%6)*.27;
   const star=logoStars[i],twinkle=Math.pow(Math.max(0,Math.sin(t*(.9+(i%4)*.16)+i*1.79)),4);
   star.position.set(rad*Math.cos(phase),.72*rad*Math.sin(phase),.28+.58*Math.cos(phase*1.15+i));star.rotation.z=t*.32+i;star.scale.setScalar(.56+.9*twinkle);star.material.opacity=amount*(.09+twinkle*.65);
  }
 }

 const coronaWeather=solarWeather(scene,orb.position), organicEruption=eruptionCurtains(scene,orb.position);
 const sunArcs=new T.Group();sunArcs.position.copy(orb.position);scene.add(sunArcs);sunArcs.add(arc(5.05,[.54,.16,.27],0xf4bc79,.91),arc(5.33,[.52,.16,.27],0x6a5482,.72));
 const solarPresets=[
 ['Amber corona',0xe3a052,0xffc582,0xe8ba80],['Blue-white flare',0x92cffb,0xc7ecff,0xdaf4ff],['Crimson prominence',0xcb481b,0xffa964,0xf4be8b]];
 let solarIndex=Math.max(0,solarPresets.findIndex(x=>x[0].toLowerCase().split(' ')[0]===opt.get('sun')));
 const solarLight=map(3.89,.18,-4.09,17,17,0xffa25d,.29);
 const filament=new T.Group();filament.position.copy(orb.position);scene.add(filament);
 const loops=[];
 for(let i=0;i<11;i++){
  const a=(i/11)*Math.PI*2 + .15, out=3.50+(.20+i%4*.075), width=.10+(i%5)*.061;
  const points=[];
  for(let k=0;k<=20;k++){const x=k/20,theta=a+(x-.5)*width;const radius=3.27+Math.sin(Math.PI*x)*(out-3.27);points.push(v(radius*Math.cos(theta),radius*Math.sin(theta),.25+Math.sin(x*Math.PI)*.71));}
  const material=new T.MeshBasicMaterial({color:i%3===0?0xffedd2:0xff954c,transparent:true,opacity:.76,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  loops.push(mk(new T.TubeGeometry(new T.CatmullRomCurve3(points),20,.017+(i%3)*.006,4,false),material,0,0,0,filament));
 }
 const storm=new T.Group();storm.position.copy(orb.position);scene.add(storm);storm.visible=false;
 const flux=[];
 for(let j=0;j<6;j++){
  const pts=[],a=-.73+j*.09;
  for(let k=0;k<=30;k++){const t=k/30,theta=a+Math.sin(t*3.5)*.46+t*.42,R=3.16+3.2*Math.sin(t*Math.PI)*(1.05-j*.085);pts.push(v(R*Math.cos(theta),R*Math.sin(theta),.13+Math.sin(t*Math.PI)*1.1+j*.055));}
  const m=new T.MeshBasicMaterial({color:j%2===0?0xffa456:0xffe1ac,transparent:true,opacity:0,blending:T.AdditiveBlending,toneMapped:false,depthWrite:false});
  flux.push(mk(new T.TubeGeometry(new T.CatmullRomCurve3(pts),38,.018+(j%3)*.014,4,false),m,0,0,0,storm));
 }
 const plumeMat=new T.ShaderMaterial({uniforms:{fury:{value:0},phase:{value:0}},vertexShader:`
 varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec2 U;uniform float fury,phase;
 float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(fract(sin(dot(i,vec2(47.1,183.7)))*43158.4),fract(sin(dot(i+vec2(1,0),vec2(47.1,183.7)))*43158.4),f.x),
   mix(fract(sin(dot(i+vec2(0,1),vec2(47.1,183.7)))*43158.4),fract(sin(dot(i+vec2(1),vec2(47.1,183.7)))*43158.4),f.x),f.y);}
 void main(){
  float x=U.x,y=U.y,bend=.33+.30*sin(x*2.2);
  float a=(grain(vec2(x*19.-phase*3.2,y*14.))-.5),b=(grain(vec2(x*44.-phase*3.3,y*31.))-.5);
  float border=(1.-smoothstep(.53,1.,x))*smoothstep(0.,.18,x);
  float w=.038+.25*smoothstep(.05,.55,x),dist=abs(y-bend-a*.22-b*.07);
  float broad=exp(-pow(dist/w,1.5)),thin=exp(-pow(dist/(w*.27),1.45));
  float fine=.60+.40*grain(vec2(x*80.-phase*4.9,y*64.));
  float hot=thin*.86+broad*.24;vec3 col=mix(vec3(.9,.12,.022),vec3(1.,.69,.28),clamp(hot,0.,1.));
  gl_FragColor=vec4(col, clamp((broad*.39+thin*.56)*border*fury*fine,0.,.92));
  #include <colorspace_fragment>
 }
 `,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const plume=mk(new T.PlaneGeometry(7.1,4.1),plumeMat,8.21,-.31,-2.25);plume.rotation.z=.14;plume.visible=false;plume.renderOrder=8;
 const flareGlow=map(8.09,-.34,-4.1,13.6,10.5,0xff9051,0);
 const modeButton=q('#solar-mode');
 function solarTheme(i){
  solarIndex=T.MathUtils.euclideanModulo(i,solarPresets.length);
  const [name,tint,edgeColor,alloy]=solarPresets[solarIndex];sunMat.uniforms.core.value.setHex(tint);sunMat.uniforms.atmo.value.setHex(edgeColor);
  amber.color.setHex(alloy);solarLight.material.color.setHex(edgeColor);
  loops.forEach((m,n)=>m.material.color.setHex(n%3===0?0xffedd2:edgeColor));
  if(modeButton){modeButton.hidden=false;modeButton.textContent=name}
  host.dataset.solarIdentity=name;
 }
 const earth=mk(sphere,pEarth,5.25,-.15,44);earth.scale.setScalar(3.52);
 const haloRing = new T.RingGeometry(4.03,5.49,100);const ring=new T.Mesh(haloRing,new T.MeshBasicMaterial({color:0x90b8af,opacity:.17,transparent:true,side:T.DoubleSide,depthWrite:false}));ring.position.copy(earth.position);ring.rotation.set(.91,.38,-.29);scene.add(ring);const serviceHalo=map(5.27,.35,44,15,15,0x3b88aa,.35);
 const serviceGroup=new T.Group();serviceGroup.position.set(5.20,-.05,44);scene.add(serviceGroup);
 const ma=new T.MeshStandardMaterial({color:0xb0e8db,metalness:.72,roughness:.32});
 const nodeLight=new T.MeshBasicMaterial({color:0x8af3d9});
 const nodes=[];
 for(let i=0;i<3;i++){const set=new T.Group();serviceGroup.add(set);set.rotation.y=-.15-i*.12;set.rotation.x=.28+i*.30;set.rotation.z=-.44+i*.58;set.add(arc(4.63+i*.25,[0,0,0],0x5fbdbc,.86));const knot=mk(new T.IcosahedronGeometry(.31,1),ma,0,0,0,set);mk(new T.IcosahedronGeometry(.135,0),nodeLight,0,0,0,knot);nodes.push([set,knot]);}
 const asteroidMat=new T.MeshStandardMaterial({color:0x695468,metalness:.18,roughness:.95});
 const rough=new T.IcosahedronGeometry(1,1), vert=rough.attributes.position; for(let i=0;i<vert.count;i++){const x=vert.getX(i),y=vert.getY(i),z=vert.getZ(i),r=.86+.22*Math.sin(x*41.3+y*63.7+z*11.3);vert.setXYZ(i,x*r,y*r*.81,z*r*.72)}rough.computeVertexNormals();const rock=new T.InstancedMesh(rough,asteroidMat,64),dummy=new T.Object3D();
 for(let i=0;i<64;i++){const a=rnd()*6.28,r=5+rnd()*5;dummy.position.set(4.7+Math.cos(a)*r,.1+Math.sin(a)*r*.37+(rnd()-.5)*1.2,45+Math.sin(a)*4.6+(rnd()-.5)*2);dummy.scale.setScalar(.035+rnd()*.21);dummy.rotation.set(rnd()*7,rnd()*7,rnd()*7);dummy.updateMatrix();rock.setMatrixAt(i,dummy.matrix)}
 scene.add(rock);
 const sling=mk(sphere,planetMat(0x2d4562,0xcde0ff),10.2,-6,82.1);sling.scale.setScalar(10.2);
 const slingRing=new T.Mesh(new T.RingGeometry(11.0,15.9,120),ringMaterial());slingRing.position.copy(sling.position);slingRing.rotation.set(.58,.50,-.47);scene.add(slingRing);
 const belt=new T.InstancedMesh(rough,asteroidMat,104);for(let j=0;j<104;j++){
  const z=73+rnd()*26,side=(j%2)*2-1;dummy.position.set(side*(3+rnd()*17),-5+rnd()*10,z);
  dummy.scale.setScalar(.035+rnd()**3.2*.41);dummy.rotation.set(rnd()*7,rnd()*7,rnd()*7);dummy.updateMatrix();belt.setMatrixAt(j,dummy.matrix);
 }scene.add(belt);
 const cloud=bgLoader.load('./infinite/studio-cloud.webp');cloud.colorSpace=T.SRGBColorSpace;
 const cloudLegacy=new T.MeshBasicMaterial({map:cloud,color:0xb7b0fc,depthWrite:false,transparent:true,opacity:.74,blending:T.AdditiveBlending,toneMapped:false});
 const cloudMat=featheredCloud(cloud,{tint:0xb7b0fc,strength:.78});
 const bank=mk(new T.PlaneGeometry(55,34),cloudMat,-.15,5.15,104.3);bank.rotation.z=-.16;bank.renderOrder=2;
 // Feathers remain in world space between Studio and the Galaxy. Depth ranges overlap
 // and opacity goes to zero before culling, so a fast or reverse flight cannot pop the cloud.
 const studioTail=[
  [mk(new T.PlaneGeometry(59,29),featheredCloud(cloud,{tint:0x9b7afb}),5.7,3.08,129.5),.52,-.27],
  [mk(new T.PlaneGeometry(64,35),featheredCloud(cloud,{tint:0x987bea}),-2.8,5.25,153.4),.38,.12],
  [mk(new T.PlaneGeometry(68,39),featheredCloud(cloud,{tint:0x8598e5}),10.5,4.7,168.0),.25,-.19]
 ];
 studioTail.forEach(([w,,angle],i)=>{w.rotation.z=angle;w.rotation.y=(i-1)*.11;w.renderOrder=2;w.visible=false});
 const fadeCloud=(mesh,strength,z,phase,live,enabled)=>{
  const far=z-mesh.position.z;
  const weight=(1-T.MathUtils.smootherstep(far,37,94))*T.MathUtils.smootherstep(far,2,17);
  mesh.visible=enabled&&weight>.0005;
  if(mesh.visible){mesh.material.uniforms.strength.value=weight*strength;mesh.material.uniforms.time.value=live+phase;}
  return enabled?weight*strength:0;
 };
 const oldBank=localQA?mk(new T.PlaneGeometry(46,30.6),cloudLegacy,-.15,5.15,104.3):null;
 if(oldBank){oldBank.rotation.z=-.16;oldBank.renderOrder=2;oldBank.visible=false;}
 const galaxyFog=mk(new T.PlaneGeometry(73,43),featheredCloud(bg,{tint:0x8bd1ff,strength:.45}),10,4,180.8);
 galaxyFog.rotation.z=-.15;galaxyFog.renderOrder=2;
 map(5.32,3.82,105.5,52,30,0x6a53ac,.33);
 const studioPlanet=mk(sphere,pLav,4.6,3.55,103);studioPlanet.scale.setScalar(3.35);map(4.65,2.95,102,19,16,0x674bd7,.40);
 const frameMat=new T.MeshStandardMaterial({color:0x9998ba,metalness:.62,roughness:.38,emissive:0x201756,emissiveIntensity:.3});
 const studio=new T.Group();studio.position.set(.39,.10,113.1);studio.rotation.y=-.18;scene.add(studio);
 const exhibition=new T.Group();exhibition.position.set(.4,.2,112.5);scene.add(exhibition);exhibition.add(arc(6.2,[.36,.39,.14],0xc79afd,.78),arc(6.8,[.36,.39,.14],0x7355be,.59));
 map(.39,.10,112.7,19,11,0x9784e2,.48);

 const poster=bgLoader.load('../assets/work-floivation.webp');poster.colorSpace=T.SRGBColorSpace;
 mk(new T.BoxGeometry(7.78,4.68,.16),frameMat,0,0,-.14,studio);
 const film=q('#film'), screenMat=new T.MeshBasicMaterial({map:poster,toneMapped:false});
 mk(new T.PlaneGeometry(7.50,4.42),screenMat,0,0,0,studio);
 let videoTexture=null;
 if(film){videoTexture=new T.VideoTexture(film);videoTexture.colorSpace=T.SRGBColorSpace;}
 const glitterMap=glow;const galaxy=new T.Group();galaxy.position.set(5.6,.05,188);galaxy.rotation.set(.26,.21,-.29);scene.add(galaxy);
 map(5.6,.07,187.7,27,16,0x3aafb6,.38);
 const trailP=new Float32Array(1100*3), trailC=new Float32Array(1100*3);
 for(let i=0;i<1100;i++){const arm=i%4,r=.5+rnd()*10.0,a=r*.45+arm*Math.PI/2+(rnd()-.5)*.53;trailP.set([r*Math.cos(a),r*.48*Math.sin(a)+(rnd()-.5)*.7,(rnd()-.5)*1.34],i*3);pair.set(i%5===0?0x6b8ffc:0x4cdfc3).multiplyScalar(.54+rnd()*.45);trailC.set(pair.toArray(),i*3)}
 const gGeo=new T.BufferGeometry();gGeo.setAttribute('position',new T.BufferAttribute(trailP,3));gGeo.setAttribute('color',new T.BufferAttribute(trailC,3));galaxy.add(new T.Points(gGeo,new T.PointsMaterial({size:.29,map:glitterMap,vertexColors:true,transparent:true,opacity:.69,depthWrite:false,blending:T.AdditiveBlending})));
 const worlds=[], positions=[[1.90,1.81,190.9],[4.85,2.16,185.7],[7.27,1.50,186.0],[2.54,-.94,191.95],[5.78,-.97,191.8]];
 let worldSeen=false;
 for(let i=0;i<5;i++){const [x,y,z]=positions[i]; const group=new T.Group(); group.position.set(x,y,z);group.rotation.y=(i-2)*.15;scene.add(group);mk(new T.BoxGeometry(2.42,1.51,.09),frameMat,0,0,-.071,group);const cover=mk(new T.PlaneGeometry(2.31,1.39),new T.MeshBasicMaterial({color:0x51837c,toneMapped:false}),0,0,.008,group);worlds.push([group,cover]);}
 const customRoot=new T.Group();customRoot.position.set(1.2,.88,262);customRoot.rotation.set(.34,.14,.29);scene.add(customRoot);
 const unknown=makeUnknown(customRoot);map(1.15,.74,260.8,31,24,0x7946a7,.26);
 const chamberMist=[
  [mk(new T.PlaneGeometry(60,32),featheredCloud(cloud,{tint:0x9b78d3}),6.8,4.2,282),.27,.19],
  [mk(new T.PlaneGeometry(65,35),featheredCloud(cloud,{tint:0xb188dc}),-4.6,3.14,312.5),.28,-.24]
 ];
 chamberMist.forEach(([m,,angle])=>{m.rotation.z=angle;m.renderOrder=2;m.visible=false;});

 scene.add(starMesh(280,232,278,22,.62));
 const particle=new T.Group();particle.position.set(4.72,1.18,338.1);scene.add(particle);
 const crystal=mk(new T.SphereGeometry(.97,36,24), plasmaMaterial(),0,0,0,particle);
 const particleRings=[arc(2.25,[.53,.53,0],0xd396b0,1),arc(3.9,[1.12,.22,.48],0x6460a0,.82),arc(3.29,[.25,.87,.17],0x8b93d9,.78)];particleRings.forEach(a=>particle.add(a));
 const particleGlow=map(4.7,1.2,337.3,19,15,0xd67ab9,.53);map(4.7,1.1,334.3,39,19,0x5140ab,.57);
 const beaconGroup=new T.Group();beaconGroup.position.set(4.95,.35,410);scene.add(beaconGroup);
 const farMoon=mk(sphere,pRed,8.8,-2,402);farMoon.scale.setScalar(2.40);
 map(4.93,.50,409.62,20,20,0xff975c,.62);map(1.20,4.9,396,36,16,0x754189,.24);
 const relay=makeRelay(beaconGroup,arc);
 map(4.95,.35,410.5,1.04,20,0xf7a95a,.25);map(4.95,.35,410.65,9.5,1.35,0xffc98a,.21);
 const hotDot=mk(sphere,pCloud,-7.7,.53,8);hotDot.scale.setScalar(.67);
 const ui=document.createElement('div');ui.className='galaxy-targets';ui.setAttribute('aria-label','Open a website from the star map');body.append(ui);
 const labels=texts.map((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.hidden=true;b.title='Approach '+name;b.addEventListener('click',()=>approach(i,b));ui.append(b);return b;});
 const proof=localQA?(await import('../creation/proof.mjs')).setupProof():null;
 let comparison='after',angle=0,activeUi=-1,uiSuppressed=false,scrollSample=0,scrollAt=0,scrollKick=0,scrollSign=1,volume=.72,renderScale=1,lastDrawAt=0,meanGap=0,lastQualityAt=0;
 if(proof)proof.onCompare((variant,a)=>{comparison=variant;angle=a;queue();});
 const uiPanels=activeSections.map(s=>s.querySelector(':scope > .copy,:scope > .gallery-shell'));
 function applyPanel(index,suppressed=false){
  // On a phone the panels are ordinary scroll content. Don't disable lower cards
  // just because the cinematic camera has already started moving to the next sector.
  const uiIndex=mobile&&!suppressed?'phone-flow':index;
  if(activeUi===uiIndex&&uiSuppressed===suppressed)return;
  activeUi=uiIndex;uiSuppressed=suppressed;
  uiPanels.forEach((el,i)=>{if(!el)return;const enabledNow=!suppressed&&(uiIndex==='phone-flow'||i===index);el.inert=!enabledNow;el.classList.toggle('ui-active',enabledNow);});
  host.dataset.uiCount=String(uiPanels.filter(el=>el&&!el.inert).length);
 }
 function resetPanels(){activeUi=-1;uiSuppressed=false;uiPanels.forEach(el=>{if(el){el.inert=false;el.classList.remove('ui-active')}});}

 const panel=q('#hyper-panel'), hyperStatus=q('#hyper-status'), meter=q('#hyper-meter');
 const ids=['origin','services','studio','galaxy','custom','particle','start'];
 const hyperNames=['Origin','Services Constellation','Studio Nebula','Website Galaxy','The Unknown','The GOD PARTICLE','Project Beacon'];
 let jump=null,lastStorm=-120000, solarRequest=false, previousY=0,lastAudio=0;
 const response={x:0,y:0,sx:0,sy:0};
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){response.x=(e.clientX/Math.max(innerWidth,1)-.5)*2;response.y=(e.clientY/Math.max(innerHeight,1)-.5)*2;}},{passive:true});
 document.addEventListener('pointerleave',()=>{response.x=0;response.y=0},{passive:true});
 const range=(i)=>activeSections[i].offsetTop;
 function setPhase(label){if(q('#hyper-phase').textContent!==label)q('#hyper-phase').textContent=label;}
 function finishTravel(land){
  const j=jump;if(!j)return;jump=null;
  if(land){scrollTo({top:j.endY,behavior:'instant'});path=j.to;target=j.to;applyPanel(j.index,false);const next=activeSections[j.index].querySelector('h1,h2');next?.setAttribute('tabindex','-1');next?.focus({preventScroll:true});history.replaceState(null,'','#'+ids[j.index]);}
  panel.hidden=true;applyPanel(Math.min(6,Math.round(path*6)),false);body.classList.remove('warp-on');body.style.removeProperty('--warp');body.removeAttribute('data-warp-phase');
  hyperStatus.textContent=land?'Arrived at '+hyperNames[j.index]+'.':'Travel stopped; continue scrolling.';
  if(land&&j.index===0&&solarRequest){lastStorm=performance.now();solarRequest=false;}
  document.dispatchEvent(new CustomEvent('otp:arrival',{detail:{destination:ids[j.index],arrived:land}}));queue();
 }
 function launchJump(id){
  const index=ids.indexOf(id);
  if(index<0||realm||!enabled||reduced.matches||navigator.connection?.saveData||body.classList.contains('paused')||jump||flight)return false;
  if(Math.abs(path-index/6)<.13)return false;
  const fromY=scrollY,endY=range(index),fromPath=path,flightAt=performance.now();
  jump={index,fromY,endY,from:fromPath,to:index/6,t0:flightAt,dir:endY>=fromY?1:-1};
  applyPanel(Math.min(6,Math.round(path*6)),true);panel.hidden=false;body.classList.add('warp-on');q('#hyper-destination').textContent=hyperNames[index];hyperStatus.textContent='Hyperdrive to '+hyperNames[index]+'. Skip travel is available.';
  meter.value=0;setPhase('Aligning trajectory');document.dispatchEvent(new CustomEvent('otp:sonic',{detail:'travel'}));queue();return true;
 }
 for(const [id,to] of [['warp-studio','studio'],['warp-origin','origin'],['warp-galaxy','galaxy']])q('#'+id)?.addEventListener('click',e=>{if(launchJump(to))e.preventDefault();});
 document.addEventListener('otp:warp',e=>{if(launchJump(e.detail.id))e.preventDefault();});
 q('#hyper-skip')?.addEventListener('click',()=>finishTravel(true));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&jump){e.preventDefault();finishTravel(false)}});
 addEventListener('wheel',()=>{if(jump&&!body.classList.contains('realm-open'))finishTravel(false)},{passive:true});
 addEventListener('touchmove',()=>{if(jump&&!body.classList.contains('realm-open'))finishTravel(false)},{passive:true});
 q('#fury').hidden=false;q('#fury').addEventListener('click',()=>{if(!enabled||reduced.matches)return;q('#nav-map')?.close();if(Math.abs(path)>.13&&launchJump('origin'))solarRequest=true;else lastStorm=performance.now();hyperStatus.textContent='Solar observation.';document.dispatchEvent(new CustomEvent('otp:sonic',{detail:'flare'}));queue();});
 document.addEventListener('otp:realm-approach',e=>{
  if(!enabled||reduced.matches||jump||flight||realm)return;
  e.preventDefault();
  realm={state:'in',at:performance.now(),from:camera.position.clone(),aim:currentLook.clone(),target:particle.position.clone().add(v(-.3,.17,mobile?2.10:1.8)),sun:particle.position.clone()};
  queue();
 });
 document.addEventListener('otp:beacon-visibility',()=>queue());
 document.addEventListener('otp:realm-exit',()=>{
  if(realm){realm.state='out';realm.at=performance.now();matter?.reset();realmFormed=false;queue();}
 });
 document.addEventListener('otp:genesis-skip',()=>{matter?.finish?.(performance.now());queue();});
 document.addEventListener('otp:matter',e=>{
  if(!enabled||reduced.matches||realm?.state!=='open')return;
  e.preventDefault();realmFormed=false;perfStart=0;perfGaps.length=0;matter??=makeMatter();matter.build(e.detail,performance.now());document.dispatchEvent(new CustomEvent('otp:sonic',{detail:'creation'}));queue();
 });
 const baseButtons=spotWorlds.map(x=>document.querySelector('#world-buttons button[data-world="'+CSS.escape(x.id)+'"]'));let dispatching=false,flight=null,originalTrigger=null;
 const p3=v(0,0,0),currentLook=v(0,0,0);
 function openRaw(i){dispatching=true;baseButtons[i]?.click();dispatching=false;}
 function releaseFlight(){body.classList.remove('cosmos-flying');flight=null;queue();}
 function approach(i,trigger){
  if(!enabled||reduced.matches||body.classList.contains('paused')){openRaw(i);return;}
  if(flight)return;originalTrigger=trigger;
  const world=worlds[i][0].position;
  flight={index:i,state:'in',at:performance.now(),resumeY:scrollY,resumePath:path,from:camera.position.clone(),view:currentLook.clone(),destination:world.clone().add(v(-.62,.50,mobile?5.8:5.4)),world:world.clone()};host.dataset.departure=flight.from.toArray().map(a=>a.toFixed(2)).join(',');
  q('#flight-status').textContent='Approaching '+texts[i];body.classList.add('cosmos-flying');queue();
 }
 baseButtons.forEach((btn,i)=>{btn?.addEventListener('click',e=>{if(dispatching||!enabled||sect!==3)return;e.preventDefault();e.stopImmediatePropagation();approach(i,btn)},true)});
 q('#world')?.addEventListener('close',e=>{if(flight&&e.currentTarget.dataset.exitDestination==='particle'){releaseFlight();return;}if(flight){flight.state='back';flight.at=performance.now();q('#flight-status').textContent='Returning to Website Galaxy';queue()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&flight?.state==='in'){releaseFlight();originalTrigger?.focus({preventScroll:true})}});
 let path=0,target=0,frame=0,prev=0,finished=false,enabled=false,w=1,h=1,check=true,sect=-1,mobile=false,paused=false,firstTime=performance.now(),until=firstTime+6100;
 function scrollPath(){const y=scrollY,now=performance.now();if(scrollAt&&!jump&&!flight&&!realm&&now-scrollAt<180){const dy=y-scrollSample,vel=Math.abs(dy)/Math.max(17,now-scrollAt);if(Math.abs(dy)>6){scrollSign=dy>0?1:-1;scrollKick=Math.max(scrollKick,Math.min(.49,Math.max(0,(vel-.35)*.27)));}}scrollAt=now;scrollSample=y;const starts=activeSections.map(s=>s.offsetTop);
  let i=starts.findIndex((s,j)=>j<6&&y<starts[j+1]);if(i<0)i=5;
  const t=T.MathUtils.clamp((y-starts[i])/Math.max(1,starts[i+1]-starts[i]),0,1);
  target=(i+t)/6;
  if(!worldSeen&&target>.395){
   worldSeen=true;
   const loaded=new Set();
   worlds.forEach(([,cover],j)=>{
    const mat=cover.material, world=spotWorlds[j];
    const tex=bgLoader.load('world/'+arts[j],()=>{
     mat.map=tex;mat.color.setHex(0xffffff);mat.needsUpdate=true;loaded.add(world.id);
     host.dataset.galleryArt=[...loaded].sort().join(' ');queue();
    },undefined,()=>{
     mat.color.set(world.tint);host.dataset.galleryArtMissing=[host.dataset.galleryArtMissing,world.id].filter(Boolean).join(' ');queue();
    });
    tex.colorSpace=T.SRGBColorSpace;
   });
  }
  queue();
 }
 let idleTimer=0, frozenAt=0;
 function queue(){if(idleTimer){clearTimeout(idleTimer);idleTimer=0}if(frame||document.hidden||!enabled)return;frame=requestAnimationFrame(t=>{frame=0;paint(t)})}
 function launch(){
  enabled=!reduced.matches&&!body.classList.contains('static')&&!renderer.getContext().isContextLost();
  if(!enabled){body.classList.remove('cosmos-on');resetPanels();return;}
  const landing=!finished&&document.documentElement.hasAttribute('data-studio-return')?activeSections.find(s=>s.id==='studio'):null;
  if(landing)scrollTo({top:landing.offsetTop,behavior:'instant'});
  scrollPath();
  if(!finished){path=target;scrollKick=0;check=true;}
 }
 function resize(){w=innerWidth;h=innerHeight;mobile=w<760;renderScale=Math.min(devicePixelRatio,proof?(opt.get('quality')==='detail'?.67:opt.get('quality')==='fast'?.35:.47):opt.get('quality')==='balanced'?.68:mobile?.82:1);renderer.setPixelRatio(renderScale);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=mobile?51:43;camera.updateProjectionMatrix();distantStars.material.uniforms.px.value=renderer.getPixelRatio();stellar.reset();check=true;scrollPath();}
 function paint(t){
  if(!enabled||document.hidden)return;
  if(!proof&&lastDrawAt&&t-lastDrawAt<450&&!q('dialog[open]')){
    meanGap=meanGap*.88+(t-lastDrawAt)*.12;
    if(t-lastQualityAt>2500&&meanGap>89&&renderScale>.58){renderScale=Math.max(.56,renderScale*.85);renderer.setPixelRatio(renderScale);lastQualityAt=t;}
  }
  lastDrawAt=t;
  if(realm?.state==='open'){
   if(!proof&&!body.classList.contains('realm-forming'))return;
   matter??=makeMatter();const a=matter.frame(t,w,h);renderer.render(a.scene,a.camera);runtimeFrame(performance.now());host.dataset.realm='open';if(proof)proof.frame(renderer.domElement,'GOD PARTICLE',q('#realm-phase')?.textContent,null);
   if(a.done&&!realmFormed){realmFormed=true;document.dispatchEvent(new Event('otp:matter-ready'))}
   if(proof&&q('#creation-beacon[open]')){idleTimer=setTimeout(()=>{idleTimer=0;queue()},250);}else if(body.classList.contains('realm-forming')&&!a.done)queue();else if(proof)idleTimer=setTimeout(()=>{idleTimer=0;queue()},mobile?62:33);return;
  }
  const d=check?1:prev?1-Math.exp(-(t-prev)/70):1;check=false;prev=t;
  let streak=0,warpElapsed=0,warpDir=1,warpIndex=0,charge=0;
  if(jump){
   const j=jump,ms=t-j.t0,cue=flightCue(ms);
   path=T.MathUtils.lerp(j.from,j.to,cue.progression);target=path;warpDir=j.dir;warpElapsed=cue.p;warpIndex=j.index;
   const yy=Math.round(T.MathUtils.lerp(j.fromY,j.endY,cue.progression));if(scrollY!==yy)scrollTo({top:yy,behavior:'instant'});
   streak=cue.k;charge=Math.sin(cue.p*Math.PI);meter.value=cue.p;body.style.setProperty('--warp',streak.toFixed(3));body.dataset.warpPhase=cue.label;
   setPhase(cue.label);if(ms>=5200)finishTravel(true);
  }
  if(!jump){path=T.MathUtils.lerp(path,target,d);if(Math.abs(path-target)<.0014)path=target;}
  if(!jump){scrollKick*=.87;if(scrollKick>.017&&!flight&&!realm){streak=scrollKick*.61;warpElapsed=t*.00030;warpDir=scrollSign;warpIndex=Math.min(6,Math.round(path*6));}}
  const c=mobile?small:desktop,L=mobile?smallLook:look;camera.position.copy(c.getPoint(path));currentLook.copy(L.getPoint(path));
  if(localQA&&angle&&!realm&&!jump&&!flight){camera.position.x+=angle*1.9;camera.position.y+=Math.abs(angle)*.8;camera.position.z-=angle*.65;currentLook.x-=angle*2.5;currentLook.y+=angle*.35;}

  if(flight){
   const f=flight, tRaw=(t-f.at)/820, smooth=T.MathUtils.smootherstep(T.MathUtils.clamp(tRaw,0,1),0,1);
   const weight=f.state==='in'?smooth:f.state==='open'?1:1-smooth;
   camera.position.copy(f.from).lerp(f.destination,weight);currentLook.copy(f.view).lerp(f.world,weight);
   if(f.state==='in'&&tRaw>=1){f.state='open';openRaw(f.index)}
   if(f.state==='back'&&tRaw>=1){path=f.resumePath;target=f.resumePath;scrollTo({top:f.resumeY,behavior:'instant'});camera.position.copy(f.from);currentLook.copy(f.view);host.dataset.returned=camera.position.toArray().map(a=>a.toFixed(2)).join(',');releaseFlight();q('#flight-status').textContent='Returned to Website Galaxy';if(originalTrigger?.offsetWidth)originalTrigger.focus({preventScroll:true});}
  }
  if(realm){
    const r=realm, u=T.MathUtils.clamp((t-r.at)/(r.state==='in'?1170:890),0,1), k=T.MathUtils.smootherstep(u,0,1), weight=r.state==='out'?1-k:k;
    camera.position.copy(r.from).lerp(r.target,weight);currentLook.copy(r.aim).lerp(r.sun,weight);
    if(u>=1&&r.state==='in'){r.state='open';host.dataset.realm='open';document.dispatchEvent(new Event('otp:realm-arrive'));queue();return;}
    if(u>=1&&r.state==='out'){realm=null;host.dataset.realm='closed';}
  }
  if(jump){camera.position.x+=warpDir*Math.sin(warpElapsed*Math.PI*1.8)*(.6+warpIndex*.33)*charge;camera.position.y+=Math.sin(warpElapsed*Math.PI)*(.25+warpIndex*.06);currentLook.x+=warpDir*charge*.78;}
  const profile=journeyFor(warpIndex);camera.lookAt(currentLook);camera.rotateZ(.034*Math.sin(path*6.28)+profile.bank*charge*warpDir);
  const newFov=(mobile?51:43)+streak*(mobile?Math.min(17,profile.spread*.68):profile.spread);if(Math.abs(camera.fov-newFov)>.09){camera.fov=newFov;camera.updateProjectionMatrix();}
  const measured=stellar.sample(camera,t,(t-firstTime)*.001,w,h,Boolean(jump),profile,paused);
  host.dataset.cameraVelocity=measured.speed.toFixed(1);host.dataset.stellarStretch=measured.power.toFixed(3);
  host.dataset.drive=jump?profile.id:'coast';
  if(t-lastAudio>95){lastAudio=t;document.dispatchEvent(new CustomEvent('otp:stellar-velocity',{detail:measured.power}));}
  const sec=Math.min(6,Math.round(path*6));if(sec!==sect){sect=sec;const tag=q('.signal-hud b');if(tag)tag.textContent=sign[sec];host.dataset.cosmicSector=sign[sec];activeSections.forEach((s,i)=>s.classList.toggle('scene-focus',i===sec));body.dataset.infiniteSector=['origin','services','studio','galaxy','custom','particle','start'][sec]; document.dispatchEvent(new CustomEvent('otp:sector',{detail:body.dataset.infiniteSector}));}
  applyPanel(sec,Boolean(jump));
  const seconds=(t-firstTime)/1000;const live=paused?frozenAt:seconds;
  const useOriginal=localQA&&comparison==='before';
  sky.mesh.visible=!useOriginal;backdrop.visible=useOriginal;sky.update(camera,live);
  const studioZ=camera.position.z;
  const studioPlumes=[fadeCloud(bank,.78,studioZ,0,live,!useOriginal),...studioTail.map(([w,amount],i)=>fadeCloud(w,amount,studioZ,7+i*12,live*.8,!useOriginal))];
  if(oldBank){oldBank.visible=useOriginal;sideDrift(oldBank,live)}
  fadeCloud(galaxyFog,.45,studioZ,0,live*.64,!useOriginal);
  if(localQA)host.dataset.studioPlumes=studioPlumes.map(x=>x.toFixed(3)).join(',');
  slingRing.material.uniforms.time.value=live; slingRing.rotation.z=-.47+live*.006;
  studioPlanet.rotation.y=live*.041;farMoon.rotation.y=live*.042;
  pCloud.uniforms.clock.value=live*.33;pRed.uniforms.clock.value=live*.28;pLav.uniforms.clock.value=live*.37;
  const anim=paused?1:T.MathUtils.smootherstep(seconds,.14,2.42);
  const solar=solarScore(live),manualPhase=T.MathUtils.clamp((t-lastStorm)/5650,0,1);
  const phase=solar.phase%1, swell=Math.max(solar.strength,Math.sin(manualPhase*Math.PI)**1.55);
  host.dataset.solarActivity=solar.rank;
  response.sx=T.MathUtils.lerp(response.sx,response.x,.052);response.sy=T.MathUtils.lerp(response.sy,response.y,.052);
  
  
  const apparitionStrength=camera.position.distanceTo(particle.position)<31?1:0;
  organicEruption.update(live,swell,sunMat.uniforms.atmo.value,scene.visible&&Math.abs(camera.position.z-orb.position.z)<27);
  storm.visible=useOriginal&&swell>.014;plume.visible=sec===0&&swell>.16;plumeMat.uniforms.fury.value=swell;plumeMat.uniforms.phase.value=solar.phase*2.6;flareGlow.material.opacity=swell*.83;storm.rotation.z=phase*.21;storm.scale.setScalar(.89+phase*.30);
  flux.forEach((obj,i)=>obj.material.opacity=swell*(.55+i*.07));k.intensity=3.0+swell*.52;
  host.dataset.solarFury=swell.toFixed(3);
  const logoAmt=1-T.MathUtils.smootherstep(path,.025,.14);emblem.rotation.y=-.21+.30*anim-.095*path+logoAmt*.10*Math.sin(live*.71);emblem.rotation.x=logoAmt*.035*Math.sin(live*.48);emblem.position.z=.13-.42*(1-anim);polishLogo(live,logoAmt);
  orb.rotation.y=path*.84+anim*.18+live*.04;earth.rotation.y=.62+path*1.63+live*.045;pEarth.uniforms.clock.value=path*28+live*.33;sunMat.uniforms.time.value=live;sunMat.uniforms.event.value=swell;coronaWeather.update(live,swell,camera,sunMat.uniforms.atmo.value);weather.update(live,sec,camera);filament.rotation.z=path*.14;loops.forEach((m,i)=>{m.material.opacity=.43+.32*Math.sin(path*9+i*1.43+seconds*.4);});unknown.update(reduced.matches?0:live,true,Math.abs(camera.position.z-customRoot.position.z)<132);
  const chamberPlumes=chamberMist.map(([m,strength],i)=>fadeCloud(m,strength,camera.position.z,8+i*6,live*.71,!useOriginal));
  if(localQA){host.dataset.unknownVisible=String(customRoot.visible);host.dataset.chamberPlumes=chamberPlumes.map(a=>a.toFixed(3)).join(',');}
  sunArcs.rotation.z=.8*path;serviceHalo.material.opacity=.29+Math.sin(path*Math.PI)*.15;
  nodes.forEach(([set,knot],i)=>{const a=i*2.06+path*8.1+live*(.09-i*.016);knot.position.set((4.63+i*.25)*Math.cos(a),(4.63+i*.25)*Math.sin(a),0);knot.rotation.y=path*8;});
  galaxy.rotation.z=-.29+path*.19+live*.002;if(Math.abs(camera.position.z-410)<115)relay.update(live);crystal.material.uniforms.clock.value=live;crystal.material.uniforms.energy.value=.61+.14*Math.sin(live*1.54)+apparitionStrength*(.12+Math.abs(response.sx)*.10);crystal.rotation.set(live*.24,.12+live*.27,live*.15);particleRings[1].rotation.z=.48+live*.13;particleRings[2].rotation.y=.87-live*.085;particleGlow.material.opacity=.48+.08*Math.sin(live*1.6);sideDrift(bank,live);
  host.dataset.renderScale=renderScale.toFixed(2);
  if(film&&videoTexture){const playing=film.readyState>=2&&!film.paused;
   const wanted=playing?videoTexture:poster;if(screenMat.map!==wanted){screenMat.map=wanted;screenMat.needsUpdate=true;}
   const a=playing?film.videoWidth/film.videoHeight:1.64;studio.scale.set(.84*(a<1?Math.max(.46,a/1.70):Math.min(1.15,a/1.7)),.84,1);
  }
  renderer.render(scene,camera);
  if(!finished)host.dataset.firstSector=activeSections[sec].id;
  body.classList.add('cosmos-on');
  delete document.documentElement.dataset.resumeCover;

  if(jump&&measured.power>.12)optics.draw(renderer,{t:warpElapsed*5.2,strength:measured.power*.68,aspect:w/h,style:profile.shape,color:profile.color,bank:warpDir});
  if(proof)proof.frame(renderer.domElement,sign[sec],body.dataset.warpPhase,camera.position);
  const galaxyOn=sec===3&&!jump&&!realm&&!flight&&w>=900;
  for(let i=0;i<labels.length;i++){const [mesh]=worlds[i],b=labels[i];p3.copy(mesh.position).project(camera);const xx=(p3.x*.5+.5)*w,yy=(.5-p3.y*.5)*h;
   b.hidden=!!baseButtons[i]?.hidden||!(galaxyOn&&p3.z<1&&xx>w*.415&&xx<w-70&&yy>115&&yy<h-100);if(!b.hidden){b.style.left=xx+'px';b.style.top=(yy+30)+'px';}}
  host.dataset.position=camera.position.toArray().map(a=>a.toFixed(2)).join(',');
  host.dataset.route=path.toFixed(3);host.dataset.calls=String(renderer.info.render.calls);
  finished=true;if(q('#creation-beacon[open]')){idleTimer=setTimeout(()=>{idleTimer=0;queue()},mobile?200:135);return;}if(realm||jump||Math.abs(path-target)>.00001||(sec===2&&film&&!film.paused)||(flight&&flight.state!=='open'))queue();else if(!paused&&!q('dialog[open]'))idleTimer=setTimeout(()=>{idleTimer=0;queue()},mobile?58:32);
 }
 host.prepend(renderer.domElement);host.dataset.ready='true';renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();enabled=false;body.classList.remove('cosmos-on');resetPanels()});renderer.domElement.addEventListener('webglcontextrestored',()=>{check=true;launch()});
 document.addEventListener('otp:filter',queue);list('dialog').forEach(d=>d.addEventListener('close',queue));addEventListener('scroll',scrollPath,{passive:true});addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>{prev=0;queue()});reduced.addEventListener('change',launch);
 q('#freeze')?.addEventListener('click',()=>{paused=q('#freeze').getAttribute('aria-pressed')==='true';if(paused)frozenAt=(performance.now()-firstTime)/1000;queue()});
 film?.addEventListener('play',queue);film?.addEventListener('pause',queue);film?.addEventListener('loadeddata',queue);
 solarTheme(solarIndex);modeButton?.addEventListener('click',()=>{solarTheme(solarIndex+1);queue()});
 launch();resize();if(reduced.matches)q('#fury').hidden=true;
}
init().catch(e=>{console.warn('Cosmic fallback:',e.message);body.classList.remove('cosmos-on')});
