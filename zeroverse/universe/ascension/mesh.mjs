import * as T from './vendor/three.module.min.js';
const make = (pts,Cls) => {const p = new Cls(); pts.forEach(([x,y],i)=>i ? p.lineTo(x,y) : p.moveTo(x,y));p.closePath();return p;};
export function emblemGeometry(rings){
 const shapes=rings.map(({face,holes})=>{const s=make(face,T.Shape);s.holes=holes.map(p=>make(p,T.Path));return s;});
 const raw=new T.ExtrudeGeometry(shapes,{depth:.29,steps:1,bevelEnabled:true,bevelThickness:.023,bevelSize:.026,bevelSegments:2,curveSegments:1});
 const output=new T.BufferGeometry();let offset=0;
 const groups=[0,1].map(i=>raw.groups.filter(gr=>gr.materialIndex===i));
 for(const k of ['position','normal','uv']){
  const attr=raw.attributes[k], len=attr.itemSize, arr=new Float32Array(attr.array.length);let p=0;
  for(const material of groups)for(const span of material){const a=attr.array.subarray(span.start*len,(span.start+span.count)*len);arr.set(a,p);p+=a.length;}
  output.setAttribute(k,new T.BufferAttribute(arr,len));
 }
 groups.forEach((g,i)=>{const count=g.reduce((n,x)=>n+x.count,0);output.addGroup(offset,count,i);offset+=count;});
 raw.dispose();return output;
}
