import * as T from '../ascension/vendor/three.module.min.js';

// An opaque horizon occludes the back of a tilted accretion disk. Two luminous
// bands are stylized photon arcs, not a physical gravitational-lensing solver.
export function makeUnknown(root) {
 const horizon=new T.Mesh(new T.SphereGeometry(2.47,48,32),new T.MeshBasicMaterial({color:0x010206,toneMapped:false}));horizon.position.z=.27;root.add(horizon);
 const disk=new T.Group();disk.rotation.set(.24,-.21,-.44);root.add(disk);
 const vertex=`varying vec2 P;void main(){P=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const makeGas=()=>new T.ShaderMaterial({uniforms:{clock:{value:0}},vertexShader:vertex,fragmentShader:`
 varying vec2 P;uniform float clock;
 float band(float r,float at,float w){float f=(r-at)/w;return exp(-f*f);}
 void main(){
   vec2 p=P;p.y*=1.47;float r=length(p);float a=atan(p.y,p.x);
   float f=clock/(.44+.19*r);
   float folds=sin(19.*a+8.1*r-f*.68)+.52*sin(37.*a-11.*r-f*.53)+.37*sin(71.*a+16.*r-f*.74);
   float shear=(.18+.82*pow(.5+.5*sin(28.*r-2.*a+folds),2.2));
   float arm=(.65+.35*sin(3.*a+4.7*r-f*.73));
   float w=band(r,3.33,.53)*.64+band(r,4.11,1.38)*.34+band(r,5.9,.82)*.075;
   float ap=smoothstep(2.44,2.81,r)*(1.-smoothstep(5.58,7.1,r))*w*shear*arm;
   vec3 c=mix(vec3(.22,.10,.50),vec3(.91,.235,.078),smoothstep(2.4,4.4,6.1-r));
   c=mix(c,vec3(1.,.70,.43),band(r,2.86,.23)*(.4+.6*arm));
   if(ap<.007)discard;
   gl_FragColor=vec4(c*(.96+.31*folds),ap);
   #include <colorspace_fragment>
 }`,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 const gas=makeGas();disk.add(new T.Mesh(new T.PlaneGeometry(14.3,10.6),gas));
 const makeArc=(behind)=>new T.ShaderMaterial({uniforms:{clock:{value:0},back:{value:behind?1:0}},vertexShader:vertex,fragmentShader:`
 varying vec2 P;uniform float clock,back;
 void main(){vec2 p=P;float theta=atan(p.y,p.x);vec2 n=vec2(p.x,p.y*(back>.5?1.01:.97));
 float r=length(n);float at=2.54+.05*sin(3.*theta+.2)+back*.19;
 float q=r-at;float rim=exp(-q*q/.0036);float halo=exp(-q*q/.081);
 float side=back>.5?smoothstep(-.45,.4,sin(theta)):smoothstep(-.96,.5,-sin(theta));
 float flare=.46+.26*sin(theta*6.-.31*clock)+.14*sin(theta*14.+.55*clock);
 float a=(rim*.74+halo*.17)*side*flare;if(a<.008)discard;
 vec3 c=mix(vec3(.34,.13,.92),vec3(1.,.58,.28),.62+.36*cos(theta-1.62));
 gl_FragColor=vec4(c*(1.+rim*.56),a);
 #include <colorspace_fragment>
 }`,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 const arcMats=[makeArc(true),makeArc(false)];
 for(let i=0;i<2;i++){const o=new T.Mesh(new T.PlaneGeometry(7.8,7.8),arcMats[i]);o.position.z=i?2.76:-2.3;o.rotation.z=i?-.20:.12;root.add(o);}
 const n=84, scratch=new T.Object3D(), debris=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,metalness:.23,roughness:.78,emissive:0x381e63,emissiveIntensity:.33}),n);
 disk.add(debris);const tracks=[];let seed=89139;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<n;i++){tracks.push([4.3+rand()*2.6,rand()*Math.PI*2,(rand()-.5)*1.34,.021+rand()*.082,rand()]);debris.setColorAt(i,new T.Color(i%7===0?0xf4ad76:i%4===0?0x747ad1:0x56496c));}
 function update(clock,visible,animate=true){
   root.visible=visible;if(!visible||!animate)return;
   gas.uniforms.clock.value=clock;arcMats.forEach(m=>m.uniforms.clock.value=clock);
   for(let i=0;i<n;i++){const [r,p,z,s,k]=tracks[i],a=p+clock*(.38/Math.pow(r/4,1.6))*(i%13===0?-.47:1);
    scratch.position.set(r*Math.cos(a),r*.54*Math.sin(a),z+.39*Math.sin(a*2.+p));scratch.rotation.set(clock*.37*k+p,clock*.23+p,clock*.14-p);scratch.scale.set(s*(1.7+k),s*.73,s);scratch.updateMatrix();debris.setMatrixAt(i,scratch.matrix);}
   debris.instanceMatrix.needsUpdate=true;
 }
 update(0,true);debris.computeBoundingSphere();debris.boundingSphere.radius=Math.max(7.9,debris.boundingSphere.radius);
 return {update};
}
