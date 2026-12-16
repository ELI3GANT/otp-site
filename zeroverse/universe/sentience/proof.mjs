export function setupProof(){
 if(!('MediaRecorder'in window)||!HTMLCanvasElement.prototype.captureStream)return null;
 const out=document.createElement('canvas'), ctx=out.getContext('2d',{alpha:false});
 const wrap=document.createElement('div');wrap.className='acceptance-capture';
 const label=document.createElement('span');label.textContent='Acceptance capture';
 const button=document.createElement('button');button.type='button';button.textContent='Record render';
 const limit=document.createElement('select');limit.setAttribute('aria-label','Capture length');for(const n of [16,9,26]){const o=document.createElement('option');o.value=String(n);o.textContent=n+' s';limit.append(o);}
 wrap.append(label,limit,button);document.body.append(wrap);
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
   const a=doc.createElement('a');a.href=href;a.download='SENTIENCE-'+initial+'-'+Math.round(seconds)+'s.webm';doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),6000);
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
  ctx.fillStyle='#080a17dc';ctx.fillRect(0,out.height-46,out.width,46);
  ctx.fillStyle='#f6edf9';ctx.font='600 15px system-ui';ctx.fillText('OTP / SENTIENCE   '+sector+(phase?'  /  '+phase.toUpperCase():''),15,out.height-24,out.width-30);
  ctx.fillStyle='#c3b6d4';ctx.font='11px monospace';ctx.fillText((pos?'CAMERA '+pos.toArray().map(a=>a.toFixed(2)).join(' / ')+'     ':'')+((now-start)/1000).toFixed(2)+'s',15,out.height-8,out.width-30);
  recording.vt.requestFrame?.();
 }
 return {frame};
}
