// SI prefixes are part of variable conventions: MHz, kHz for bandwidth/step, ms for time.
const deg=Math.PI/180, round=x=>Math.round(x*1e7)/1e7
const db=a=>20*Math.log10(Math.max(a,1e-10))
const names={pk:'Max Peak',qp:'Quasipeak',av:'Average',off:'None'}
const tags={pk:'PK',qp:'QP',av:'AV',off:'OFF'}
const colors={pk:'#ffe928',qp:'#ff38cc',av:'#e5e5e3'}
const trColors=['#fae433','#408cff']
const cfgDefault=()=>({
 start:30,stop:130,step:50,bw:120,stepMode:'LIN',mt:1,count:1,
 scan:['pk','av'],final:['qp','av'],mode:['ClrW','ClrW'],
 interactive:true,includePeak:false,includeFinal:false,finalTime:1000,
 kind:'Peaks',numPeaks:6,bands:5,perBand:1,excursion:6,margin:10,
 ref:48,assigned:true,symbols:true,check:true,linear:true,
 rx:118.99,rxStep:100,tune:'Manual',rbw:120,mtBar:1000,bars:['qp','av'],maxhold:false,
 correction:true,att:10,preamp:false,min:0,range:80,rf:1,
 m:48.05,marker:true,track:false,nextMode:'abs',mtrace:0,rxCoupled:true,
 view:'both',site:{az:0,h:1,v:0,hz:20,delay:0},barRun:true
})
// Synthetic sources: carrier, optimum corrected field, azimuth, height, polarization, pulse gate.
// No commercial product data. Samples are output-referred, not antenna-calibration files.
const tones=[
 [37.213,40,180,2,0,0],[48.026,54,90,2.5,1,0],
 [60.01,42,270,1.5,0,0],[72.065,59,135,3,0,1],
 [83.988,41,0,2,1,0],[96.02,52,225,2,0,0],
 [108.008,40,45,1,1,0],[118.99,46,315,1.5,0,1],[126.024,38,0,3,0,0]]
const factor=8 // Antenna factor 16 dB/m + cable loss 2 dB − external gain 10 dB.
const unit=()=>s.correction?'dBµV/m':'dBµV'
const display=v=>v-(s.correction?0:factor)
const useLimit=()=>s.assigned&&s.check&&s.correction
const nearest=(x)=>tones.reduce((a,b)=>Math.abs(a[0]-x)<Math.abs(b[0]-x)?a:b)
const spacing=c=>c.stepMode==='AUTO'?c.bw/3:c.step
const npts=c=>Math.floor((c.stop-c.start)*1000/spacing(c)+1e-7)+1
const maxPointCount=45000
const pulseMs=.2
// Normalized intermittent envelope and an educational weighting model.
// Filter reference times per ESR v13 p.139, C/D. The second stage is only a single pole.
// No IF transient, actual CISPR indicating instrument or compliance tolerances modeled.
function pulseResponse(mt,site,collect=false){
 const period=1000/site.hz,offset=site.delay?period/2:0
 let y=0,z=0,peak=0,total=0,hits=0
 const samples=[]
 function segment(t,d,on){
  if(d<=1e-10)return
  const tau=on?1:550
  // Continuous solution for two first-order stages in series. Sample intermediate maxima.
  const q0=y,g0=z
  const steps=collect?Math.min(90,Math.ceil(d/Math.max(.02,mt/600))):1
  function at(u,keep){
   const a=Math.exp(-u/tau),b=Math.exp(-u/100)
   y=on+(q0-on)*a
   z=on+(g0-on)*b+(q0-on)*tau/(tau-100)*(a-b)
   peak=Math.max(peak,z)
   if(keep)samples.push([t+u,on,y,z])
  }
  // When y = z the second stage is at an extremum.
  const ratio=1-(g0-on)*(tau-100)/((q0-on)*tau)
  if(ratio>0){
   const u=Math.log((ratio*tau)/100)/(1/100-1/tau)
   if(u>0&&u<d)at(u,false)
  }
  if(collect)samples.push([t,on,q0,g0])
  for(let i=1;i<=steps;i++)at(i*d/steps,collect)
 }
 if(offset>0)segment(0,Math.min(offset,mt),0)
 for(let t=offset;t<mt-1e-8;t+=period){
  hits++
  let d=Math.min(pulseMs,mt-t)
  total+=d
  segment(t,d,1)
  segment(t+d,Math.min(period-d,mt-t-d),0)
 }
 return {pk:hits?1:0,qp:peak,av:total/mt,hits,samples}
}
function floorAt(x,bw,c){
 // Smooth broadband trend plus a repeatable fine noise texture. No PRNG between sweeps.
 let trend=17+5*Math.cos((x-33)/21)+3.3*Math.sin(x/6.9)+1.4*Math.cos(x/2.3)
 let ripple=Math.sin(x*113.1)+1.6*Math.sin(x*45.3)+2.2*Math.sin(x*921.85)+.9*Math.cos(x*70.66)
 return trend+ripple+10*Math.log10(bw/120)+(c.att-10)*.17-(c.preamp?2.4:0)
}
function level(x,bw,site,c=s,pulse=null){
 const [f,dbm,az,h,pol,gated]=nearest(x)
 const floor=floorAt(x,bw,c)
 // One-lobe didactic pattern, not a propagation solver.
 const line=dbm-3*(1-Math.cos((site.az-az)*deg))-1.6*Math.abs(h-site.h)-(pol===site.v?0:5)-6*((x-f)*2000/bw)**2
 const noise={pk:floor+2,qp:floor-1,av:floor-4}
 const out={gated:!!gated&&line>noise.pk,source:f,off:NaN}
 for(const k of ['pk','qp','av']){
  const ratio=gated&&pulse?pulse[k]:1
  out[k]=Math.max(noise[k],line+db(ratio))
 }
 return out
}
function live(mt=s.mtBar,x=s.rx,bw=s.rbw){
 const pulse=pulseResponse(mt,s.site)
 return {...level(x,bw,s.site,s,pulse),hits:pulse.hits}
}
function sample(c){
 const arr=[],response=pulseResponse(c.mt,c.site)
 for(let i=0;i<npts(c);i++){
  const x=round(c.start+i*spacing(c)/1000),r=level(x,c.bw,c.site,c,response)
  arr.push({x,y:c.scan.map(type=>r[type])})
 }
 return arr
}
function pointAt(x,arr=trace){
 if(!arr.length)return null
 const i=Math.round((x-arr[0].x)*1000/spacing(scanCfg))
 return arr[clamp(i,0,arr.length-1)]
}
// Local peaks require a rise and fall of at least excursion on both sides.
// A peak on the first or last sample is deliberately flagged for manual review.
function candidates(t=0,ex=s.excursion){
 const found=[]
 for(let i=1;i<trace.length-1;i++){
  const p=trace[i],v=p.y[t]
  if(!Number.isFinite(v)||v<trace[i-1].y[t]||v<=trace[i+1].y[t])continue
  const edge=dir=>{
   for(let j=i+dir;j>=0&&j<trace.length;j+=dir){
    const next=trace[j].y[t]
    if(next>v)return false
    if(v-next>=ex)return true
   }
   return false
  }
  if(edge(1)&&edge(-1))found.push({x:p.x,v,t})
 }
 return found.sort((a,b)=>b.v-a.v||a.x-b.x)
}
function reduced(){
 // This profile uses trace 1 as the automatic candidate source, with trace 2 for comparison.
 let pool=candidates()
 if(useLimit())pool=pool.filter(a=>a.v>=s.ref-s.margin)
 if(s.kind==='Peaks')return pool.slice(0,s.numPeaks)
 const used=Array(s.bands).fill(0)
 return pool.filter(a=>{
  let ix=clamp(Math.floor((a.x-scanCfg.start)/(scanCfg.stop-scanCfg.start)*s.bands),0,s.bands-1)
  return used[ix]++<s.perBand
 })
}
function samePoint(a,b){return Math.abs(a-b)<1e-6}
const missing=()=>reduced().filter(a=>!list.some(b=>samePoint(a.x,b.x)))
function bestSetup(x){
 let best=-Infinity,site={...s.site}
 for(let v=0;v<=1;v++)for(let az=0;az<360;az+=5)for(let i=10;i<=40;i++){
  const p={...s.site,v,az,h:i/10},val=level(x,s.rbw,p).pk
  if(val>best){best=val;site=p}
 }
 return site
}
function finePeak(x){
 let max=-Infinity,at=x
 for(let i=-150;i<=150;i++){
  let f=round(x+i/1000)
  if(f<30||f>130)continue
  let v=level(f,s.rbw,s.site).pk
  if(v>max){max=v;at=f}
 }
 return at
}
const fc=v=>Math.max(30,Math.min(130,round(v)))
const mhz=(v,n=7)=>str(v,n)+' MHz'
function tuneStep(cursor=false){
 if(s.tune==='Manual')return s.rxStep/(cursor?1000:100000)
 if(s.tune==='Harmonic')return s.rxStep/1000
 const digits=s.tune==='Fine'?(cursor?5:7):(cursor?2:4)
 return 10**(Math.floor(Math.log10(s.rx))+1-digits)
}
function project(x){
 let a=scanCfg.start,b=scanCfg.stop
 return s.linear?(x-a)/(b-a):Math.log(x/a)/Math.log(b/a)
}
function unproject(r){
 let a=scanCfg.start,b=scanCfg.stop
 return s.linear?a+r*(b-a):a*(b/a)**r
}

