const smooth=(a,b,x)=>{const y=Math.max(0,Math.min(1,(x-a)/(b-a)));return y*y*(3-2*y)};
const pulse=(t,begin,duration)=>{
 const u=t-begin;if(u<=0||u>=duration)return 0;
 return smooth(0,duration*.25,u)*(1-smooth(duration*.49,duration,u));
};
// Separate world time from camera movement and render eligibility.
export function solarScore(t){
 const second=Math.max(0,t),cycle=Math.floor(second/37),local=second-cycle*37;
 const drift=Math.sin(cycle*2.399)*1.25;
 const active=pulse(local,2.2+drift,6.2)*.48+pulse(local,13.3-drift,8.4)*.83+pulse(local,26.4+drift,7.9)*.61;
 const swell=.073+.058*Math.sin(second*.79)**2+active;
 return {strength:Math.min(1,swell),phase:second*.091,rank:active>.65?'prominence':active>.17?'eruption':'surface'};
}
const journeys=[
 {id:'solar',color:0xffb66f,shape:0,bank:.14,spread:23,density:1.03},
 {id:'orbital',color:0x81cbff,shape:1,bank:.13,spread:21,density:.91},
 {id:'nebula',color:0xb496ff,shape:2,bank:.17,spread:24,density:.86},
 {id:'galactic',color:0x81f1e5,shape:3,bank:.075,spread:25,density:1.07},
 {id:'gravity',color:0xeaa3ea,shape:4,bank:.19,spread:19,density:.81},
 {id:'genesis',color:0xffabbc,shape:5,bank:.15,spread:21,density:.93},
 {id:'beacon',color:0xfad1a4,shape:6,bank:.11,spread:24,density:.89}
];
export const journeyFor=i=>journeys[i]??journeys[0];
