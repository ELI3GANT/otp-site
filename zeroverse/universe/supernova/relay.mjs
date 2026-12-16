import * as T from '../ascension/vendor/three.module.min.js';

export function makeRelay(root, arc){
 const champagne=new T.MeshBasicMaterial({color:0xffd294});
 const edge=new T.MeshBasicMaterial({color:0x735441});
 const warm=new T.MeshBasicMaterial({color:0xf8ac73});
 const shell=new T.Group();shell.rotation.set(.38,-.28,.27);root.add(shell);
 // Broken metal bands instead of another glowing planet.
 for(let i=0;i<4;i++){
  const a=new T.Mesh(new T.TorusGeometry(2.92,.084,6,38,Math.PI*.40),edge);
  a.rotation.z=i*Math.PI/2+.16;shell.add(a);
  const b=new T.Mesh(new T.TorusGeometry(2.83,.019,4,38,Math.PI*.37),champagne);
  b.rotation.z=i*Math.PI/2+.18;shell.add(b);
 }
 const carriage=new T.Group();carriage.rotation.set(-.68,.29,-.28);root.add(carriage);
 for(let i=0;i<3;i++){
  const ring=new T.Mesh(new T.TorusGeometry(2.31,.031,5,34,Math.PI*.49),i===1?edge:warm);
  ring.rotation.z=i*2*Math.PI/3;carriage.add(ring);
 }
 const dish=new T.Group();dish.rotation.set(0,-.11,.19);root.add(dish);
 const frame=new T.Mesh(new T.TorusGeometry(1.26,.026,5,64,Math.PI*1.72),champagne);dish.add(frame);
 const core=new T.Mesh(new T.IcosahedronGeometry(.64,1),new T.MeshBasicMaterial({color:0xf7bb77}));dish.add(core);
 const ribs=new T.Mesh(new T.IcosahedronGeometry(.93,0),new T.MeshBasicMaterial({color:0xffdb9d,wireframe:true,transparent:true,opacity:.49}));dish.add(ribs);
 const signal=arc(3.46,[.28,.53,.12],0xd38a51,.5);root.add(signal);
 const markerGeometry=new T.BoxGeometry(.18,.045,.071);
 for(let i=0;i<16;i++){
  const angle=i*2*Math.PI/16;
  const marker=new T.Mesh(markerGeometry,i%4===0?champagne:edge);
  marker.position.set(Math.cos(angle)*3.15,Math.sin(angle)*3.15,.03);
  marker.rotation.z=angle;shell.add(marker);
 }
 const satellites=Array.from({length:3},(_,i)=>{
  const m=new T.Mesh(new T.OctahedronGeometry(.115,0),i===0?warm:champagne);root.add(m);return m;
 });
 function update(t){
  shell.rotation.z=.27+t*.033;carriage.rotation.z=-.28-t*.134;
  dish.rotation.y=-.11+t*.29;ribs.rotation.z=t*.14;
  core.material.color.setRGB(1,.54+.12*Math.sin(t*1.74),.26+.05*Math.sin(t*1.74));
  signal.rotation.z=.12+t*.042;
  for(let i=0;i<satellites.length;i++){const a=i*2*Math.PI/3+t*(.2+i*.044);satellites[i].position.set(3.52*Math.cos(a),2.25*Math.sin(a),.64*Math.sin(a+.62));satellites[i].rotation.set(a,t*.36,0)}
 }
 update(0);return {update};
}
