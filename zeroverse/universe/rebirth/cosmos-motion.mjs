import * as T from '../ascension/vendor/three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const NOISE=`
float hash(vec3 p){p=fract(p*.3183099+vec3(.37,.64,.19));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),f.x),f.y),f.z);
}
`;
function addMesh(parent,g,m){const o=new T.Mesh(g,m);parent.add(o);return o;}
const fragSurface=`
varying vec3 P,V,N;uniform float time,event;uniform vec3 core,atmo;
${NOISE}
void main(){
 vec3 p=normalize(P);
 vec3 u=p*5.25+vec3(time*.063,-time*.045,time*.027);
 float a=noise(u),b=noise(u*2.1+4.8*a),c=noise(u*4.3+2.8*b);
 vec3 advection=p*31.+vec3(2.5*a,2.7*b,3.3*c)+vec3(time*.13,-time*.09,time*.074);
 float cells=noise(advection),fine=noise(advection*2.9+cells*1.9);
 float tub=pow(1.-abs(2.*b-1.),10.);
 float fissures=pow(clamp(1.-abs(cells-.50)*7.,0.,1.),2.2);
 float grit=.56*cells+.44*fine;
 float convect=pow(a,3.)*tub;
 float seething=.11+.19*a+.36*b+.16*c+.36*grit+.33*fissures+.39*convect;
 float mu=clamp(dot(normalize(N),normalize(cameraPosition-V)),0.,1.);
 float limb=.34+.66*pow(mu,.63);
 float rim=pow(1.-mu,9.)*.47;
 float spot=1.-.68*smoothstep(.55,.8,noise(p*7.8+vec3(11.,-9.,time*.014)));
 vec3 black=core*.11,granule=core*.68,hot=mix(atmo,vec3(1.,.82,.48),.38);
 vec3 col=mix(black,granule,smoothstep(.22,.67,seething)*spot);
 col+=hot*(.47*max(0.,seething-.58)+.46*rim+.12*event*convect);
 gl_FragColor=vec4(col*limb,1.);
 #include <colorspace_fragment>
}`;
export function sunSurface(){
 return new T.ShaderMaterial({uniforms:{time:{value:0},event:{value:0},core:{value:new T.Color(0xe3a052)},atmo:{value:new T.Color(0xffc582)}},vertexShader:`
 varying vec3 P,V,N;void main(){P=position;V=(modelMatrix*vec4(position,1.)).xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:fragSurface,toneMapped:false});
}
export function solarWeather(scene,center){
 const root=new T.Group();root.position.copy(center);scene.add(root);
 const corona=addMesh(root,new T.PlaneGeometry(15.2,15.2),new T.ShaderMaterial({
  uniforms:{time:{value:0},energy:{value:0},tint:{value:new T.Color(0xffb76d)}},
  vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 uv0;uniform float time,energy;uniform vec3 tint;${NOISE}
  void main(){vec2 p=(uv0-.5)*2.;float r=length(p),a=atan(p.y,p.x);float inner=.451;
  float x=max(0.,r-inner);vec3 d=vec3(cos(a),sin(a),0.);
  float g=noise(d*8.+vec3(x*6.,time*.05,0.)),f=noise(d*28.+vec3(x*17.,-time*.11,1.)),b=noise(d*43.+vec3(x*8.,0.,time*.10));
  float arc=pow(max(0.,sin(a*3.+time*.061)*.57+g*.6),3.);
  float veil=exp(-x*(8.+6.*f))*(.10+.23*f+.18*arc)+exp(-x*31.)*.31;
  float spikes=exp(-x*(8.+b*12.))*(.28+.18*energy)*pow(g*.45+f*.55,2.8);
  float alpha=(veil+spikes)*smoothstep(inner-.025,inner+.017,r)*(1.-smoothstep(.86,.99,r));if(alpha<.003)discard;
  gl_FragColor=vec4(tint*vec3(1.,.74+.15*g,.66+.20*f),alpha);
  #include <colorspace_fragment>
  }`,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
 corona.renderOrder=1;
 const moving=[];
 for(let i=0;i<22;i++){
  const geo=new T.BufferGeometry(),arr=new Float32Array(52*3);
  geo.setAttribute('position',new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage));
  const m=new T.LineBasicMaterial({color:i%5===0?0xffd6a1:i%3===0?0xf9803d:0xc54924,transparent:true,opacity:.45,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const o=new T.Line(geo,m);o.frustumCulled=false;root.add(o);moving.push({o,geo,arr});
 }
 const light=new T.PointLight(0xff9352,230,29,2);light.position.copy(center).add(V(1.4,.3,3.7));scene.add(light);
 function update(time,boost,cam,tint){
  corona.quaternion.copy(cam.quaternion);corona.position.copy(V(0,0,-.02));
  corona.material.uniforms.time.value=time;corona.material.uniforms.energy.value=boost;corona.material.uniforms.tint.value.copy(tint);
  light.color.copy(tint);light.intensity=168+boost*150+Math.sin(time*.63)*22;
  for(let i=0;i<moving.length;i++){
   const {o,geo,arr}=moving[i],family=Math.floor(i/6),local=i%6,phase=(time*.082+family*.273)%1;
   const a=-.72+family*1.85+Math.sin(time*.14+family)*.31;
   const strength=.16+Math.sin(Math.PI*phase)**2*(.79+local*.17)+boost*(family===0?1.28:.19);
   const width=.39+local*.049;
   o.material.opacity=(.09+.28*Math.sin(Math.PI*phase)**1.4+boost*.28)*(1-local*.055);
   for(let j=0;j<52;j++){const u=j/51,arch=Math.sin(Math.PI*u),angle=a+(u-.5)*width+Math.sin(u*10.+time*.62+local*.3)*.038*arch;
    const h=3.15+arch**1.23*strength+arch*Math.sin(u*14.+time*1.3+family)*(.058+local*.013);
    arr[j*3]=h*Math.cos(angle);arr[j*3+1]=h*Math.sin(angle);arr[j*3+2]=.79+arch*(.19+local*.085)+.21*Math.sin(u*8.+family);
   }
   geo.attributes.position.needsUpdate=true;
  }
 }
 return {update};
}
export function atmosphere(scene){
 const field=new T.Group();scene.add(field);
 let seed=8137;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const stone=new T.IcosahedronGeometry(1,0);
 const mat=new T.MeshStandardMaterial({color:0x5f536a,roughness:.94,metalness:.1});
 const rocks=new T.InstancedMesh(stone,mat,76);rocks.frustumCulled=false;field.add(rocks);
 const dummy=new T.Object3D(),seeds=[];
 const bands=[[5,1,5],[-.3,-1,53],[3,1,117],[2,1.8,185],[-2,4,256]];
 for(let i=0;i<76;i++){const b=bands[i%bands.length];seeds.push([b[0]+(rand()-.5)*23,b[1]+(rand()-.5)*12,b[2]+(rand()-.5)*16,rand(),rand(),rand()]);}
 const gas=[];
 for(const [i,z] of [12,49,104,190,260,329].entries()){
  const tm=new T.ShaderMaterial({uniforms:{time:{value:0},tint:{value:new T.Color([0x824c36,0x0c79aa,0xb04883,0x4269cd,0x6c439d,0xd05e8d][i])},seed:{value:19.2*i}},
  vertexShader:`varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 U;uniform float time,seed;uniform vec3 tint;${NOISE}
   void main(){vec2 p=(U-.5)*2.;float l=length(p);if(l>.98)discard;
   vec3 a=vec3(p*2.7,seed+time*.1);float n=noise(a),x=noise(a*2.2+2.9*n),y=noise(a*4.3+2.1*x);float clouds=smoothstep(.39,.72,n*.42+x*.41+y*.17);
   float a0=clouds*(1.-smoothstep(.12,.98,l))*.21;
   gl_FragColor=vec4(tint*(.7+1.3*clouds),a0);
   #include <colorspace_fragment>
   }`,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const m=addMesh(field,new T.PlaneGeometry(31+i*1.5,16),tm);m.position.set(3+(i%3)*3,3,z-13);m.renderOrder=0;gas.push(m);
 }
 const cometMat=new T.LineBasicMaterial({color:0xbcdfff,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false});
 const comets=[];for(const z of [0,36,102,171,247]){const g=new T.BufferGeometry().setFromPoints([V(-2,.4,0),V(-.45,.12,0),V(0,0,0)]);const c=new T.Line(g,cometMat.clone());c.position.z=z;field.add(c);comets.push(c);}
 function update(time,sector,camera){
  for(const [i,[x,y,z,a,b,c]] of seeds.entries()){
   dummy.position.set(x+Math.cos(time*(.046+a*.024)+i)*1.9,y+Math.sin(time*.055+i*.87)*.5,z+Math.sin(time*.04+i)*.74);
   const scale=i%bands.length===0?.021+a**2*.047:.025+a**2*.14;dummy.scale.set(scale*(1.1+a),scale*(.56+b),scale*(.83+c));dummy.rotation.set(time*(.13+b*.19),time*(.08+c*.11),i);dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate=true;
  gas.forEach((g,i)=>{g.visible=Math.abs(g.position.z-camera.position.z)<55;g.position.y=2+Math.sin(time*.055+i)*.8;g.rotation.z=i*.14+time*.008;g.material.uniforms.time.value=time*(.35+.08*i);});
  comets.forEach((c,i)=>{let p=(time*(.038+i*.002)+i*.17)%1;c.position.x=-12+p*26;c.position.y=3.5-i*.12-p*2.1;c.material.opacity=Math.sin(p*Math.PI)**3*.56;});
 }
 return {update};
}
