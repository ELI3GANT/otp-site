import fs from 'node:fs';import {emblemGeometry} from './mesh.mjs';
const g=emblemGeometry(JSON.parse(fs.readFileSync(new URL('./emblem.json',import.meta.url))));
const verts=g.getAttribute('position').array;
let rows=['# Official OTP alpha silhouette, 3D bevel geometry','o OTP_Physical_Emblem'];
for(let i=0;i<verts.length;i+=3)rows.push('v '+[verts[i],verts[i+1],verts[i+2]].map(v=>v.toFixed(6)).join(' '));
for(let i=0,j=0;i<verts.length/3;i+=3){if(j<g.groups.length&&g.groups[j].start===i){rows.push('usemtl '+(g.groups[j].materialIndex?'BronzeEdge':'ChampagneFace'));j++}rows.push(`f ${i+1} ${i+2} ${i+3}`)}
fs.writeFileSync(process.argv[2],rows.join('\n'));
