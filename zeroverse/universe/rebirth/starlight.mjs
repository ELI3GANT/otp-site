import * as T from '../ascension/vendor/three.module.min.js';

export function velocityEnvelope(speed,drive=true){
 const x=Math.max(0,Math.min(1,(speed-1.8)/(drive?54:26)));
 return x*x*(3-2*x)*(drive?1:.61);
}
export function starlight(scene){
 let seed=17379;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const total=860, head=new Float32Array(total*3),sizes=new Float32Array(total),colors=new Float32Array(total*3);
 const stars=[];
 const palette=[0xcce1ff,0xfdd8ac,0xeaf2ff,0x96c8ff,0xfff2d8,0xffb9bf];
 for(let i=0;i<total;i++){
  const depth=i<240?0:i<610?1:2, anchor=-123+rnd()*612, angle=rnd()*6.28318;
  const radius=(depth===0?67:depth===1?26:13)*(.12+rnd()**1.53);
  const p=new T.Vector3(Math.cos(angle)*radius+Math.sin(anchor*.011)*4+1,Math.sin(angle)*radius*.74,anchor);
  const c=new T.Color(palette[Math.floor(rnd()*palette.length)]),j=rnd();
  sizes[i]=.68+j**7*1.53;head.set(p.toArray(),i*3);colors.set(c.toArray(),i*3);
  stars.push({p,c,j,depth,anchor});
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(head,3));g.setAttribute('size',new T.BufferAttribute(sizes,1));g.setAttribute('color',new T.BufferAttribute(colors,3));
 const starMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,toneMapped:false,
 vertexShader:`attribute float size;varying vec3 C;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float r=-v.z;C=color*(smoothstep(2.,9.,r)*(1.-smoothstep(205.,765.,r)));gl_Position=projectionMatrix*v;gl_PointSize=clamp(size*(.8+12./max(r,6.)),.75,4.2);}`,
 fragmentShader:`varying vec3 C;void main(){float a=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(C,exp(-a*a*5.)*(1.-smoothstep(.7,1.,a))*.73);
 #include <colorspace_fragment>
 }`});
 const pts=new T.Points(g,starMat);pts.frustumCulled=false;scene.add(pts);
 const count=total*4,lines=new Float32Array(count*3),shade=new Float32Array(count*3),opacity=new Float32Array(count);
 const lg=new T.BufferGeometry();
 lg.setAttribute('position',new T.BufferAttribute(lines,3).setUsage(T.DynamicDrawUsage));
 lg.setAttribute('tint',new T.BufferAttribute(shade,3).setUsage(T.DynamicDrawUsage));
 lg.setAttribute('intensity',new T.BufferAttribute(opacity,1).setUsage(T.DynamicDrawUsage));
 const lm=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,toneMapped:false,
 vertexShader:`attribute vec3 tint;attribute float intensity;varying vec3 C;varying float A;void main(){C=tint;A=intensity;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 C;varying float A;void main(){gl_FragColor=vec4(C,A);
 #include <colorspace_fragment>
 }`});
 const tails=new T.LineSegments(lg,lm);tails.frustumCulled=false;tails.visible=false;tails.renderOrder=4;scene.add(tails);
 const old=new T.Vector3(),filter=new T.Vector3(),d=new T.Vector3(),world=new T.Vector3(),n=new T.Vector3(),middle=new T.Vector3(),tip=new T.Vector3(),bend=new T.Vector3(),c=new T.Color(),dc=new T.Color();let recent=0,power=0;
 function sample(camera,now,clock,w,h,drive,profile,stop){
  const elapsed=Math.max(12,Math.min(240,now-recent));
  d.copy(camera.position).sub(old);if(!recent||now-recent>450||d.length()>88||stop)filter.set(0,0,0);
  else filter.lerp(d.multiplyScalar(1000/elapsed),1-Math.exp(-elapsed/65));old.copy(camera.position);recent=now;
  const speed=filter.length(),next=velocityEnvelope(speed,drive);
  power+=(next-power)*(1-Math.exp(-elapsed/83));tails.visible=power>.014;
  if(!tails.visible)return {speed,power};
  camera.updateMatrixWorld();camera.getWorldDirection(world);dc.setHex(profile.color);
  let v=0,gravity=profile.shape===4,nebula=profile.shape===2;
  for(const o of stars){
   n.copy(o.p).sub(camera.position);const range=n.dot(world),lim=o.depth===2?46:o.depth===1?122:265;
   if(range<3.4||range>lim||Math.abs(n.x)>range*1.64||Math.abs(n.y)>range*.91)continue;
   // A short exposure integrates the measured camera displacement. Stars stay world-anchored.
   const exposure=(.21+.18*o.depth)*power*(.70+.46*o.j);
   tip.copy(o.p).addScaledVector(filter,exposure);middle.copy(o.p).lerp(tip,.42);
   if(gravity||nebula){bend.crossVectors(n,world).multiplyScalar((gravity?.012:.006)*power*Math.sin(clock*.45+o.j*12.));middle.add(bend);tip.addScaledVector(bend,2.2);}
   const fade=Math.max(0,(1-range/lim))*.98*(.52+o.j*.48)*power;
   c.copy(o.c).lerp(dc,.44+o.depth*.075).multiplyScalar(1.58);
   for(const [where,l] of [[o.p,1],[middle,.59],[middle,.59],[tip,0]]){lines.set(where.toArray(),v*3);shade.set(c.toArray(),v*3);opacity[v++]=l*fade;}
  }
  lg.setDrawRange(0,v);for(const p of Object.values(lg.attributes))p.needsUpdate=true;return {speed,power};
 }
 return {sample,reset(){recent=0;power=0;filter.set(0,0,0);tails.visible=false;}};
}
