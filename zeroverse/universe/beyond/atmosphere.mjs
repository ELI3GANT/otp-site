import * as T from '../ascension/vendor/three.module.min.js';
const noise=`
float h(vec3 p){p=fract(p*.3183099+vec3(.14,.37,.61));p*=19.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
`;
export const edgeWindow=(x,y)=>{const smooth=(a,b,t)=>{const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)};return (1-smooth(.62,.97,Math.abs(x)))*(1-smooth(.60,.97,Math.abs(y)))*(1-smooth(.71,1.16,Math.hypot(x,y)));};
export function deepSky(scene,art){
 const mat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,uniforms:{art:{value:art},time:{value:0}},
 vertexShader:`varying vec3 R;void main(){R=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 R;uniform sampler2D art;uniform float time;${noise}
 void main(){
  vec3 ray=normalize(R),shift=ray*3.8+vec3(time*.003,.2,-1.);
  float field=n(shift),w=n(shift*2.18+field*2.),mist=pow(max(0.,field*.43+w*.57-.30),2.6);
  vec3 color=vec3(.0025,.0035,.009)+vec3(.054,.034,.078)*mist;
  vec2 p=ray.xy/ max(.11,-ray.z),q=(p-vec2(.135,.085))*vec2(.69,.98);
  vec2 warp=vec2(n(shift*2.1+time*.013),n(shift*2.47-time*.016))-.5;
  vec2 uv=q*.5+.5+warp*.023;
  float band=smoothstep(.10,.41,-ray.z);
  float win=band*(1.-smoothstep(.63,.94,abs(q.x)))*(1.-smoothstep(.62,.94,abs(q.y)))*(1.-smoothstep(.70,1.14,length(q)));
  vec3 plate=texture2D(art,clamp(uv,vec2(.025),vec2(.975))).rgb;
  color+=plate*win*(.64+.12*field);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`});
 const sky=new T.Mesh(new T.SphereGeometry(680,30,16),mat);sky.renderOrder=-100;sky.frustumCulled=false;sky.name='World-direction sky';scene.add(sky);
 return {mesh:sky,update(camera,time){sky.position.copy(camera.position);mat.uniforms.time.value=time;}};
}
export function featheredCloud(art,options={}){
 return new T.ShaderMaterial({uniforms:{art:{value:art},tint:{value:new T.Color(options.tint||0xb9b3ff)},strength:{value:options.strength??.72},time:{value:0}},
 transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false,
 vertexShader:`varying vec2 U;varying vec3 W;void main(){U=uv;W=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,
 fragmentShader:`varying vec2 U;varying vec3 W;uniform sampler2D art;uniform vec3 tint;uniform float time,strength;${noise}
 void main(){
  vec2 d=(U-.5)*2.;float f=(1.-smoothstep(.62,.97,abs(d.x)))*(1.-smoothstep(.60,.97,abs(d.y)))*(1.-smoothstep(.71,1.16,length(d)));
  if(f<=.001)discard;
  float base=n(vec3(U*6.,time*.038)),b=n(vec3(U*13.+base,time*.062));
  vec3 source=texture2D(art,clamp(U+vec2(base-.5,b-.5)*.056,.02,.98)).rgb;
  float y=dot(source,vec3(.2126,.7152,.0722));
  float alpha=f*strength*(.65+base*.35)*smoothstep(.009,.23,y);
  float nearFade=smoothstep(.8,5.,length(W-cameraPosition));
  gl_FragColor=vec4(source*tint,alpha*nearFade);
  #include <colorspace_fragment>
 }`});
}
export function ringMaterial(){
 return new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:{value:0}},
 vertexShader:`varying vec2 P;void main(){P=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 P;uniform float time;void main(){
  float r=length(P),a=atan(P.y,P.x),u=(r-11.)/4.9,mask=smoothstep(0.,.18,u)*(1.-smoothstep(.69,1.,u));
  float gaps=(.24+.40*sin(r*23.)*.5+.38*sin(r*71.)*.5)*(.70+.30*sin(a*4.-time*.08));
  float shade=mix(.66,1.,smoothstep(-.9,.65,cos(a+.33)));
  gl_FragColor=vec4(vec3(.47,.53,.62)*shade,clamp(mask*gaps*.45,0.,.42));
 }`});
}
export function eruptionCurtains(scene,center,tint=0xffb36a){
 const group=new T.Group();group.position.copy(center);scene.add(group);let id=0;
 const surfaces=[];
 for(const x of [-.32,1.67,3.56,5.04]){
  const mat=new T.ShaderMaterial({uniforms:{time:{value:0},boost:{value:0},origin:{value:x},phase:{value:id++*.231},tint:{value:new T.Color(tint)}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
  vertexShader:`uniform float time,boost,origin,phase;varying vec2 U;varying float Life;
   void main(){U=uv;float u=uv.x,v=uv.y-.5,cycle=fract(time*(.054+phase*.033)+phase);float pulse=smoothstep(0.,.24,cycle)*(1.-smoothstep(.53,.97,cycle));Life=.23+.58*pulse+.56*boost;
   float curl=sin(6.283*u*.8+time*.53+phase*8.)*(.09+v*.07),a=origin+(u-.53)*(.54+phase*.62)+curl*sin(u*3.14159)+v*.23;
   float bend=sin(u*3.14159),rad=3.06+bend*(.24+1.51*Life+v*.47)+bend*sin(u*15.+time*.91+phase*12.)*.15;
   vec3 p=vec3(cos(a)*rad,sin(a)*rad,.52+1.08*bend+v*.78+bend*sin(time*.43+u*9.)*.23);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 U;varying float Life;uniform float time,phase;uniform vec3 tint;${noise}
   void main(){float x=U.x,y=U.y;float b=n(vec3(x*14.-time*.73,y*6.7+phase,time*.22));float s=n(vec3(x*49.-time*1.8,y*18.+b*1.1,phase*17.));float t=n(vec3(x*116.-time*2.1,y*37.,b*2.));
   float threads=smoothstep(.32,.79,b*.40+s*.44+t*.16);float fall=pow(sin(x*3.14159),.47)*pow(max(0.,1.-abs(y-.51)*2.),.74);
   float opacity=threads*fall*Life*.57; if(opacity<.006)discard;
   vec3 hot=mix(tint*vec3(.99,.34,.14),tint*vec3(1.32,1.16,.80),threads*threads);
   gl_FragColor=vec4(hot,opacity);
   #include <colorspace_fragment>
   }`});
  const m=new T.Mesh(new T.PlaneGeometry(2,2,39,9),mat);m.frustumCulled=false;m.renderOrder=7;group.add(m);surfaces.push(m);
 }
 return {update(time,boost,tintValue,visible){group.visible=visible;for(const m of surfaces){const u=m.material.uniforms;u.time.value=time;u.boost.value=boost;u.tint.value.copy(tintValue);}}};
}
