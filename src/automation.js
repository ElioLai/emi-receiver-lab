// Test Automation is a modal on the instrument, never a row of fictitious hardware keys.
const tabList={over:'Overview',table:'Scan Table',search:'Peak Search',list:'Peak List',traces:'Trace / Final Meas',results:'Final Peak List'}
const tabs=Object.keys(tabList)
const toggle=(k,b)=>`<span class="switch">${btn(k+':0','OFF',b?'':'chosen')}${btn(k+':1','ON',b?'chosen':'')}</span>`
const row=(title,content)=>`<div class="r"><span>${title}</span>${content}</div>`
const value=(k,title)=>btn('e:'+k,title,'value'+(edit?.key===k?' chosen':''))
const traceIcon='<rect x="0" y="0" width="42" height="30" fill="black" stroke="none"/><path d="M1 23l4-6 3 4 3-8 2 9 5-1 4-17 3 18 4-4 4 6 3-14 2 10 3 3" stroke="#ece33e" fill="none" stroke-width="1.1"/>'
const crossIcon='<path d="M19 5h6m-3-3v6M8 13h6m-3-3v6M33 10h6m-3-3v6" stroke="#f5242b"/>'
const gridIcon='<path d="M10 1h17l6 6v22H10Z" stroke="#838393" fill="white"/><path stroke="#1d899e" d="M12 8h19M12 12h19M12 16h19M12 20h19M12 24h19M17 8v16m7-16v16"/>'
function overview(){
 const box=(t,icon,file=false)=>`<div class="${file?'file':''}">${file?'':tabList[t]}${btn('auto:'+t,svg(icon,'0 0 42 30'),'','aria-label="Open '+tabList[t]+'"')}${file?tabList[t]:''}</div>`
 const gate=(k,v)=>btn('gate:'+k,svg('<path d="M0 12h8m8 0h8M8 12l8 '+(v?'0':'-6')+'"/>'),v?'junction chosen':'junction','aria-label="Include '+k+'" aria-pressed="'+v+'"')
 return `<div class="flow">
 ${box('table',traceIcon)}${gate('Peak',s.includePeak)}${box('search',traceIcon+crossIcon)}
 ${gate('Final',s.includeFinal)}${box('traces',traceIcon+crossIcon+'<path d="M1 2h11" stroke="#4ff"/>')}
 ${box('list',gridIcon,true)}${box('results',gridIcon,true)}</div>
 <div class="grid"><div>${row('Fixed Frequency',btn('~fixed','OFF'))}
 ${row('Scan Parameter',btn('auto:table','Scan Table','chosen'))}</div>
 <div>${row('Scan Count',value('count',s.count))}${row('Mode',s.interactive?'Interactive':'Automatic')}</div></div>`
}
function scanTable(){
 const range=[['Range Start',value('start',mhz(s.start,3))],['Range Stop',value('stop',mhz(s.stop,3))],
 ['Step Size',s.stepMode==='LIN'?value('step',s.step+' kHz'):btn('~step',str(spacing(s),2)+' kHz')],
 ['Res BW',value('bw',s.bw+' kHz')],['Meas Time',value('mt',s.mt+' ms')],['RF Attenuation',value('att',s.att+' dB')],
 ['Preamplifier',toggle('preamp',s.preamp)],['RF Input',btn('inputCycle',s.rf)]]
 return `<div class="scantable">
 <div class="range"><center>Range 1</center>${range.map(a=>row(...a)).join('')}</div>
 <div>${row('Scan Start',value('start',mhz(s.start,3)))}${row('Scan Stop',value('stop',mhz(s.stop,3)))}
 ${row('Step Mode','<span class="switch">'+['AUTO','LIN'].map(k=>btn('stepMode:'+k,k,k===s.stepMode?'chosen':'')).join('')+'</span>')}
 ${row('Time Domain Scan',btn('~tds','OFF'))}
 <div class="sum">${npts(s)} points　·　${str(npts(s)*s.mt*s.count/1000,3)} s*<p>${T('仅计驻留时间。这里练一个连续频段。','Dwell only. One training range.')}</p></div>
 <p>${T('修改后按 RUN SINGLE 重扫。步进与调谐旋钮各自独立。','Press RUN SINGLE to apply. Tuning step is separate.')}</p>
 </div></div>`
}
function searchPanel(){
 const group=(k,content)=>`<fieldset>${btn('kind:'+k,k,k===s.kind?'chosen':'','style="width:100%"')}${content}</fieldset>`
 return `<div class="grid">${group('Peaks',row('No. of Peaks',value('numPeaks',s.numPeaks)))}${group('Subranges',row('No. of Subranges',value('bands',s.bands))+row('Peaks/Subrange',value('perBand',s.perBand)))}
 ${row('Peak Excursion',value('excursion',s.excursion+' dB'))}${row('Margin',value('margin',s.margin+' dB'))}</div>
 <fieldset><legend>Select Limit Line</legend>
 <div class="chosenline"><b>DEMO　${s.ref} dBµV/m</b> <span>${s.assigned?'Trace 1':'—'}　${s.correction?'Compatible':'Unit mismatch'}</span>${value('ref',s.ref+' dBµV/m')}</div>
 ${row(btn('assign','Assign to Trace')+btn('unassign','Deselect All'),'Limitcheck '+toggle('check',s.check))}</fieldset>
 <p>${T('本例仅用 Trace 1 选点。','Selection uses Trace 1 only. ')}${useLimit()?T('筛选线 ','Cutoff ')+(s.ref-s.margin)+' dBµV/m':T('未按练习线筛选。','No limit filter.')}</p>`
}
function tracePanel(){
 const select=(k,options,active)=>'<div class="switch">'+options.map(x=>btn(k+x,names[x]||x,x===active?'chosen':'')).join('')+'</div>'
 return `<div class="grid">${row('Final Meas Time',value('finalTime',s.finalTime+' ms'))}${row('Interactive Mode',toggle('interactive',s.interactive))}</div>`+
 [0,1].map(i=>`<fieldset><legend>Trace ${i+1}</legend>
 ${row('Trace Mode',select('mode:'+i+':',['ClrW','MaxH'],s.mode[i]))}
 ${row('Scan Detector',select('scan:'+i+':',i?['pk','av','off']:['pk','av'],s.scan[i]))}
 ${row('Final Detector',select('final:'+i+':',['pk','qp','av','off'],s.final[i]))}
 </fieldset>`).join('')+
 `<p>${T('改扫描检波器后需重扫。此练习只从 Trace 1 取点，Trace 2 在同频做对照。','Rescan after changing scan detectors. Trace 1 supplies peaks. Trace 2 compares at the same frequencies.')}</p>`
}
function tableRows(final){
 if(!final)return list.map((r,i)=>({i,x:r.x,v:r.v,label:r.manual?'Manual':'1 '+names[scanCfg.scan[0]],note:r.manual?'TF':'Scan'}))
 const rows=[]
 results.forEach((r,i)=>{
  if(r.kind!=='measure'){
   rows.push({i,x:r.x,v:r.kind==='skip'?null:r.v,label:r.kind==='skip'?'Skipped':'Scan Max',note:r.kind==='skip'?'—':'Prescan'})
  }else r.detectors.forEach((d,t)=>{
   if(d!=='off')rows.push({i,x:r.x,v:r.reading[d],label:(t+1)+' '+names[d],note:r.time+' ms'})
  })
 })
 return rows
}
function peakPanel(final=false){
 let rows=tableRows(final)
 const over=final?results.length:list.length
 const head=`<div class="r"><b>${final?'Final Peak List':'Peak List'} · ${over}</b><span>${useLimit()?'Δ = Level − DEMO ('+s.ref+')':'Limit not applied'}</span></div>`
 const body=rows.map(r=>`<tr data-k="row:${r.i}" class="${r.i===selected?'selectedrow':''}" tabindex="0" aria-selected="${r.i===selected}">
 <td>${r.label}</td><td>${mhz(r.x,5)}</td><td>${r.v==null?'—':str(display(r.v))}</td><td>${useLimit()&&r.v!=null?str(r.v-s.ref):'—'}</td><td>${r.note}</td></tr>`).join('')
 let currently=results[selected]
 let explanation=final?(currently?.kind==='measure'?`${currently.site.az}° · ${currently.site.h} m · ${currently.site.v?'V':'H'}　${currently.site.hz} Hz　RBW ${currently.bw} kHz`:T('跳过及引用预扫值的行未做精测。','Skipped or scan-only rows are not final readings.')):T('单击选行，方向键移动。','Select a row, then use arrows.')
 return head+`<div class="sheet"><table><thead><tr><th>Trace/Detector</th><th>Frequency</th><th>${unit()}</th><th>Δ Limit · dB</th><th>Source</th></tr></thead>
 <tbody>${body||'<tr><td colspan="5">'+(final?'Run Final Test':'Peak Search / Insert Frequency')+'</td></tr>'}</tbody></table></div>
 <div class="rowbuttons">${final?btn('auto:list','Peak List')+btn('review','Review'):btn('e:insert','Insert Frequency')+btn('delete','Delete Frequency')+btn('sort','Sort by Delta Limit')}</div>
 ${row('Symbols '+toggle('symbols',s.symbols),btn('export','Peak List Export'))}<p>${explanation}</p>`
}
function autoView(){
 const panels={over:overview,table:scanTable,search:searchPanel,list:()=>peakPanel(),results:()=>peakPanel(true),traces:tracePanel}
 return `<div class="tabs">${tabs.map(k=>btn('auto:'+k,tabList[k],pane===k?'here':'')).join('')}</div>
 <div class="inside">${panels[pane]()}</div><div class="actions">${btn('search','Peak Search')+btn('runFinal','Run Final Test')}</div>`
}
function overlayView(){
 const el=id('overlay')
 if(!pane){el.innerHTML='';return}
 const titles={mode:'Mode',save:'Save / Recall',disp:'Display',lines:'Limit Lines',kb:'Keyboard',setup:'Setup'}
 const automation=tabs.includes(pane)
 let body=''
 if(automation)body=autoView()
 else if(pane==='mode')body=`<div class="rowbuttons">${btn('measMode','Receiver','chosen')+btn('~spectrum','Spectrum')+btn('~realtime','Real-Time Spectrum')}</div>
 <p>${T('当前练习使用接收机模式。频谱分析和实时频谱的功能与菜单不在本课。','This lesson uses Receiver mode. Analyzer and real-time menus are outside this exercise.')}</p>`
 else if(pane==='save')body=`<div class="rowbuttons">${btn('save','Save Settings')+btn('recall','Recall Settings','',lastConfig?'':'disabled')+btn('report','Training CSV')}</div>
 <p>${T('设置仅保存在当前页面内，关闭后清除。导出的 CSV 是本课记录。','Settings remain in this page only. The CSV contains exercise results.')}</p>`
 else if(pane==='disp')body=`<div class="rowbuttons">${btn('both','Bargraph + Scan')+btn('onlyScan','Scan')+btn('onlyBar','Bargraph')}</div>`
 else if(pane==='lines')body=`${row('DEMO  '+s.ref+' dBµV/m',toggle('assigned',s.assigned))}${row('Limit Check',toggle('check',s.check))}
 ${row('DEMO level',value('ref',s.ref))}<p>${T('水平练习线不代表任何产品限值。','Horizontal training line only.')}</p>`
 else if(pane==='setup')body=`<h3>EMI Lab · Receiver</h3><p>${T('教学面板参考 ESR 用户手册第 13 版，固件 3.66。未仿真操作系统、许可证、校准和远程控制。','Teaching panel based on ESR manual v13, FW 3.66. No OS, licensing, calibration or remote control.')}</p>${btn('read:scope','Scope & references')}`
 if(!automation)body='<div class="inside">'+body+'</div>'
 el.innerHTML=`<div class="panel"><div class="titlebar">${automation?'Test Automation':titles[pane]}<span>SIM　${btn('ESC','×','','aria-label="Close dialog"')}</span></div>${body}</div>`
 const item=el.querySelector('tr.selectedrow'),sheet=el.querySelector('.sheet')
 if(item&&sheet)sheet.scrollTop=Math.max(0,item.offsetTop-sheet.offsetTop-item.offsetHeight*2)
}

