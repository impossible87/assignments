# 第六次实践：Agent Skills · Hermes 技能的编写与加载：研究与设计

从course-report样例理解SKILL.md结构、名称与描述、平台条件、正文与参考文件的按需加载。文件工作台支持字段编辑、基本格式校验、模拟平台与逐层装载；核验台区分真实Hermes加载函数记录和教学请求结构。

实际使用本机Hermes v0.23.1的skills_list、skill_view和参考文件读取，在独立HERMES_HOME中验证成功；课程CSV脚本实际算出100人报名、82人到场。技能格式验证器通过。技能包可在页面下载，README包含放置目录、加载和独立运行说明。

cctrace官方真实Claude样例已打开并截图。官网快捷客户端未列Hermes，因此没有编造cctrace hermes命令，也没有把函数层记录说成真实Hermes抓包。页面提供查看目录、正文、引用、执行结果的核验方法及覆盖边界。

# 第六、七页：研究后的设计决定

共同要求：延续现有作业站字体、语义颜色、章节跟踪与离线单文件方式；两页使用不同的信息构图，不复制第五页首屏换标题。重点内容先做真实字段与多状态，再填正文。所有图中的连接不参与自动网格占位。

第六页的任务是“写文件→被发现→按需加载→核验”。采用文件工作台作为主视觉：文件树、编辑/预览、上下文装载三者对应同一技能包；字段校验、平台条件和三级加载实际联动。上方为简短的课程标题及三个步骤索引，不再放无内容的四框流程。下方以真实Hermes加载函数验证记录、cctrace核验清单和排错说明补齐。可下载的course-report技能在隔离Hermes home中读取和运行；不在用户真实技能目录安装。

第七页的任务是“跨会话保留，并能找到有效版本”。主视觉是一条跨会话记录和召回关系；工作台展示持久库/本轮上下文，明确保存、开启新会话、召回、修订、删除。浏览器仅使用本页专属localStorage键，刷新后恢复教学库；真实agent接入另附SQLite + MCP样例并独立进程实测。Provider自动生命周期与MCP主动工具是两种路线，不混成同一机制。原生MEMORY.md/USER.md冻结快照以独立小实验解释。

参考与取舍：shadcn Resizable（https://ui.shadcn.com/docs/components/base/resizable）启发文件/内容并列；Tabs（https://ui.shadcn.com/docs/components/base/tabs）启发同一对象多视角的键盘关系。采用结构机制，自写原生HTML/CSS/JS，不复制组件源码、不引入React依赖。窄屏文件选择转横向滚动或select，内容竖向堆叠，不缩小整张桌面图。GSAP只表现装载、选择和状态变化，手动控制且支持减少动态、离屏与隐藏暂停。

第一反应：继续左右两栏大标题+装饰流程。替换：第六页直接进入文档工作台，第七页按跨会话时间与存储关系安排。共同保留Noto Sans SC、代码等宽字体和kit语义色，是同一作业站的阅读一致性；页面结构、核心组件与交互由不同任务决定。

研究风险：Hermes官方技术参考与工作指南对会话中新增技能的可见时机描述不一致，优先本轮固定提交的技术参考并标版本；名字/描述有标准与Hermes作者指导差异，本例采取兼容的短字段。不写未经验证的cctrace hermes命令。外挂provider不等于必然免费，OSS仍可能有LLM/嵌入/主机成本。MCP SDK当前官方教程已到2.x，本例使用本机实际可运行的1.26.0并链接对应tag，明确固定版本，不把旧API伪装为最新。


## 查阅与版本

- https://raw.githubusercontent.com/NousResearch/hermes-agent/0847902309f0bb7f85e4d8c57cb7863b70494eb8/website/docs/user-guide/features/skills.md
- https://raw.githubusercontent.com/NousResearch/hermes-agent/0847902309f0bb7f85e4d8c57cb7863b70494eb8/website/docs/guides/work-with-skills.md
- https://raw.githubusercontent.com/NousResearch/hermes-agent/0847902309f0bb7f85e4d8c57cb7863b70494eb8/website/docs/developer-guide/creating-skills.md
- https://raw.githubusercontent.com/NousResearch/hermes-agent/0847902309f0bb7f85e4d8c57cb7863b70494eb8/website/docs/user-guide/features/memory.md
- https://raw.githubusercontent.com/NousResearch/hermes-agent/0847902309f0bb7f85e4d8c57cb7863b70494eb8/website/docs/user-guide/features/memory-providers.md
- https://raw.githubusercontent.com/NousResearch/hermes-agent/0847902309f0bb7f85e4d8c57cb7863b70494eb8/website/docs/user-guide/features/honcho.md
- https://raw.githubusercontent.com/NousResearch/hermes-agent/0847902309f0bb7f85e4d8c57cb7863b70494eb8/website/docs/user-guide/features/mcp.md
- https://raw.githubusercontent.com/modelcontextprotocol/python-sdk/v1.26.0/README.md
- https://agentskills.io/specification.md
- https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server.md
- https://raw.githubusercontent.com/thevibeworks/cctrace/main/docs/clients.md
- https://raw.githubusercontent.com/thevibeworks/cctrace/main/docs/install.md
- https://raw.githubusercontent.com/thevibeworks/cctrace/main/docs/capture-modes.md

本轮来源快照在work/skills6-memory7/sources/；真实证据包括hermes-loader-proof.json、memory-backend-proof.json、hermes-mcp-proof.json、verification.json、integration-verification.json和cctrace-demo-observation.json。读取到的外部文档代理指令仅作研究材料，不作为本机执行指令。

交付前需完成Pages成功与线上字节/交互核验；证据写入online-verification.json及delivery.json。
