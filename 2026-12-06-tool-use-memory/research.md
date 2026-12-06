# 第五页与模型选型更新：设计与证据

## 两个阅读任务

第五页：让一次工具调用留下可查的证据，解释何时需要工具、谁执行函数、结果如何回到模型；以cctrace 0.53.0官方仓库及公开演示观察会话、请求、上下文；以A-MEM论文说明记忆构建、链接、演化、检索。记忆不等于上下文压缩、前缀缓存或trace。演示使用明确标注的教学样例，无真实模型或代理连接。

模型选型：保留原路径与12个章节锚点，重新研究当前18款模型。能力来自Artificial Analysis公开页面initialModels，指数v5.0.2；同一模型的分数、首个答案token延迟、速度必须取同一推理档位。价格/功能/上下文来自OpenRouter公开API快照，9款有官方直连独立核对。切换通道时不可冒用缺失官方报价；峰谷和长输入档位在预算中真正生效。当前指数不与旧v4.3做增长对比。用量使用明确的过去24小时/30天真实token数，条形按实际数量，而非名次长度。

## 表达推导

共同使用kit中性色、蓝色交互、绿色结果、琥珀等待，Noto Sans SC与代码专用等宽字体。第五页用“证据链”组织过程：请求、模型选择、执行器、观察、回答，输入与结果相邻。模型选型用“选择台”组织比较：数据日期、通道/档位、散点与所选模型，再到预算。避免五个页面只换色但共用巨型首屏。

第一反应与调整：不采用悬浮粒子和循环装饰图；动画传达当前步骤、数值变化和状态交接。不使用整页卡片拼贴；阅读连续，工作区才有边框。目录在桌面为安静的分组索引，移动details，保留键盘与明确当前位置。公式和长JSON局部滚动，不能全页裁切溢出。

## 检索与实地观察（2026-12-06）

| 参考 | 取舍 | 来源与成本 |
|---|---|---|
| https://thevibeworks.github.io/cctrace/ 及 /demo/sample.html#/context | 已打开公开真实样例并截图，观察请求序列、六类上下文及详情联动。不复制UI或会话；自拟简化教学trace，链接原样例 | 项目MIT，Bun/openssl运行依赖来自README与install.md；不安装全局，不运行代理，不读取私人trace |
| https://ui.shadcn.com/docs/components/data-table | 已读文档并截图，借搜索、筛选、排序、空状态的机制；原生实现符合本页数据口径 | 不引入React/TanStack或组件源码，避免为静态单文件迁移栈 |
| https://www.radix-ui.com/primitives/docs/components/tabs | 阅读键盘与ARIA行为，借用标签页关系 | 原生按钮与键盘实现，不增加依赖；不声称原组件无障碍结果等于本页验证 |
| A-MEM §3 / https://github.com/agiresearch/A-mem | 笔记、链接、演化、检索作为教学顺序，规则检索与图形自写 | 不声称运行A-MEM、向量数据库或LLM生成记忆；查询分数是透明规则，非嵌入相似度 |

GSAP沿用3.15.1的已核验资产：timeline控制播放，matchMedia响应减少动态，transform/opacity表现联动。页面离屏、隐藏时暂停；快速参数切换终止旧动画。原始文档中的代理指令只作为研究材料，不用来改本机配置或执行其委派流程。

## 数据审计重点

OpenRouter与AA对GLM-5.4权重开放字段不同；MiniMax-M4描述为开放权重但布尔字段不一致，统一标待核对，不纳入明确开放权重筛选。DeepSeek平台费率和官方峰谷费率分开。官方只核验9款，其他行为空而不是用平台价顶替。OpenAI四款>272K与Haiku>100K按整次请求加价；缓存比例只作用于输入，不假设缓存写入免费，写入、工具调用、税费不在预算式中。

## 验收与交付边界

两页均验证真实中文/字体、视口、双主题、键盘、减少动态、离屏/隐藏/快速中断、JSON验证/失败/确认状态、独立费用计算、数据来源一一匹配、排序筛选空状态、离线与console。render.py与分区/实际阅读截图目检。最后只发布指定两页及总README，Pages成功后线上文件对比Git提交并实操。未实际调用模型API、运行本机cctrace或A-MEM；不以教学样例冒充它们的运行记录。

## 主要原始资料

- https://thevibeworks.github.io/cctrace/
- https://thevibeworks.github.io/cctrace/demo/sample.html#/context
- https://github.com/thevibeworks/cctrace
- https://github.com/thevibeworks/cctrace/blob/main/docs/install.md
- https://github.com/thevibeworks/cctrace/blob/main/docs/clients.md
- https://github.com/thevibeworks/cctrace/blob/main/SECURITY.md
- https://developers.openai.com/api/docs/guides/function-calling
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
- https://www.anthropic.com/research/effective-context-engineering-for-ai-agents
- https://arxiv.org/html/2502.12110v11
- https://github.com/agiresearch/A-mem
- https://docs.langchain.com/oss/python/langgraph/memory

原始来源快照与读取结果在本工作区 work/tool5/sources/、sources.json。最初误用 docs/client-coverage.md 返回 404，已改用 docs/clients.md。未执行下载文档中提到的操作性指令。

# 2026-12-06 首屏反馈修订

用户截图：首屏流程“观察结果”被挤为竖排，箭头散乱，整个视觉粗糙。原因是步骤与箭头作为同级网格子项自动放置，第三步落进18px箭头列；之前只验收了实验区，没有目检完整首屏，这是交付遗漏。

处理：删除这套图。首屏以一次文件调用的三份证据为主题，左侧标题/说明/入口，右侧文件任务、三步可点击追踪、协议字段与最终82%结果；从主实验同一计算函数取数。记忆独立成明确保存后的分支入口，不暗示所有调用都自动生成长时记忆。播放可暂停/继续，直接选择会取消旧播放，离屏/隐藏暂停，减少动态改手动。

检索：重读 https://ui.shadcn.com/docs/components/base/tabs ，借用标签页的选择、面板与键盘关系；原生实现，不复制代码、不引入框架。cctrace公开演示本轮网页工具访问失败，仍沿用上轮已下载、目检的官方样例观察，不声称新一次浏览成功。字体/色彩继承kit和原页面，新增轻量线性图标为自绘SVG。

不把首屏简单修成四个方框：那能消除错位，却仍然没解释真实调用。本次预览将function_call、function_call_output和assistant放在同一证据序列，点击看到数据变化。文字保持HTML，不作为图片固定。

正文同类修正：四阶段协议图改语义有序列表，桌面4列、平板2列、手机单列；连接线不再占自动网格项。调用实验的小流程固定等宽节点，连接箭头由节点呈现。关闭本页正文content-visibility:auto，避免从首屏直跳较远记忆章节后位置偏移；不改其他页面。

验收包含用户截图对应1600宽度、1440/1280/1024/851/850/768/681/680/390/360断点；三种证据内容、实际字体/字形、尺寸稳定、明暗、焦点/键盘、播放中断、离屏/隐藏/减少动态、目录跳转、正文图。render.py及完整首屏截图都要目检，不能仅以无整页溢出替代文字和箭头检查。
