import * as T from '../ascension/vendor/three.module.min.js';
const v=(x,y,z)=>new T.Vector3(x,y,z);
const starsColor=[0xf6d8aa,0x86a8ff,0xc6f1ff,0xffefda,0xb0acff];
let rng=73093;const rnd=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
const pair=new T.Color();
export function glowMap(){
 const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),g=x.createRadialGradient(48,48,1,48,48,48);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.1,'rgba(255,255,255,.58)');g.addColorStop(.34,'rgba(255,255,255,.18)');g.addColorStop(.70,'rgba(255,255,255,.028)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,96,96);return new T.CanvasTexture(c)
}
export function envMap(renderer){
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
export function planetMat(core,atmo,mode=0){
 return new T.ShaderMaterial({uniforms:{core:{value:new T.Color(core)},atmo:{value:new T.Color(atmo)},type:{value:mode},clock:{value:0}},vertexShader:`
 varying vec3 dir; varying vec3 positionWorld;varying vec3 nWorld;
 void main(){dir=position;positionWorld=(modelMatrix*vec4(position,1.)).xyz;nWorld=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*vec4(positionWorld,1.);}
 `,fragmentShader:`
 varying vec3 dir;varying vec3 positionWorld;varying vec3 nWorld;uniform vec3 core,atmo;uniform float clock,type;
 ${nsrc}
 void main(){vec3 N=normalize(nWorld);vec3 p=normalize(dir);vec3 V=normalize(cameraPosition-positionWorld);
 float rim=pow(1.-max(0.,dot(N,V)),3.6);float light=dot(N,normalize(vec3(-.74,.48,.32)));
 float a=fb(p*4.2+vec3(6.,2.,clock*.019));float b=fb(p*18.+a*3.);float clouds=fb(p*7.2 + a*2.5 + vec3(0,0,2));
 float band=.5+.5*sin(p.y*29.+a*7.+b*2.6);
 vec3 terrain=mix(core*.29,core*1.56,smoothstep(.30,.75,b*.68+a*.32));
 terrain=mix(terrain,atmo*.85,smoothstep(.6,.79,clouds)*.34);terrain*=.72+band*.38;
 vec3 col=terrain*(.016+.88*smoothstep(-.16,.90,light))+atmo*rim*(.06+.77*max(0.,light+.34));
 if(type>.5){
 float lane=fb(p*12.1+vec3(a*3.3,clock*.011,clock*.009));
 float seed=fb(p*71.+lane*4.2+vec3(0.,clock*.02,0.));
 float ribbon=.5+.5*sin(14.*lane+p.y*12.3+seed*.5);
 float granule=smoothstep(.27,.69,seed);
 float heat=clamp((lane*.7+clouds*.30)*1.42,0.,1.);
 col=mix(core*.27,core*1.94,heat*.77+granule*.23)+atmo*(rim*.96+ribbon*granule*.06);
 }
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
}
export function starMesh(count,minZ,maxZ,spread,sz=1){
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
export function arc(rad,rotation,color,part=1){
 const pts=[];for(let i=0;i<=92;i++){let a=(i/92)*Math.PI*2*part;pts.push(v(rad*Math.cos(a),rad*Math.sin(a),0))}
 const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color,transparent:true,opacity:.47}));line.rotation.set(...rotation);return line;
}
