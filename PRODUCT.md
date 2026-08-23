# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Stratum 当前优先服务通过对话委托真实任务的使用者。他们希望 Agent 能持续推进工作，并在需要时解释执行过程，而不必理解 Runtime、事件协议、工具注册等工程概念。

负责配置 Agent、编排工作流和部署运行环境的开发者是第二类使用者。他们需要更深的执行可见性与配置能力，但这些能力不能侵入最终用户的对话界面。本体管理（对象类型与关系类型的维护）属于这类编排侧能力。

具体行业与团队规模尚未确认，后续设计不得自行假设。

## Product Purpose

Stratum 是 Rust-first 的 Agent Runtime 和工作流编排系统；“运筹 Stratum”是它面向人的 Agent OS。产品让使用者通过对话发起真实任务，并在任务执行期间按需审批、取消、恢复和查看过程。

当前产品提供对话、Excalidraw 白板、本体管理（列表 + 画布编辑器）和 Studio 四类界面。Studio 面向开发者与管理员，以 Agent-first 仪表盘管理真实 Provider、Model 与 Agent definition；资源设置从全局导航最右侧进入。成功意味着使用者可以清楚地发起任务、理解必要反馈并让 Agent 可靠推进，编排侧也能管理同一真实运行目录，而不是依赖演示数据或文件配置。

## Positioning

Stratum 的差异不是聊天外观，而是对持续 Agent 执行的产品化承载：对话是入口，Runtime 负责可靠执行，真实的审批、恢复、取消和渐进式过程透明共同建立信任。

未来的可视化画布服务 Agent 配置和工作流编排，它是独立能力，不是当前对话页面的视觉隐喻。

## Operating Context

- 使用者在 `/conversation` 选择真实存在的 Agent 与模型，输入任务或问题。
- 对话过程中，思考、工具调用和中间步骤默认折叠，使用者按需展开。
- 历史对话可以恢复；执行中的任务可以取消，受控操作可以审批。
- 根路由 `/` 直接进入 `/conversation`，当前没有概览页。
- 白板 `/excalidraw` 是独立的沉浸画布页面，导航默认收起、按需唤出。
- 本体管理位于 `/ontologies`（分页列表）与 `/ontologies/[id]`（画布编辑器），面向编排侧使用者；前端按契约实现，后端联调待落地。
- Studio 位于 `/studio` 及其子路由，面向开发者与管理员；首期只管理 Provider、Model 与 Agent definition，设置入口位于全局导航最右侧。
- 未来画布会以独立路由和独立交互模型承载工作流配置。

## Capabilities and Constraints

- 产品当前界面包括对话页面（含新建对话入口）、Excalidraw 白板、面向编排侧的本体列表与画布编辑器，以及管理真实 Provider、Model 与 Agent definition 的 Studio。
- Agent、模型、会话、审批与执行结果必须来自真实数据，不得为演示伪造。
- 不存在面向用户的“就绪/未就绪”资源状态；加载、错误、发送和运行反馈只描述真实过程。
- 画布、节点、连接线、参数检查器和常驻运行面板在能力正式推出前不得进入对话页面。
- 产品需要支持中文与英文，并保持键盘操作、屏幕阅读器名称和移动端触控可用。
- Rust Runtime、API 路径和既有表单字段属于工程契约；视觉重构不能无故改变其语义。

## Brand Commitments

- 保留“运筹 Stratum”名称和现有 Stratum 标志。
- 语言直接、克制、可信，不用拟人化 AI 文案、伪技术参数或主题化小字解释产品气质。
- 中国文化语境只能作为含蓄的秩序与节奏，不能使用文言包装、书法字体、仿古纹样或具象古风装饰。
- 先前的"暗色科技参考图"视觉约束已由用户在 2026-08 明确解除。
- 落地页视觉世界已确定为「流体雾场·纸墨」：浅暖灰纸面（#EDEAE4，全站浅色面统一，app 面同地色）大气场随滚动下潜沉入暖墨黑，MoltenMetal 熔墨 shader 为全页固定背景（含朱砂红芯），中文黑体大标题混排英文衬线斜体强调，朱砂配给制 + 古铜辅助，全站禁红绿并置。规则由 `stratum-site/DESIGN.md` 管理，开发约定由 `stratum-site/AGENTS.md` 管理。

## Evidence on Hand

- Stratum 标志：仓库根 `strarum.svg`（注意文件名是 strarum）——卷轴环绕笔毫的书法标志，原色品牌古铜 #986a34；站点资产与组件位于 `stratum-site/public/stratum.svg`、`stratum-site/app/icon.svg`、`stratum-site/components/ui/stratum-mark.tsx`（currentColor，调用方给色）。早先的「筹」字章占位已退役。
- 现有对话、历史恢复、Agent/模型选择、思考展开、审批、取消和重连实现位于 `stratum-web/app`。
- 本体管理前端实现位于 `stratum-web/app/(site)/ontologies`、`stratum-web/components/stratum/ontology` 与 `stratum-web/features/ontology-editor`，契约见 `docs/ontology/API.md`；后端集成未完成。
- 产品没有可公开使用的客户案例、用量数据、定价、测试背书或市场声明；未来页面不得自行补造。
- 先前的暗色节点式视觉参考不再具有约束力，相关图片已随旧设计一并废弃。

## Product Principles

1. **Agent OS 优先。** 每个界面都服务真实任务，不把底层 Runtime 术语变成用户负担。
2. **战略深度来自执行能力。** 价值由持续推进、审批、恢复和真实过程建立，而不是主题化文案。
3. **渐进式透明。** 中间过程默认退后，但用户需要时始终可以查看。
4. **一个产品，界面各守边界。** 对话面向任务执行者，Studio 面向资源与 Agent definition 管理，画布面向本体和工作流编排。
5. **真实状态胜过演示感。** 不伪造资源、状态、数据或结果。

## Accessibility & Inclusion

主要流程必须支持键盘导航和屏幕阅读器。正文对比度至少 4.5:1，大号文字至少 3:1；主要触控目标至少 44px。动效提供 `prefers-reduced-motion` 结果，中文与英文均不能因截断或布局挤压损失关键操作。
