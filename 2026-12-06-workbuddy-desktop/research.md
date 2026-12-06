# WorkBuddy 桌面任务研究

核验日期：2026-12-06。原始文档快照保存在工作区 `work/desktop3/sources/`。用户给定 `WORKBUDDY.home/` 未能读取；已核验官网 https://www.workbuddy.cn/home 与下列官方文档。

## 研究结论与页面决定

1. 选题聚焦工作目录、任务说明、过程与产物验收，避免罗列产品功能。
2. 从官方文件处理、数据可视化和本地应用实践提炼方法；教学材料自行编写，不复刻营销演示或声称已运行客户端。
3. 使用材料/步骤/预览联动的任务交接台。会议样例显式保留未知期限，数据样例显示计算口径，检索样例可实际操作。
4. 首次任务以 Windows 为主，版本与账号差异不作未经证实的保证。技能、连接器和项目按用途区分。
5. 参考 Starlight Steps 的步骤组织与 shadcn Tabs 的面板关系，保留当前项目原生 HTML/CSS/JS 和单文件使用方式，不复制组件源码。

## 设计推导

- 第一反应是继续使用双栏标题加深色图解。此次改为跨全宽的浅色任务交接台，因为读者需要同时对照材料、步骤与结果，三者是内容的核心关系。
- 字体沿用清楚的无衬线，重新生成完整文案子集；正文18px，操作16px附近，文件路径与状态采用紧凑标注。
- 套件中性色与绿色强调用于当前位置和处理状态，内容区不大面积着色。三栏在窄屏改为可切换面板，保留直接到达每种内容的入口。
- 动态服务阶段切换与数据图形，播放由用户触发，不无限循环；遇到直接选择立即取消旧播放。

设计参考：
- https://starlight.astro.build/components/steps/
- https://ui.shadcn.com/docs/components/base/tabs
- https://www.workbuddy.cn/home

以上页面已实际访问并截图，未据截图推断未测试的移动行为。自身移动与交互另行测试。

## 官方来源与使用位置

- [1] 开启你的第一个任务
  - https://www.codebuddy.cn/docs/workbuddy/FirstTask
  - 页面用途：首次任务。HTTP 200，快照 00.txt。
- [2] 简介
  - https://www.codebuddy.cn/docs/workbuddy/Overview
  - 页面用途：桌面任务定位。HTTP 200，快照 01.txt。
- [3] 创建任务
  - https://www.codebuddy.cn/docs/workbuddy/Create-Task
  - 页面用途：目录、上下文与任务模板。HTTP 200，快照 02.txt。
- [4] 任务对话
  - https://www.codebuddy.cn/docs/workbuddy/Conversation
  - 页面用途：执行中补充与修订。HTTP 200，快照 03.txt。
- [5] 结果查看
  - https://www.codebuddy.cn/docs/workbuddy/Results
  - 页面用途：产物、文件夹、变更及网页检查。HTTP 200，快照 04.txt。
- [6] 项目
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Project
  - 页面用途：项目共享上下文。HTTP 200，快照 05.txt。
- [7] 技能
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market
  - 页面用途：技能与会话生效。HTTP 200，快照 06.txt。
- [8] 连接器
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Connector
  - 页面用途：连接器授权与实现层次。HTTP 200，快照 07.txt。
- [9] 默认权限与安全沙箱
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Permission-Modes
  - 页面用途：默认权限与工作空间。HTTP 200，快照 08.txt。
- [10] 右侧边栏
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Right-Sidebar
  - 页面用途：右侧面板与标签页。HTTP 200，快照 09.txt。
- [11] 独立文件浏览器
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/File-Browser
  - 页面用途：本地文件打开与查看。HTTP 200，快照 10.txt。
- [12] 实践一：文件内容识别与处理
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Practice-Cases/Practice-One
  - 页面用途：会议材料整理方法。HTTP 200，快照 11.txt。
- [13] 实践二：文档生成与编辑
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Practice-Cases/Practice-Two
  - 页面用途：Word 与 PPT 工作流。HTTP 200，快照 12.txt。
- [14] 实践三：数据分析并可视化
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Practice-Cases/Practice-Three
  - 页面用途：数据分析与可视化。HTTP 200，快照 13.txt。
- [15] 实践七：零代码制作本地应用
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Practice-Cases/Practice-Seven
  - 页面用途：本地应用迭代方法。HTTP 200，快照 14.txt。
- [16] 实践八：自我进化—创建自己的Skills（技能）
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Practice-Cases/Practice-Eight
  - 页面用途：自定义技能。HTTP 200，快照 15.txt。
- [17] Windows 系统安装指南
  - https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Installation-Win-Guide
  - 页面用途：Windows 安装与登录。HTTP 200，快照 16.txt。

## 不作出的结论

未在 WorkBuddy 客户端运行这些案例，未测试特定账号、套餐、第三方连接器与操作系统组合；不将浏览器交互的技术验收等同于客户端任务实测。
