import * as T from '../../../ascension/vendor/three.module.min.js';
const $=s=>document.querySelector(s), stage=$('#forma-space'), host=$('#forma-canvas'), status=$('#forma-state');
const palette={plaster:0xddd1b5,clay:0xb67052,oak:0xb7885e};
const views=[['Approach','A low arrival frames the court between two offset wings.',[12,4,-16],[0,1.7,7]],['Courtyard','Look through the courtyard to the living wing, shaded by oak fins.',[.1,1.76,-2],[.7,1.6,11]],['Living wing','Look diagonally across the garden back to the entry.',[2.66,2.04,11.4],[-3.9,1.78,1.35]]];
let draw=null, view=0;const select=i=>{view=i;status.textContent=views[i][1];stage.querySelectorAll('[data-viewpoint]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));draw?.(true);};
stage.querySelectorAll('[data-viewpoint]').forEach((b,i)=>b.onclick=()=>select(i));
$('#forma-time').onchange=$('#forma-finish').onchange=()=>draw?.(false);
try{
 const r=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.34;r.setPixelRatio(Math.min(devicePixelRatio,1.25));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const sc=new T.Scene(), cam=new T.PerspectiveCamera(47,1,.18,95), target=new T.Vector3(), aim=new T.Vector3();
 const mat=(color,roughness=.76)=>new T.MeshStandardMaterial({color,roughness});
 const wall=mat(palette.plaster), oak=mat(0x856346), path=mat(0xbeab8d), slate=mat(0x6a6f60), grass=mat(0x8d936a), dark=mat(0x2c332c), glass=mat(0x54665a,.16), trim=mat(0x292422), water=mat(0x57624d,.15), bench=mat(0x745039);
 const noise=document.createElement('canvas');noise.width=noise.height=128;const ctx=noise.getContext('2d');ctx.fillStyle='#ede7d9';ctx.fillRect(0,0,128,128);
 let seed=983;for(let i=0;i<3200;i++){seed=(Math.imul(seed,16807))>>>0;ctx.fillStyle=i%2?'#73594225':'#faf7e730';ctx.fillRect(seed%128,(seed>>>9)%128,2+(i%3),1);}
 const tex=new T.CanvasTexture(noise);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(6,3);wall.map=tex;oak.map=tex;
 function block(w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=h>.18;o.receiveShadow=true;sc.add(o);return o;}
 block(60,.2,65,0,-.11,8,grass);
 block(7,.05,21,0,.015,5,path);for(let i=0;i<35;i++){block(6.8,.005,.024,0,.044,-5.5+i*.60,slate)}
 block(5.7,4,14,-6.1,2.00,6.4,wall);block(6.18,.25,14.6,-6.1,4.04,6.4,slate);
 block(5.3,.28,14.2,5.85,3.3,8.2,wall);block(5.3,3.25,14.2,8.46,1.57,8.2,wall);block(5.3,.2,14.2,5.85,.1,8.2,path);
 for(let i=0;i<11;i++){block(.105,3.1,.40,3.05,1.65,1.85+i*1.1,oak);block(.06,2.54,.67,3.23,1.66,2.31+i*1.1,glass);}
 block(.07,.16,13.25,3.04,3.16,8.1,trim);block(.07,.16,13.25,3.04,.28,8.1,trim);
 for(let i=0;i<5;i++){block(.11,1.65,1.29,-3.21,1.8,1.98+i*2.08,trim);block(.15,1.54,1.21,-3.14,1.8,1.98+i*2.08,glass);}
 block(1.3,.12,5.4,.3,.08,8.8,dark);block(1.17,.03,5.19,.3,.158,8.8,water);
 block(2.3,.12,.46,-2.20,.42,9.1,bench);block(.22,.38,.34,-3.14,.19,9.1,dark);block(.22,.38,.34,-1.28,.19,9.1,dark);
 const leaf=[mat(0x586740),mat(0x6b7950),mat(0x899161)],tree=mat(0x705b3d);
 for(const [x,z,h] of [[-1.62,7.2,2.1],[1.76,12.0,2.7],[-8.9,1.4,3.4]]){
  block(.15,h,.15,x,h/2,z,tree);
  for(let j=0;j<14;j++){const m=new T.Mesh(new T.IcosahedronGeometry(.42+(j%5)*.112,1),leaf[j%3]);m.position.set(x+Math.sin(j*2.35)*.84,h+.40+Math.sin(j)*.68,z+Math.cos(j*2.01)*.75);m.castShadow=true;m.scale.set(1,.75,1.12);sc.add(m);}
 }
 const hemi=new T.HemisphereLight(0xffedce,0x5e6e5f,2.1), sun=new T.DirectionalLight(0xffe9c6,2.4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=17;sun.shadow.camera.bottom=-17;sun.shadow.bias=-.001;sun.shadow.normalBias=.035;sun.target.position.set(0,0,6);sc.add(hemi,sun,sun.target);host.prepend(r.domElement);host.dataset.active='true';
 let loop=0, primed=false, w=0,h=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function paint(){const a=host.clientWidth,b=host.clientHeight;if(!a||!b)return;if(a!==w||b!==h){w=a;h=b;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}cam.lookAt(target);r.render(sc,cam);}
 function light(){const dusk=$('#forma-time').value==='dusk';sc.background=new T.Color(dusk?0x837e91:0xd3ddd2);sc.fog=new T.FogExp2(sc.background,.017);sun.position.set(dusk?-13:7,dusk?5:15,dusk?-4:3);sun.color.setHex(dusk?0xffa56e:0xffeac8);sun.intensity=dusk?1.45:3.05;hemi.intensity=dusk?.95:2.05;wall.color.setHex(palette[$('#forma-finish').value]||palette.plaster);}
 draw=(movement)=>{
   light();const eye=new T.Vector3(...views[view][2]);aim.set(...views[view][3]);
   if(!movement){paint();return}
   cancelAnimationFrame(loop);
   if(!primed||reduced.matches){cam.position.copy(eye);target.copy(aim);primed=true;paint();return}
   const from=cam.position.clone(),look=target.clone();let start;
   const step=t=>{start??=t;const p=Math.min(1,(t-start)/630),s=p*p*(3-2*p);cam.position.lerpVectors(from,eye,s);target.lerpVectors(look,aim,s);paint();if(p<1)loop=requestAnimationFrame(step);};loop=requestAnimationFrame(step);
 };
 new ResizeObserver(()=>paint()).observe(host);select(0);
}catch{status.textContent='Still illustration available. This browser could not open the 3D walkthrough.';}
