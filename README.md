# EMI Lab · EMC 测量接收机

> [!IMPORTANT]
> **[MIT + Commons Clause 1.0](LICENSE)**
>
> 个人和企业均可免费使用、修改和分享。**禁止直接转售或换名出售**，也不得对价值全部或主要来自本软件功能的产品或服务收费。可以集成到有独立价值的商业产品中，前提是其价值并非全部或主要来自本软件。分发副本或实质性部分时，请保留版权声明和完整许可（含 Commons Clause）。
>
> Free to use, modify and share, including for internal business use. **No direct resale or rebranding for sale.** You may integrate this software into commercial products, but you may not charge for products or services whose value derives entirely or substantially from its functionality. Include the copyright and full license notices, including the Commons Clause, in copies or substantial portions.

**[在线打开虚拟接收机](https://eliolai.github.io/emi-receiver-lab/)** · [上机对照卡](https://eliolai.github.io/emi-receiver-lab/ESR%E4%B8%8A%E6%9C%BA%E5%AF%B9%E7%85%A7%E5%8D%A1.html) · [打印版 PDF](https://eliolai.github.io/emi-receiver-lab/ESR%E4%B8%8A%E6%9C%BA%E5%AF%B9%E7%85%A7%E5%8D%A1.pdf)

[下载 ZIP](https://github.com/ElioLai/emi-receiver-lab/archive/refs/heads/main.zip) · [MIT + Commons Clause 1.0](LICENSE) · [桌面预览](checks/v2/1366-front.png)

训练版 2。双击 [离线接收机](审阅/index.html) 即可操作。上机前可打印 [A4 对照卡](审阅/ESR上机对照卡.pdf)，或打开[同版网页](审阅/ESR上机对照卡.html)。仿真使用合成数据，不连接真实仪器。

[桌面面板](checks/v2/1366-front.png) · [手机放大](checks/v2/390-touch.png) · [精测](checks/v2/1366-site.png) · [实操自测](checks/v2/390-practical.png) · [测试说明](checks/核验.md)

## 推荐试学顺序

1. **看清面板**。机身左边是系统键，中间是接收机屏幕，屏幕右侧是随菜单变化的软键，机身右边是配置、标记、运行和输入区。英文按键保持不变，页面右上角可以切换讲解语言。窄屏会把右侧按键组移到屏幕下方。展开图标可放大显示。
2. **认键**。点「认键」，再点一次实物键位，如 FREQ、MKR ➞、PEAK SEARCH 或 MEAS。这一次只解释功能。遇到概念问题，点「组件解说」，切换 L1 识别、L2 操作、L3 原理和 L4 排查。打开「定位按键」会随进度标出下一键。
3. **手动练一轮**。点 SWEEP，再点 Edit Scan Table，查看默认 30–130 MHz 训练片段。按 RUN SINGLE。扫描完成后按 MKR ➞，点 Peak。观察 M1 的预扫频率和上方 Frequency 有何不同。按 MKR，再点 Tune to Marker，使接收机跟过去。
4. **选点**。按 MEAS，再点 Test Automation。打开 Peak Search 页，点底部 Peak Search。查看 Peak List。默认 50 kHz 步进的首个候选点为 72.050 MHz。可删除、插入或排序。回到 MEAS 用 Add to Peak List 时要先核对接收机频率。
5. **追峰与精测**。进入 Trace / Final Meas。确认 Interactive Mode 开启，Trace 1 精测用 Quasipeak。点 Run Final Test。旋钮拖动、滚轮或屏幕数字键均可调频。默认手动步长 100 kHz，旋钮每格 1 kHz。当前模拟主峰在 72.065 MHz。先找准频率，再调机身外的方位、高度与极化。按 Measure 保存当前读数。逐点重复，结束后看 Final Peak List。
6. **复核**。对照每行频率、检波器、时间、单位和来源。Get Maxhold 引用预扫值，Skip Frequency 跳过，都没有产生新的精测读数。实际仪器可导出特定 ASCII 格式。本课 Peak List Export 导出教学 CSV，不能用于设备导入或正式报告。
7. **独立练习**。选「自测」里的八道原理快答或六项实操自测。实操读取真实界面状态与记录，主动提示和自动核对会注明。最后一项只检验第一个候选点，完成后还可继续测量其余点。实操自测改为 25 kHz 步进，主峰最近的采样点改为 72.075 MHz。频率差来自采样网格。

### 三个对照实验

- **PK、QP、AV**。在实验条件里打开「脉冲与检波」。选 72.065 MHz 和 1000 ms，比较 2 Hz 与 200 Hz。重复率改变而输入峰值不变。保持 20 Hz，再改为 10 ms 和半周期延迟，体会 PK 也会漏捕。用 96.020 MHz 连续源作对照。
- **RBW 与步进**。在 Scan Table 使用 9 kHz 示意带宽，分别以 200 kHz 与 5 kHz 步进扫描。这是刻意放大的教学对照。查看 72 MHz 附近的差异。时间、带宽与步进请勿直接套用到实测。
- **单位与修正**。在「场强修正」切换 dBµV 和 dBµV/m。本课用固定修正举例，天线系数 16 dB/m 加线损 2 dB，减外部增益 10 dB。仪表内置前放已经计入显示。关闭修正后，场强练习线隐藏。

### 输入方法

面板数字键或电脑键盘均可使用。数字输完，频率字段按 GHz、MHz、kHz、Hz，时间字段使用同一列的 s、ms、µs、ns。键盘快捷键 G、M、K、H 对应这四档。输入频率时 ENTER 相当于 Hz。ESC 取消输入或返回，BACKSPACE 退一位。上下方向键粗调或切换选中行，旋钮细调，按下旋钮确认。PRESET 会询问是否重置本页。设置和数据仅在当前页面内，重新扫描前请先导出要保留的结果。

## 哪些可以迁移到实机

| 依据 | 这里练什么 | 主要差异 |
| --- | --- | --- |
| [R&S ESR 正面照片与产品页](https://www.rohde-schwarz.com/us/products/test-and-measurement/emi-test-receivers/rs-esr-emi-test-receiver_63493-17877.html)、[手册图 4-1 与表 4-1，第 26–31 页](https://scdn.rohde-schwarz.com/ur/pws/dl_downloads/dl_common_library/dl_manuals/dl_user_manual/ESR_UserManual_en_13.pdf#page=26) | 系统键、功能键、数值输入区、单位键、运行键、屏幕、旋钮和接口位置 | 独立绘制，无原厂标识、照片或原机软件。小屏做了重排，接口仅供识别。 |
| [ESR User Manual，1175.7068.02，第 13 版，FW 3.66，2021-11-17](https://www.rohde-schwarz.com/sg/manual/rs-esr-user-manual_78701-28851.html)；[§7.1–7.3，第 51–69 页](https://scdn.rohde-schwarz.com/ur/pws/dl_downloads/dl_common_library/dl_manuals/dl_user_manual/ESR_UserManual_en_13.pdf#page=51) | 硬键与软键、上方状态区、频率和时间单位、按键与旋钮 | 未复现系统设置和所有软键分页，部分控件顺序、默认值、可用选件与状态颜色有简化。 |
| [§10.1，第 112–134 页](https://scdn.rohde-schwarz.com/ur/pws/dl_downloads/dl_common_library/dl_manuals/dl_user_manual/ESR_UserManual_en_13.pdf#page=112) | 电平条、扫描、暂停和继续、候选点与逐点精测 | 动画按时长压缩播放。初始状态循环显示一条已有轨迹。RUN SINGLE 用当前配置重新采样。 |
| [§10.2，第 136–146 页](https://scdn.rohde-schwarz.com/ur/pws/dl_downloads/dl_common_library/dl_manuals/dl_user_manual/ESR_UserManual_en_13.pdf#page=136) | 分辨率带宽、检波、保持、场强修正和前放 | 只模拟 Max Peak、Quasipeak 和普通 Average。普通 Average 不能替代 CISPR Average。 |
| [§10.3.1–7，第 149–166 页](https://scdn.rohde-schwarz.com/ur/pws/dl_downloads/dl_common_library/dl_manuals/dl_user_manual/ESR_UserManual_en_13.pdf#page=149) | 步长、扫描表、自动化开关、峰值筛选、精测检波器 | 一个线性步进扫描区间，支持线性和对数显示。Trace 1 为候选来源，Trace 2 是同频对照。预设保持当前教学范围。 |
| [§10.4.1–3，第 168–190 页](https://scdn.rohde-schwarz.com/ur/pws/dl_downloads/dl_common_library/dl_manuals/dl_user_manual/ESR_UserManual_en_13.pdf#page=168) | 标记、找峰、调谐和练习线 | 单标记、点击吸附、单条水平练习线。为消除语境歧义，图表页 PEAK SEARCH 找标记最大值，自动化对话框内执行候选搜索。实机请核对所用模式。 |
| [R&S 1MA212 第 22 页，§4.2.3](https://scdn.rohde-schwarz.com/ur/pws/dl_downloads/dl_application/application_notes/1ma212/1MA212_0e_conducted_EMS_and_EMI_meas.pdf#page=22) | 仅借鉴预扫缩减为候选频点的思路 | 该应用笔记是传导场景，未将其传导参数移入辐射示例。 |

## 教学模型边界

- 信号为合成的连续与门控窄带源，采用简化的频率响应、单峰方向图和确定性噪底。默认场地 H、0°、1 m。机外核对频率峰使用 ±150 kHz 内的 1 kHz 网格，核对场地在固定频率上按 5°、0.1 m 和两种极化遍历。不能推断现场布置或天线移动要求。
- 0.2 ms 脉冲在每个观察窗重新对齐，或人为延迟半周期。普通 AV 用线性包络平均后转 dB。QP 示意参考手册第 139 页 C/D 频段的充放电和指示时间，分别为 1、550 和 100 ms，使用一阶平滑替代实际指示器，取零初值窗口内最大平滑响应。忽略真实 IF 链、过渡过程、允差、脉冲校准和接收机内部实现。
- 练习线为 48 dBµV/m，初始筛选余量 10 dB，定义 Δ 为读数减练习线。峰需要在两侧都有足够下降量，端点请人工复核。手动插入非网格频率会引用最近采样点的预扫读数。阈值、限值和示意读数均不得用于合格判定。
- 真实实验室首次上机需要现场带教。先确认设备型号、固件、选件、输入限制、保护、校准状态、测试计划与实验室流程。未实现真实接线、射频过载、校准、OS、IF 分析、时域扫描、全部触发及远控。没有用实体接收机比对操作一致性。

## 构建

源文件位于 [src](src/)，CSS、JavaScript、SVG 和 Canvas 无运行时依赖。PowerShell 7 -NoProfile 下运行 `python build.py` 同时生成审阅单文件和 web/ 静态 PWA。PWA 需 HTTPS 或 localhost，单文件无需服务器。用 `python -B checks/print_card.py` 重建对照卡。构建使用 Python 与 Pillow，测试和制卡另用 Chrome、Playwright 和 PyMuPDF，均不打包进页面。

文案、交互和自绘面板由本地项目提供，商标名称仅用于标明参考机型和文档。未复制说明书扫描页、官方图形或固件。本项目为独立教学仿真，与仪器厂商无隶属关系。

## 在线使用与发布

离线缓存覆盖接收机主界面。需要离线使用对照卡时，请单独下载。

更新课程后，请按上面的构建步骤重新生成 `web` 目录。更新对照卡时请同时生成 HTML 和 PDF。将更新后的网页文件提交到 `main` 后，[GitHub Pages 部署流程](https://github.com/ElioLai/emi-receiver-lab/actions/workflows/pages.yml) 会发布本站。

## 免费使用与二次开发

本版本的原创代码、教学图示和配套文档适用[MIT + Commons Clause 1.0](LICENSE)。第三方组件沿用各自许可证。引用的标准、手册、商标及外部资料归各自权利人所有。

## Quick start

[Open the interactive lab](https://eliolai.github.io/emi-receiver-lab/). Practise pre-scans, peak selection, maximisation and final measurements on a simulated EMI receiver. The simulator is independent of the instrument manufacturer. [Download the ZIP](https://github.com/ElioLai/emi-receiver-lab/archive/refs/heads/main.zip), extract it and open `审阅/index.html` in a modern browser. No server or account is required. See the [MIT + Commons Clause 1.0 terms](LICENSE). Third-party materials retain their own terms.
