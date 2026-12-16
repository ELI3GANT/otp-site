import * as T from '../ascension/vendor/three.module.min.js';
export const flightCue=(ms)=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{const q=clamp(x);return q*q*(3-2*q)};
 const p=clamp(ms/5200);
 const k=p<.14?.13*smooth(p/.14):p<.38?.13+.87*smooth((p-.14)/.24):p<.64?1:p<.87?1-smooth((p-.64)/.23):0;
 const progression=p<.14?0:T.MathUtils.smootherstep((p-.14)/.73,0,1);
 return {p,k,progression,label:p<.14?'Anticipation':p<.38?'Acceleration':p<.64?'Light speed':p<.87?'Deceleration':'Arrival'};
};
export function makeFlight(){
 const screen=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{moment:{value:0},intensity:{value:0},aspect:{value:1},style:{value:0},color:{value:new T.Color(0x93c5ff)},bank:{value:0}},
 vertexShader:`varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 U;uniform float moment,intensity,aspect,style,bank;uniform vec3 color;
 float h(float n){return fract(sin(n*127.13)*43758.5453);}
 float lane(vec2 p,float phase,float count,float speed,float spread){
   float r=length(p),a=atan(p.y,p.x),a1=(a+3.14159)*count/6.28318;
   float i=floor(a1),x=fract(a1),j=h(i+count),bias=mix(.15,.84,h(i+19.));
   float z=fract(h(i+31.)+phase*speed*(.39+j*.66));
   float lead=pow(z,2.)*1.52+.055,tail=lead-(.016+intensity*spread)*(.32+j*.68)*(lead+.14);
   float ribbon=abs(x-bias+sin(r*6.+i*.3+phase)*intensity*.075);float edge=(1.-smoothstep(.013,.084+intensity*.065,ribbon));
   float stream=smoothstep(max(.037,tail-.14),max(.04,tail+.02),r)*(1.-smoothstep(lead-.045,lead+.055,r));
   float fade=smoothstep(.027,.23,r)*(1.-smoothstep(1.22,1.82,r));
   return edge*stream*fade*(.34+j*.77);
 }
 void main(){
  vec2 p=U-vec2(.50+bank*.10,.50+bank*.038);p.x*=aspect;
  float time=moment, r=length(p),a=atan(p.y,p.x);
  float gravity=step(3.5,style)*(1.-step(4.5,style));float mistRoute=step(1.5,style)*(1.-step(2.5,style));float solar=1.-step(.5,style);float bend=(.10+gravity*.63+mistRoute*.16)*intensity*(1.-smoothstep(.06,.95,r));
  float cosB=cos(bend),sinB=sin(bend);p=mat2(cosB,sinB,-sinB,cosB)*p;
  float s=lane(p,time,187.,.57+intensity*.99,.73)+lane(p*1.07,time,117.,.45+intensity*1.14,.49)*.82+lane(p*.98,time,79.,.36+intensity*.80,.95)*.43;
  float cur=sin(a*(3.+gravity*2.)+time*.31+style)*.5+.5;float flow=sin(r*(15.+gravity*12.)-time*18.+sin(a*(4.+solar*3.)+time*.56)*1.2);
  float cloud=exp(-pow(abs(r-.46-cur*.41)/(.15+mistRoute*.22+solar*.065),1.7))*(.30+.48*sin(a*7.+sin(r*5.)*2.-time*3.)*.5);
  float hole=exp(-r*r*31.)*.14;
  vec3 haze=color*(cloud*(.35+.15*flow+mistRoute*.23+solar*.15)+hole*(.22+gravity*.3));vec3 chroma=vec3(lane(p*1.018,time,187.,.57+intensity*.99,.73)*.088,0.,lane(p*.978,time,187.,.57+intensity*.99,.73)*.11);
  vec3 tint=mix(color,vec3(.91,.96,1.),clamp(s*.65,0.,.82));
  gl_FragColor=vec4((haze+chroma)*intensity+tint*(s*1.02), clamp(intensity*(s*.69+cloud*.35+hole),0.,.84));
  #include <colorspace_fragment>
 }`,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending
 }));
 quad.frustumCulled=false;screen.add(quad);const camera=new T.Camera();
 return {draw(renderer,options){const a=quad.material.uniforms;
   a.moment.value=options.t;a.intensity.value=options.strength;a.aspect.value=options.aspect;a.style.value=options.style;
   a.color.value.setHex(options.color);a.bank.value=options.bank;
   const state=renderer.autoClear;renderer.autoClear=false;renderer.render(screen,camera);renderer.autoClear=state;
 }};
}
