// In this mode a tap explains a control without dispatching an instrument command.
function keyNote(k){
 const entries={
 PRESET:['恢复预设','Preset','载入默认状态，之前的撤销记录会失效。本机只恢复教学预设。上机时先确认配置已保存。','Restores defaults and clears undo history. This page restores a teaching preset. Preserve the lab setup first.','scope'],
 'SAVE/RCL':['保存和调用','Save and recall','在实机管理测量设置和数据。本课保存一份页面内设置，刷新后清空。精测数据另行导出。','Manages settings and data. Here one preset lives in the page until reload. Export final data separately.','report'],
 SETUP:['系统配置','Instrument setup','核对设备、固件和系统配置。训练器提供版本与范围说明，不接管实机。','Check instrument configuration and firmware. Here it opens training scope and version.','scope'],
 PRINT:['硬拷贝','Hardcopy','实机用于打印设置和硬拷贝，保留现场证据时还需要设置和原始结果。','Controls printing and captures. Keep setup and raw results in addition to pictures.','report'],
 HELP:['上下文帮助','Context help','真实接收机有随功能变化的帮助。这里按最近的操作打开讲解。','Real instruments offer contextual help. This page opens the topic for the current operation.','screen'],
 MODE:['应用模式','Application mode','先确认 Receiver。Spectrum 模式也能见到峰，但测量流程和可用参数不同。','Check for Receiver first. Spectrum also shows peaks, with different setup and analysis.','screen'],
 FREQ:['接收机频率','Receiver frequency','定频查看信号，先键入数字，再按正确单位键。FREQ 里手动步长控制旋钮和方向键，不等于扫描步进。','Tune by typing a number and pressing a unit. Frequency steps affect the knob and arrow keys, separately from scan spacing.','entry'],
 SPAN:['频宽显示','Span','接收机模式下的 IF Span 依赖 IF 分析选件。这里要改扫频范围，请走 SWEEP → Edit Scan Table。','IF Span requires IF analysis in Receiver mode. Set the scan bounds using SWEEP and Edit Scan Table.','scan'],
 AMPT:['显示刻度与射频输入','Scale and input','Grid Range 改显示范围。RF Atten 与前放影响前端条件。内部增益通常已计入显示，不能当外部修正再扣一次。','Grid Range changes scale. Attenuation and preamp influence the front end. Do not subtract internally compensated gain again.','levels'],
 'AUTO SET':['自动设置','Automatic settings','实机可按模式自动调整参数。自动选择的参数仍需对照试验方法复核，本课不模拟自动量程。','May adjust settings by mode. Verify selections against the method. This course omits auto ranging.','levels'],
 BW:['分辨率带宽','Resolution bandwidth','设置当前接收机滤波带宽。扫频表中各段有自己的 Res BW。QP 的默认带宽与频段耦合。','Sets the tuned filter. The scan table owns its range bandwidth. QP defaults are band-coupled.','bandwidth'],
 SWEEP:['配置扫描','Scan settings','打开 Edit Scan Table 核对起止频率、步进、带宽和测量时间。更改下次扫描的参数不会重算旧迹线。','Edit Scan Table contains bounds, step, bandwidth and time. Future settings do not recompute a stored sweep.','scan'],
 TRACE:['迹线','Trace','选择检波器和迹线更新方式。Clear Write 会覆盖，Max Hold 保留逐点最大值。','Select detectors and update modes. Clear Write replaces data. Max Hold retains maxima by frequency.','traces'],
 TRIG:['触发','Trigger','触发回答何时开始采集。这里仅模拟自由运行，外部脉冲实验可改变首脉冲相位。','Trigger controls when acquisition begins. Free run only here. Use the pulse lab to shift pulse phase.','timing'],
 MKR:['标记','Marker','读出扫频数据中的一个位置。Tune to Marker 让接收机跟过去，Marker Track 则使后续标记移动也带动调谐。','Read a trace position. Tune to Marker transfers its frequency once. Marker Track couples later moves too.','marker'],
 'PEAK SEARCH':['峰值搜索','Peak search','本课在曲线页对活动标记找峰，在 Test Automation 内生成候选表。为避免歧义，练标记用 MKR ➞ 中的 Peak，批量选点用对话框底部 Peak Search。','This lesson searches for a marker peak on the chart and builds a list in Test Automation. Prefer MKR ➞, Peak for the former and the bottom Peak Search for the latter.','selection'],
 'MKR FUNC':['附加标记功能','Marker functions','附加分析功能取决于模式。移动标记与寻找下一个峰使用 MKR 和 MKR ➞。','Extra analysis depends on mode. Use MKR and MKR ➞ for marker position and next peak.','marker'],
 'MKR→':['标记定位','Marker positioning','按 Peak 找最大峰，Next Peak 找下一个。Next Mode 决定按幅度或向左、向右找。','Peak locates the highest maximum. Next Peak follows Next Mode by level or direction.','marker'],
 MEAS:['测量与显示','Measurement and display','常用入口。可设电平条检波器、定频测量时间、加入候选频率和打开 Test Automation。','Choose the bar detector, set bar time, add the tuned frequency or open Test Automation.','screen'],
 'MEAS CONFIG':['测量配置','Measurement configuration','切换持续与单次电平条、保持条形图最大值，也可进入测试自动化。注意区分条形图保持和整条迹线保持。','Switch continuous/single bar readings, hold the bar maximum or open automation. Bar hold differs from whole-trace hold.','traces'],
 LINES:['显示线与限值线','Display and limit lines','本课内置一条场强练习线。实际限值要按产品和试验条件选择，并分配到相符的迹线。','One field-strength practice line is provided. Use applicable limits and assign compatible traces in the lab.','levels'],
 'INPUT/OUTPUT':['输入与输出','Input and output','识别输入端口与信号路径。本课两路为同一仿真信号。这里不核对任何真实设备的接线或输入额定值。','Identify the input path. Both inputs share the simulation. Real connections and ratings are not validated.','scope'],
 'RUN SINGLE':['单次运行','Single run','按当前次数和序列运行后停下，便于查找标记。若自动化已接通后续阶段，还会进行选点或精测。','Runs the configured count and sequence, then stops. Enabled automation stages may also search or measure.','scan'],
 'RUN CONT':['连续运行','Continuous run','反复扫描。与 Max Hold 配合可观察变化，本课连续扫描期间通过 Hold Scan 暂停。','Repeated sweeps. Combine with Max Hold to study changes, or use Hold Scan to pause.','traces'],
 ENTER:['确认','Enter','无量纲输入直接确认。频率输入时相当于 Hz；要输入 MHz，直接按 MHz。','Confirms a dimensionless value. In a frequency field this means Hz. Use MHz for megahertz.','entry'],
 ESC:['退出或取消','Escape','取消还没提交的数字，或退出当前对话框。训练器在测量菜单外还可按 ESC 返回当前测量。','Cancel uncommitted digits or exit a dialog. In the trainer ESC also returns to the active measurement menu.','entry'],
 BACKSPACE:['退格','Backspace','编辑数字时删除末位，无活动输入时可调回上次输入的值。','Deletes the last typed digit or restores the previous numeric setting outside entry.','entry'],
 Knob:['旋转与按压','Turn and press','旋转做微调，按下相当于 ENTER。列表中改变选中行。可用滚轮、拖动或点按。','Turn to tune or move through a list. Press to confirm. Scroll, drag or click.','entry'],
 HOME:['根菜单','Root menu','打开当前应用的根菜单，不清空测量数据。它和 PRESET 不同。','Return to the current application’s root without resetting the instrument.','screen'],
 DISPLAY:['显示内容','Display','在本课中切换电平条、扫频图和组合显示。看不到曲线时先查显示方式。','Choose bargraph, scan or both. Check the view if the trace disappears.','screen'],
 Split:['最大化与分屏','Maximize / split','切换聚焦区域的最大化显示。本练习在扫频图和组合显示之间切换。','Toggle the focused display size. Here this switches between scan and combined view.','screen'],
 Focus:['切换焦点','Switch focus','实机用于在表格与图形间移动焦点。本练习可在候选表和曲线间切换。','Move focus between a table and diagram. Here this toggles the candidate list.','selection'],
 Keyboard:['屏幕键盘','On-screen keyboard','选择数值字段后可打开屏幕数字键盘。录入后按字段需要的单位键。','Open the on-screen keypad after selecting a numeric field. Commit using its unit.','entry']
 }
 if(['Up','Down','Left','Right'].includes(k))return ['方向键','Cursor keys','上下在数值字段里大步调节，在列表里移动行。此处左右键也可移动选中项。','Up and down take larger steps or move between rows. Left and right also navigate selections here.','entry']
 if(['UNDO','REDO'].includes(k))return ['恢复操作','Undo / redo','本课支持撤销与重做常用设置。复位、重新扫描和精测后清空可撤销记录。','This exercise reverses common setting changes. Reset, a new scan and final measurement clear history.','entry']
 if(unitKeys.includes(k))return ['单位结束输入','Unit completes entry','本键给频率指定 '+k+'，给时间指定 '+unitOptions('mt')[unitKeys.indexOf(k)]+'。检查编辑框标题再确认。','Commits '+k+' for frequency and '+unitOptions('mt')[unitKeys.indexOf(k)]+' for time. Check the field title.','entry']
 if(/^[0-9.−]$/.test(k))return ['数据输入','Data entry','先打开参数输入框，再输入数字和小数点。负号仅适用于允许负数的参数。','Choose a field first. Enter digits and decimal point. The sign key applies only to signed parameters.','entry']
 return entries[k]
}
function showKey(k){
 const item=keyNote(k)
 if(!item){explain(k.replace(/^~/,''));return}
 const [cn,eng,zh,description,lesson]=item
 id('reader').className='compact'
 id('reading').innerHTML=`<div class="readerHead"><strong>${k} · ${T(cn,eng)}</strong>${btn('close',glyph.close,'blue','aria-label="Close"')}</div>
 <div class="note"><p>${T(zh,description)}</p><div class="row wrap">${btn('keyHelp',T('再认一个键','Another key'),'tinted')+btn('lesson:'+lesson,T('查看原理','Concepts'),'blue')}</div></div>`
 if(!id('reader').open)id('reader').showModal()
}

