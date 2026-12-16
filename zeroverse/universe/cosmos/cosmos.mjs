import * as T from '../ascension/vendor/three.module.min.js';
import {emblemGeometry} from '../ascension/mesh.mjs';
const q=s=>document.querySelector(s), list=s=>[...document.querySelectorAll(s)];
const body=document.body,host=q('.cosmic-stage'), reduced=matchMedia('(prefers-reduced-motion: reduce)');const opt=new URLSearchParams(location.search);
let renderer;
const v=(x,y,z)=>new T.Vector3(x,y,z);
const curve=a=>new T.CatmullRomCurve3(a.map(p=>v(...p)),false,'catmullrom',.37);
const stageInfo=[['ORIGIN','#e1b77f'],['SERVICES CONSTELLATION','#8ce0cf'],['STUDIO ORBIT','#b9adf0'],['WEBSITE GALAXY','#8aeeda'],['PROJECT BEACON','#feb472']];
const sign=stageInfo.map(a=>a[0]);
const activeSections=list('main > section[data-sector]');
const anchors=[[-.82,.35,9.40],[-.2,.80,40],[-3.0,-.15,73],[.3,.95,111],[-.3,.6,152]];
const aims=[[.18,.13,0],[.35,.33,26],[-3.05,-.12,59],[.9,.54,96],[-.12,.35,133]];
const phoneCam=[[1.62,-.83,11.0],[1.72,-.68,42],[-.85,-1.18,76],[2.55,-1.69,113],[1.55,-1.12,154]];
const phoneAims=[[2.12,-1.53,0],[2.62,-.9,26],[-.2,-.83,59],[2.8,-.95,96],[1.8,-.9,134]];
const desktop=curve(anchors),look=curve(aims),small=curve(phoneCam),smallLook=curve(phoneAims);
const starsColor=[0xf6d8aa,0x86a8ff,0xc6f1ff,0xffefda,0xb0acff];
let rng=73093;const rnd=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
const pair=new T.Color();
const rgba=(hex,a=1)=>{const c=new T.Color(hex).convertLinearToSRGB();return `rgba(${Math.round(c.r*255)},${Math.round(c.g*255)},${Math.round(c.b*255)},${a})`};
function glowMap(){
 const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),g=x.createRadialGradient(48,48,1,48,48,48);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.1,'rgba(255,255,255,.58)');g.addColorStop(.34,'rgba(255,255,255,.18)');g.addColorStop(.70,'rgba(255,255,255,.028)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,96,96);return new T.CanvasTexture(c)
}
function envMap(renderer){
 const w=192,h=96,d=new Uint8Array(w*h*4);
 for(let i=0;i<w*h;i++){let a=i%w/w,b=Math.floor(i/w)/h;const flare=Math.exp(-((a-.19)**2*125+(b-.27)**2*60));const blue=Math.exp(-((a-.75)**2*125+(b-.61)**2*55));d[i*4]=13+flare*236+blue*56;d[i*4+1]=12+flare*191+blue*88;d[i*4+2]=15+flare*129+blue*170;d[i*4+3]=255;}
 const t=new T.DataTexture(d,w,h);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;
 const p=new T.PMREMGenerator(renderer),out=p.fromEquirectangular(t);t.dispose();p.dispose();return out.texture;
}
const nsrc=`
float h(vec3 p){p=fract(p*.3183099+vec3(.13,.17,.19));p*=19.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .61*n(p)+.27*n(p*2.21)+.12*n(p*5.17);}
`;
function planetMat(core,atmo,mode=0){
 return new T.ShaderMaterial({uniforms:{core:{value:new T.Color(core)},atmo:{value:new T.Color(atmo)},type:{value:mode},clock:{value:0}},vertexShader:`
 varying vec3 dir; varying vec3 positionWorld;varying vec3 nWorld;
 void main(){dir=position;positionWorld=(modelMatrix*vec4(position,1.)).xyz;nWorld=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(positionWorld,1.);}
 `,fragmentShader:`
 varying vec3 dir;varying vec3 positionWorld;varying vec3 nWorld;uniform vec3 core,atmo;uniform float clock,type;
 ${nsrc}
 void main(){vec3 N=normalize(nWorld);vec3 p=normalize(dir);vec3 V=normalize(cameraPosition-positionWorld);
 float rim=pow(1.-max(0.,dot(N,V)),3.6);float light=dot(N,normalize(vec3(-.74,.48,.32)));
 float a=fb(p*4.2+vec3(6.,2.,clock*.019));float b=fb(p*18.+a*3.);float clouds=fb(p*7.2 + a*2.5 + vec3(0,0,2));
 float band=.5+.5*sin(p.y*32.+a*6.+b*1.3);
 vec3 terrain=mix(core*.29,core*1.56,smoothstep(.30,.75,b*.68+a*.32));
 terrain=mix(terrain,atmo*.85,smoothstep(.6,.79,clouds)*.34);terrain*=.72+band*.38;
 vec3 col=terrain*(.016+.88*smoothstep(-.16,.90,light))+atmo*rim*(.06+.77*max(0.,light+.34));
 if(type>.5){float flame=pow(clamp((clouds*.72+b*.28)*1.27,0.,1.),2.8);col=mix(vec3(.035,.012,.006),core*1.28,flame)+atmo*rim*.92;}
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
}
function starMesh(count,minZ,maxZ,spread,sz=1){
 const coords=new Float32Array(count*3), colors=new Float32Array(count*3), sizes=new Float32Array(count);
 for(let i=0;i<count;i++){
  coords.set([(rnd()-.5)*spread,(rnd()-.5)*spread*.64,minZ+rnd()*(maxZ-minZ)],i*3);
  pair.set(starsColor[Math.floor(rnd()*starsColor.length)]).multiplyScalar(.18+rnd()*.89);colors.set(pair.toArray(),i*3);sizes[i]=(.45+rnd()*.9)*sz;
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(coords,3));g.setAttribute('color',new T.BufferAttribute(colors,3));g.setAttribute('ptSize',new T.BufferAttribute(sizes,1));
 const mat=new T.ShaderMaterial({uniforms:{px:{value:1}},vertexShader:`
 attribute vec3 color;attribute float ptSize;varying vec3 C;uniform float px;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 gl_PointSize=clamp((.68+50./abs(p.z))*ptSize,1.,4.)*px;C=color;}
 `,fragmentShader:`
 varying vec3 C;void main(){float r=distance(gl_PointCoord,vec2(.5));float a=1.-smoothstep(.05,.50,r);
 gl_FragColor=vec4(C,a);#include <colorspace_fragment>
 }`.replace(';#include',';\n #include'),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 return new T.Points(g,mat)
}
function arc(rad,rotation,color,part=1){
 const pts=[];for(let i=0;i<=92;i++){let a=(i/92)*Math.PI*2*part;pts.push(v(rad*Math.cos(a),rad*Math.sin(a),0))}
 const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color,transparent:true,opacity:.47}));line.rotation.set(...rotation);return line;
}
const texts=['Tide & Torque','Bloom Room','First Light','FieldFlow','Contour House'];
const arts=['starter-tide-and-torque-art.webp','starter-bloom-room-art.webp','starter-first-light-art.webp','fieldflow.webp','contour.webp'];
async function init(){
 if(reduced.matches||navigator.connection?.saveData||opt.get('view')==='static')return;
 try{renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'default'});}catch{return;}
 const data=await fetch('./ascension/emblem.json').then(r=>{if(!r.ok)throw Error('emblem');return r.json()});
 const scene=new T.Scene();scene.background=new T.Color(0x03040a);scene.environment=envMap(renderer);scene.environmentIntensity=1;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 const bgLoader=new T.TextureLoader();const bg=bgLoader.load('./cosmos/nebula.webp');bg.colorSpace=T.SRGBColorSpace;
 const backdrop=new T.Mesh(new T.PlaneGeometry(420,280),new T.MeshBasicMaterial({map:bg,color:0xc1bacb,toneMapped:false,depthWrite:false}));backdrop.position.set(34,17,-178);backdrop.renderOrder=-10;scene.add(backdrop);
 const camera=new T.PerspectiveCamera(42,1,.19,610);
 const glow=glowMap();
 const map=(x,y,z,sx,sy,c,a)=>{const g=new T.Sprite(new T.SpriteMaterial({map:glow,color:c,opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));g.position.set(x,y,z);g.scale.set(sx,sy,1);scene.add(g);return g};
 map(4.5,1.1,-5,19,19,0xfaa66c,.47);map(0,6,-15,56,18,0x723b74,.39);
 const star=starMesh(1420,-138,177,146), near=starMesh(740,-12,156,35,.65);scene.add(star,near);
 const hemisphere=new T.HemisphereLight(0xc0e0ff,0x222432,1.07);scene.add(hemisphere);
 const k=new T.DirectionalLight(0xffdbb0,3.0);k.position.set(-4,7,5);scene.add(k);
 const blue=new T.DirectionalLight(0x96bbff,1.15);blue.position.set(4,-2,1);scene.add(blue);
 const mk=(geo,mat,x,y,z,parent=scene)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o};
 const sphere=new T.SphereGeometry(1,44,25), pCloud=planetMat(0x305d79,0x7dcbff), pLav=planetMat(0x56478a,0xa998ff), pRed=planetMat(0x6d264c,0xff997a), pEarth=planetMat(0x366179,0x9becf2), sunMat=planetMat(0xc78535,0xffc47c,1);
 const orb=mk(sphere,sunMat,3.83,.20,-4.05);orb.scale.setScalar(3.44);
 map(3.83,.20,-4.11,19,19,0xff9255,.63);
 const emblem=new T.Group();emblem.position.set(3.19,.19,.11);emblem.scale.setScalar(.87);scene.add(emblem);
 const amber=new T.MeshPhysicalMaterial({color:0xf4cd8b,metalness:.81,roughness:.34,clearcoat:.31,emissive:0xa66b38,emissiveIntensity:.24});
 const edge=new T.MeshStandardMaterial({color:0x915638,metalness:.88,roughness:.34});
 mk(emblemGeometry(data),[amber,edge],0,0,0,emblem);
 const sunArcs=new T.Group();sunArcs.position.copy(orb.position);scene.add(sunArcs);sunArcs.add(arc(5.05,[.54,.16,.27],0xf4bc79,.91),arc(5.33,[.52,.16,.27],0x6a5482,.72));
 const earth=mk(sphere,pEarth,5.25,-.15,26);earth.scale.setScalar(3.52);
 const haloRing = new T.RingGeometry(4.03,5.49,100);const ring=new T.Mesh(haloRing,new T.MeshBasicMaterial({color:0x90b8af,opacity:.17,transparent:true,side:T.DoubleSide,depthWrite:false}));ring.position.copy(earth.position);ring.rotation.set(.91,.38,-.29);scene.add(ring);const serviceHalo=map(5.27,.35,26,15,15,0x3b88aa,.35);
 const serviceGroup=new T.Group();serviceGroup.position.set(5.20,-.05,26);scene.add(serviceGroup);
 const ma=new T.MeshStandardMaterial({color:0xb0e8db,metalness:.72,roughness:.32});
 const nodeLight=new T.MeshBasicMaterial({color:0x8af3d9});
 const nodes=[];
 for(let i=0;i<3;i++){const set=new T.Group();serviceGroup.add(set);set.rotation.y=-.15-i*.12;set.rotation.x=.28+i*.30;set.rotation.z=-.44+i*.58;set.add(arc(4.63+i*.25,[0,0,0],0x5fbdbc,.86));const knot=mk(new T.IcosahedronGeometry(.31,1),ma,0,0,0,set);mk(new T.IcosahedronGeometry(.135,0),nodeLight,0,0,0,knot);nodes.push([set,knot]);}
 const asteroidMat=new T.MeshStandardMaterial({color:0x695468,metalness:.18,roughness:.95});
 const rough=new T.IcosahedronGeometry(1,1), vert=rough.attributes.position; for(let i=0;i<vert.count;i++){const x=vert.getX(i),y=vert.getY(i),z=vert.getZ(i),r=.86+.22*Math.sin(x*41.3+y*63.7+z*11.3);vert.setXYZ(i,x*r,y*r*.81,z*r*.72)}rough.computeVertexNormals();const rock=new T.InstancedMesh(rough,asteroidMat,64),dummy=new T.Object3D();
 for(let i=0;i<64;i++){const a=rnd()*6.28,r=5+rnd()*5;dummy.position.set(4.7+Math.cos(a)*r,.1+Math.sin(a)*r*.37+(rnd()-.5)*1.2,27+Math.sin(a)*4.6+(rnd()-.5)*2);dummy.scale.setScalar(.035+rnd()*.21);dummy.rotation.set(rnd()*7,rnd()*7,rnd()*7);dummy.updateMatrix();rock.setMatrixAt(i,dummy.matrix)}
 scene.add(rock);
 const studioPlanet=mk(sphere,pLav,4.6,3.55,52);studioPlanet.scale.setScalar(3.35);map(4.65,2.95,51,19,16,0x674bd7,.40);
 const frameMat=new T.MeshStandardMaterial({color:0x9998ba,metalness:.62,roughness:.38,emissive:0x201756,emissiveIntensity:.3});
 const studio=new T.Group();studio.position.set(.39,.10,62.1);studio.rotation.y=-.18;scene.add(studio);
 const poster=bgLoader.load('../assets/work-floivation.webp');poster.colorSpace=T.SRGBColorSpace;
 mk(new T.BoxGeometry(7.78,4.68,.16),frameMat,0,0,-.14,studio);
 const film=q('#film'), screenMat=new T.MeshBasicMaterial({map:poster,toneMapped:false});
 mk(new T.PlaneGeometry(7.50,4.42),screenMat,0,0,0,studio);
 let videoTexture=null;
 if(film){videoTexture=new T.VideoTexture(film);videoTexture.colorSpace=T.SRGBColorSpace;}
 const glitterMap=glow;const galaxy=new T.Group();galaxy.position.set(5.6,.05,97);galaxy.rotation.set(.26,.21,-.29);scene.add(galaxy);
 map(5.6,.07,96.7,27,16,0x3aafb6,.38);
 const trailP=new Float32Array(1100*3), trailC=new Float32Array(1100*3);
 for(let i=0;i<1100;i++){const arm=i%4,r=.5+rnd()*10.0,a=r*.45+arm*Math.PI/2+(rnd()-.5)*.53;trailP.set([r*Math.cos(a),r*.48*Math.sin(a)+(rnd()-.5)*.7,(rnd()-.5)*1.34],i*3);pair.set(i%5===0?0x6b8ffc:0x4cdfc3).multiplyScalar(.54+rnd()*.45);trailC.set(pair.toArray(),i*3)}
 const gGeo=new T.BufferGeometry();gGeo.setAttribute('position',new T.BufferAttribute(trailP,3));gGeo.setAttribute('color',new T.BufferAttribute(trailC,3));galaxy.add(new T.Points(gGeo,new T.PointsMaterial({size:.29,map:glitterMap,vertexColors:true,transparent:true,opacity:.69,depthWrite:false,blending:T.AdditiveBlending})));
 const worlds=[], positions=[[1.95,1.81,100],[4.85,2.16,96],[7.30,1.50,96],[2.69,-.77,101],[5.65,-1.01,101]];
 let worldSeen=false;
 for(let i=0;i<5;i++){const [x,y,z]=positions[i]; const group=new T.Group(); group.position.set(x,y,z);group.rotation.y=(i-2)*.15;scene.add(group);mk(new T.BoxGeometry(2.42,1.51,.09),frameMat,0,0,-.071,group);const cover=mk(new T.PlaneGeometry(2.31,1.39),new T.MeshBasicMaterial({color:0x51837c,toneMapped:false}),0,0,.008,group);worlds.push([group,cover]);}
 const beaconGroup=new T.Group();beaconGroup.position.set(4.95,.35,138);scene.add(beaconGroup);
 const farMoon=mk(sphere,pRed,8.8,-2,130);farMoon.scale.setScalar(2.40);
 map(4.93,.50,137.62,20,20,0xff975c,.62);map(1.20,4.9,124,36,16,0x754189,.24);
 const orange=new T.MeshBasicMaterial({color:0xffc87b}), beacon=mk(new T.OctahedronGeometry(.44,0),orange,0,0,0,beaconGroup);
 beaconGroup.add(arc(2.4,[0,.15,.10],0xe8ab79,.95),arc(3.13,[.4,.13,.36],0x9c72aa,.91));
 map(4.95,.35,138.5,1.25,22,0xf7a95a,.45);map(4.95,.35,138.65,12,1.8,0xffc98a,.38);
 const hotDot=mk(sphere,pCloud,-7.7,.53,8);hotDot.scale.setScalar(.67);
 const ui=document.createElement('div');ui.className='galaxy-targets';ui.setAttribute('aria-label','Open a website from the star map');body.append(ui);
 const labels=texts.map((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.hidden=true;b.title='Open '+name;b.addEventListener('click',()=>list('#world-buttons button')[i]?.click());ui.append(b);return b;});
 const teleportHistory=[], p3=v(0,0,0);
 let path=0,target=0,frame=0,prev=0,finished=false,enabled=false,w=1,h=1,check=true,sect=-1,mobile=false,paused=false,firstTime=performance.now(),until=firstTime+4600;
 function scrollPath(){const y=scrollY,starts=activeSections.map(s=>s.offsetTop);
  let i=starts.findIndex((s,j)=>j<4&&y<starts[j+1]);if(i<0)i=3;
  const t=T.MathUtils.clamp((y-starts[i])/Math.max(1,starts[i+1]-starts[i]),0,1);
  target=(i+t)/4;
  if(!worldSeen&&target>.60){worldSeen=true;for(let j=0;j<worlds.length;j++){const mat=worlds[j][1].material; const t0=bgLoader.load('world/'+arts[j],()=>{mat.map=t0;mat.color.setHex(0xffffff);mat.needsUpdate=true;queue()});t0.colorSpace=T.SRGBColorSpace}}
  queue();
 }
 function queue(){if(frame||document.hidden||!enabled)return;frame=requestAnimationFrame(t=>{frame=0;paint(t)})}
 function launch(){enabled=!reduced.matches&&!body.classList.contains('static')&&!renderer.getContext().isContextLost();body.classList.toggle('cosmos-on',enabled);if(enabled)scrollPath()}
 function resize(){w=innerWidth;h=innerHeight;mobile=w<760;renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1:1.18));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=mobile?51:43;camera.updateProjectionMatrix();star.material.uniforms.px.value=renderer.getPixelRatio();near.material.uniforms.px.value=renderer.getPixelRatio();check=true;scrollPath();}
 function paint(t){
  if(!enabled||document.hidden)return;
  const d=check?1:prev?1-Math.exp(-(t-prev)/70):1;check=false;prev=t;
  path=T.MathUtils.lerp(path,target,d);if(Math.abs(path-target)<.0014)path=target;
  const c=mobile?small:desktop,L=mobile?smallLook:look;camera.position.copy(c.getPoint(path));camera.lookAt(L.getPoint(path));camera.rotateZ(.028*Math.sin(path*6.28));
  const sec=Math.min(4,Math.round(path*4));if(sec!==sect){sect=sec;const tag=q('.signal-hud b');if(tag)tag.textContent=sign[sec];host.dataset.cosmicSector=sign[sec];}
  const seconds=(t-firstTime)/1000;
  const anim=paused?1:T.MathUtils.smootherstep(seconds,.14,2.42);
  emblem.rotation.y=-.21+.30*anim-.095*path;emblem.position.z=.13-.42*(1-anim);
  orb.rotation.y=path*.84;earth.rotation.y=.62+path*1.63;pEarth.uniforms.clock.value=path*28;sunMat.uniforms.clock.value=anim*24;
  sunArcs.rotation.z=.8*path;serviceHalo.material.opacity=.29+Math.sin(path*Math.PI)*.15;
  nodes.forEach(([set,knot],i)=>{const a=i*2.06+path*8.1;knot.position.set((4.63+i*.25)*Math.cos(a),(4.63+i*.25)*Math.sin(a),0);knot.rotation.y=path*8;});
  galaxy.rotation.z=-.29+path*.19;beacon.rotation.y=path*7;beacon.rotation.z=-.22+path;
  if(film&&videoTexture){const playing=film.readyState>=2&&!film.paused;
   const wanted=playing?videoTexture:poster;if(screenMat.map!==wanted){screenMat.map=wanted;screenMat.needsUpdate=true;}
   const a=playing?film.videoWidth/film.videoHeight:1.64;studio.scale.set(.84*(a<1?Math.max(.46,a/1.70):Math.min(1.15,a/1.7)),.84,1);
  }
  renderer.render(scene,camera);
  const galaxyOn=sec===3&&w>=900;
  for(let i=0;i<labels.length;i++){const [mesh]=worlds[i],b=labels[i];p3.copy(mesh.position).project(camera);const xx=(p3.x*.5+.5)*w,yy=(.5-p3.y*.5)*h;
   b.hidden=!(galaxyOn&&p3.z<1&&xx>w*.415&&xx<w-70&&yy>115&&yy<h-100);if(!b.hidden){b.style.left=xx+'px';b.style.top=(yy+30)+'px';}}
  host.dataset.position=camera.position.toArray().map(a=>a.toFixed(2)).join(',');
  host.dataset.route=path.toFixed(3);host.dataset.calls=String(renderer.info.render.calls);
  finished=true;if(Math.abs(path-target)>.00001||(!paused&&t<until&&sec===0)||(sec===2&&film&&!film.paused))queue();
 }
 host.prepend(renderer.domElement);host.dataset.ready='true';renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();enabled=false;body.classList.remove('cosmos-on')});renderer.domElement.addEventListener('webglcontextrestored',()=>{check=true;launch()});
 addEventListener('scroll',scrollPath,{passive:true});addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>{prev=0;queue()});reduced.addEventListener('change',launch);
 q('#freeze')?.addEventListener('click',()=>{paused=q('#freeze').getAttribute('aria-pressed')==='true';queue()});
 film?.addEventListener('play',queue);film?.addEventListener('pause',queue);film?.addEventListener('loadeddata',queue);
 launch();resize();
}
init().catch(e=>{console.warn('Cosmic fallback:',e.message);body.classList.remove('cosmos-on')});
