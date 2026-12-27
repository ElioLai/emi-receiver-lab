// Original vector and CSS construction. Names on hardkeys remain English in both locales.
const $=s=>document.querySelector(s), id=x=>document.getElementById(x)
const qa=s=>Array.from(document.querySelectorAll(s))
let en=false
const T=(zh,eng)=>en?eng:zh
const str=(v,n=2)=>Number(v).toFixed(n)
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const svg=(shape,rect='0 0 24 24')=>`<svg viewBox="${rect}" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`
const glyph={
  book:svg('<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>'),
  globe:svg('<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>'),
  zoom:svg('<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>'),
  close:svg('<path d="M5 5l14 14M19 5L5 19"/>'),
  reset:svg('<path d="M3 10a9 9 0 1 1 1.5 7M3 4v6h6"/>'),
  power:svg('<path d="M7 5a9 9 0 1 0 10 0M12 2v9"/>'),
  split:svg('<path d="M1 3h12v7H1zM1 14h12v7H1zM15 12h7m-3-3 3 3-3 3M26 3h13v18H26z"/>','0 0 40 24'),
  focus:svg('<path d="M10 6h20v13H10zM2 12c1-6 7-9 17-9l-5-2M38 12c-1 6-7 9-17 9l5 2M3 12l2-3M37 12l-2 3"/>','0 0 40 24'),
  kbd:svg('<path d="M1 4h38v16H1ZM5 8h1m4 0h1m4 0h1m4 0h1m4 0h1m4 0h1M5 12h1m4 0h1m4 0h1m4 0h1m4 0h1m4 0h1M10 16h19"/>','0 0 40 24'),
  display:svg('<path d="M2 3h20v14H2zM12 17v4m-5 0h10"/>'),
  arrow:svg('<path d="M4 10l8-8 8 8h-5v10H9V10z"/>'),
  bulb:svg('<path d="M9 17c0-2-4-4-4-8a7 7 0 1 1 14 0c0 4-4 6-4 8ZM10 21h4"/>'),
  next:svg('<path d="M9 6l6 6-6 6"/>')
}
function btn(key,label,cl='',props=''){
 return `<button type="button" data-k="${key}" class="${cl}" ${props}>${label}</button>`
}
function key(k,txt=k,c=''){
 return btn(k,txt,'hard '+c,`aria-label="${k}"`)
}
function group(cls,keys){
 return '<div class="pad '+cls+'">'+keys.map(a=>Array.isArray(a)?key(...a):key(a)).join('')+'</div>'
}
const unitKeys=['GHz','MHz','kHz','Hz']
function numeric(){
 return '<div class="numeric">'+[7,4,1,0].map((n,i)=>{
  const row=n?[n,n+1,n+2]:[0,'.','−']
  return row.map(j=>key(String(j),j,'digit')).join('')+
    key(unitKeys[i],unitKeys[i]+'<small>'+['−dBm','dBm','dB','dB'][i]+'</small>','unit charcoal')+
    '<span>'+['s<br>V','ms<br>mV','µs<br>µV','ns<br>nV'][i]+'</span>'
 }).join('')+'<div>'+key('ESC','ESC','charcoal')+key('BACKSPACE','BACK<br>SPACE','charcoal')+key('ENTER','ENTER','charcoal')+'</div></div>'
}
function face(){
 const top=group('config',[
 ['FREQ','FREQ<em>CHANNEL</em>'],'SPAN',['AMPT','AMPT<em>SCALE</em>'],['AUTO SET','AUTO<br>SET'],
 'BW','SWEEP','TRACE','TRIG'])
 const mark=group('markers',['MKR',['PEAK SEARCH','PEAK<br>SEARCH','charcoal'],['MKR FUNC','MKR<br>FUNCT'],['MKR→','MKR ➞']])
 const meas=group('measurement',['MEAS',['MEAS CONFIG','MEAS<br>CONFIG'],'LINES',['INPUT/OUTPUT','INPUT /<br>OUTPUT']])
 const run=group('run',[['RUN SINGLE','RUN<br>SINGLE','charcoal'],['RUN CONT','RUN<br>CONT','charcoal']])
 const sys=group('system',[['PRESET','PRESET','preset'],['SAVE/RCL','SAVE /<br>RCL','charcoal'],['SETUP','SETUP','charcoal'],['PRINT','PRINT','charcoal'],['HELP','HELP','yellow'],['MODE','MODE','charcoal']])
 const bottom=group('bottom',[['Desktop',glyph.display],['Keyboard',glyph.kbd],'DISPLAY',['Split',glyph.split],['Focus',glyph.focus],'USER','HOME'])
 const arrows=group('arrows',[['Left',glyph.arrow,'charcoal'],['Up',glyph.arrow,'charcoal'],['Down',glyph.arrow,'charcoal'],['Right',glyph.arrow,'charcoal'],'UNDO','REDO'])
 id('front').innerHTML=`<div class="case">
 <div class="feet" aria-hidden="true"></div><div class="skin" aria-hidden="true"></div>
 <div class="handle first"></div><div class="handle last"></div>
 <div class="rail">${sys}<div class="usb">USB  ⑂<div><b></b><b></b></div></div><div class="power"><i></i><i></i>${key('Power',glyph.power)}</div></div>
 <div class="bezel">
  <div class="label"><b><svg viewBox="0 0 36 24"><path d="M1 14L6 14L11 2L16 21L21 9L26 14H35" fill="none" stroke="currentColor" stroke-width="2.5"/></svg> EMI LAB</b><span>RX · EMI TEST RECEIVER <small>SIMULATOR</small></span></div>
  <div class="screen-frame"><div id="lcd">
   <div class="lcd-main">
    <div id="info"></div><div id="bars"></div>
    <div id="scan"><div id="tracehead"></div><div class="chart"><canvas id="chart" aria-label="Scan · M1" tabindex="0"></canvas></div><div id="axis"></div></div>
   </div>
   <div id="menu"></div><div id="status" role="status"></div>
   <div id="overlay"></div><div id="editor"></div>
  </div></div>
  ${bottom}
 </div>
 <div class="right">
 <div class="topkeys">${top+mark+meas+run}</div>
 <div class="entry">${numeric()}<div class="navpad">
  <div class="knobwell"><button aria-label="Rotary knob" data-k="Knob" class="knob"><span></span></button></div>
  <b class="stamp">RX <small>LAB</small></b>${arrows}</div>
 </div>
 <div class="ports">
  <div class="tape"><span>AF OUTPUT</span><span>NOISE SOURCE CONTROL</span><span>PROBE POWER</span></div>
  <div class="portrow">♧<b class="phones"></b><b class="vol"></b>⊿<b class="bnc"></b><b class="multi"></b><b class="probe"></b></div>
  <div class="tape"><span>GEN OUTPUT 50Ω</span><span>RF INPUT 2　50Ω</span><span>RF INPUT 1　50Ω</span></div>
  <div class="portrow rf"><b class="cap"></b><small>△<br>DEMO</small>${btn('RF2','','socket','aria-label="RF Input 2"')}<small>△<br>SIM ONLY</small>${btn('RF1','','socket','aria-label="RF Input 1"')}</div>
 </div></div>
 </div>`
}

