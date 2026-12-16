export function setupProof(){
 if(!('MediaRecorder'in window)||!HTMLCanvasElement.prototype.captureStream)return null;
 const out=document.createElement('canvas'), ctx=out.getContext('2d',{alpha:false});
 const wrap=document.createElement('div');wrap.className='acceptance-capture';
 const label=document.createElement('span');label.textContent='Acceptance capture';
 const button=document.createElement('button');button.type='button';button.textContent='Record render';
 const limit=document.createElement('select');limit.setAttribute('aria-label','Capture length');for(const n of [32,12,26,48]){const o=document.createElement('option');o.value=String(n);o.textContent=n+' s';limit.append(o);}
 const layer=document.createElement('button');layer.type='button';layer.textContent='Atmosphere: corrected';
 const view=document.createElement('button');view.type='button';view.textContent='Angle: center';let variant='after',angle=0,changed;
 layer.onclick=()=>{variant=variant==='after'?'before':'after';layer.textContent='Atmosphere: '+(variant==='after'?'corrected':'original');changed?.(variant,angle)};
 view.onclick=()=>{angle=angle===0?1:angle===1?-1:0;view.textContent='Angle: '+(['left','center','right'][angle+1]);changed?.(variant,angle)};
 const mask=document.createElement('button');mask.type='button';mask.textContent='Panel wash: off';mask.onclick=()=>{const show=document.body.classList.toggle('show-legacy-panel');mask.textContent='Panel wash: '+(show?'original':'off')};wrap.append(label,limit,button,layer,view,mask);document.body.append(wrap);
 let recording=null,start=0,frames=0,lastAt=0,key='',m=0,timer=0,lastSector='';
 const captureSummary={frames:0,meanCaptureFps:0};
 button.onclick=()=>{
  if(recording){recording.stop();return;}
  const stream=out.captureStream(0),vt=stream.getVideoTracks()[0];
  const mime=['video/webm;codecs=vp8','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
  if(!mime){label.textContent='Video capture unsupported';return;}
  const data=[];let initial=String(document.body.dataset.infiniteSector||'sector');
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2200000});
  rec.ondataavailable=e=>{if(e.data.size)data.push(e.data);};
  rec.onstop=()=>{
   const seconds=(performance.now()-start)/1000;
   const href=URL.createObjectURL(new Blob(data,{type:'video/webm'}));
   let doc=document;try{if(window.parent!==window&&parent.location.origin===location.origin)doc=parent.document;}catch{}
   const a=doc.createElement('a');a.href=href;a.download='INFINITE-CREATION-'+initial+'-'+Math.round(seconds)+'s.webm';doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),6000);
   stream.getTracks().forEach(t=>t.stop());clearTimeout(timer);recording=null;button.textContent='Record render';limit.disabled=false;
   captureSummary.frames=frames;captureSummary.meanCaptureFps=frames/seconds;label.textContent=frames+' frames · '+captureSummary.meanCaptureFps.toFixed(1)+' fps captured';wrap.dataset.frames=String(frames);wrap.dataset.captureFps=captureSummary.meanCaptureFps.toFixed(2);
  };
  const mobile=innerWidth<620;out.width=mobile?450:960;out.height=mobile?780:540;
  rec.start();recording={rec,vt};start=performance.now();lastAt=0;frames=0;button.textContent='Stop and download';limit.disabled=true;timer=setTimeout(()=>{if(recording?.rec===rec)rec.stop()},Number(limit.value)*1000);
 };
 function frame(source,sector,phase,pos){
  if(!recording)return;
  const now=performance.now();if(now-lastAt<40)return;lastAt=now;frames++;
  ctx.fillStyle='#080814';ctx.fillRect(0,0,out.width,out.height);
  const factor=Math.min(out.width/source.width,out.height/source.height),w=source.width*factor,h=source.height*factor,x=(out.width-w)/2,y=(out.height-h)/2;
  ctx.drawImage(source,x,y,w,h);
  const ui=document.querySelector('#particle-dialog[open] #concept:not([hidden]) h3')?.textContent
    || document.querySelector('main .ui-active :is(h1,h2)')?.textContent.replace(/\s+/g,' ').trim() || '';
  if(ui&&sector!=='ORIGIN'&&!document.body.classList.contains('warp-on')){
   ctx.fillStyle='#0a0a16aa';ctx.fillRect(0,out.height-75,out.width,29);ctx.fillStyle='#f2e7ed';ctx.font='500 14px system-ui';ctx.fillText('ON SCREEN: '+ui,15,out.height-55,out.width-30);
  }
  ctx.fillStyle='#080a17dc';ctx.fillRect(0,out.height-46,out.width,46);
  ctx.fillStyle='#f6edf9';ctx.font='600 15px system-ui';ctx.fillText('OTP / INFINITE CREATION   '+sector+(phase?'  /  '+phase.toUpperCase():''),15,out.height-24,out.width-30);
  ctx.fillStyle='#c3b6d4';ctx.font='11px monospace';ctx.fillText((pos?'CAMERA '+pos.toArray().map(a=>a.toFixed(2)).join(' / ')+'     ':'')+((now-start)/1000).toFixed(2)+'s    '+(variant==='before'?'ORIGINAL COMPOSITOR':'CORRECTED COMPOSITOR')+(' · SPEED '+(document.querySelector('.cosmic-stage')?.dataset.cameraVelocity||'0')+' u/s'),15,out.height-8,out.width-30);
  recording.vt.requestFrame?.();
 }
 return {frame,onCompare(fn){changed=fn;}};
}
