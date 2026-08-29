"use client"

import { createContext, useContext } from "react"

/**
 * Product copy dictionaries. `zh` is the source of truth for the key
 * shape; other locales must mirror it exactly. Brand names, model names
 * and provider names are proper nouns and stay untranslated.
 */
export const zh = {
  common: {
    openNavigation: "打开导航",
    closeNavigation: "关闭导航",
    backToSite: "返回站点",
    getStarted: "开始使用",
    toLightTheme: "切换为浅色主题",
    toDarkTheme: "切换为深色主题",
  },
  nav: {
    site: "站点",
    workspace: "工作区",
    product: "产品",
    customers: "客户",
    pricing: "定价",
    docs: "文档",
    conversation: "会话",
    ontologies: "本体",
    brandSub: "Agent 运行时",
  },
  conversation: {
    title: "委派一个任务",
    subtitle: "选择 Agent 和模型，描述要做的事。执行过程可以按需展开、审批和取消。",
    placeholder: "委派一个任务，或问点什么…",
  },
  picker: {
    agentSection: "Agent",
    selectAgent: "选择 Agent",
    modelSection: "模型",
    selectModel: "选择模型",
    reasoning: "思考",
    reasoningEffort: "思考等级",
  },
  spec: {
    context: "上下文",
    speed: "速度",
    cost: "成本",
  },
  speed: { standard: "标准", fast: "快速" },
  cost: { metered: "按量计费" },
  badge: { thinking: "思考", longContext: "1M 上下文" },
  effort: { standard: "标准", high: "高", max: "最高" },
  thread: {
    thinking: "思考过程",
    viewRequest: "查看请求",
    completed: "已完成",
    approvalPending: "等待审批",
    prevTurn: "上一个响应",
    nextTurn: "下一个响应",
    approve: "批准",
    reject: "拒绝",
    approved: "已批准",
    rejected: "已拒绝",
    danger: { low: "低风险", medium: "中风险", high: "高风险" },
  },
  agents: {
    default: { description: "内置模板 · alpha-1 · echo 工具" },
  },
  models: {
    "deepseek:deepseek-v4-pro": {
      description: "面向复杂任务的推理模型，支持显式思考链。",
    },
    "deepseek:deepseek-v4-flash": {
      description: "轻量快速的通用模型，适合日常问答与短任务。",
    },
    "openai:gpt-4.1": {
      description: "旗舰通用模型，长上下文与工具调用表现稳定。",
    },
    "openai:gpt-4.1-mini": {
      description: "更小更快的 GPT-4.1 变体，成本敏感场景首选。",
    },
  },
  user: { name: "Stratum 用户", email: "user@stratum.dev" },
  mock: {
    reply:
      "收到。我已经记下这个任务，会按选定的 Agent 和模型推进；中间过程默认折叠，需要时可以展开查看。这是本地 mock 回复，接入 /v1/agent-runtimes 后由真实事件流替换。",
    reasoning:
      "用户发起了新任务。先确认意图和上下文，再决定是否需要调用工具。当前是 mock 环境，直接给出固定回复。",
  },
}

export type Dictionary = typeof zh
export type Locale = "zh" | "en"

const en: Dictionary = {
  common: {
    openNavigation: "Open navigation",
    closeNavigation: "Close navigation",
    backToSite: "Back to site",
    getStarted: "Get started",
    toLightTheme: "Switch to light theme",
    toDarkTheme: "Switch to dark theme",
  },
  nav: {
    site: "Site",
    workspace: "Workspace",
    product: "Product",
    customers: "Customers",
    pricing: "Pricing",
    docs: "Docs",
    conversation: "Conversation",
    ontologies: "Ontologies",
    brandSub: "Agent runtime",
  },
  conversation: {
    title: "Delegate a task",
    subtitle:
      "Pick an agent and a model, then describe the work. Execution details stay expandable, approvable and cancellable.",
    placeholder: "Delegate a task, or ask something…",
  },
  picker: {
    agentSection: "Agent",
    selectAgent: "Select agent",
    modelSection: "Model",
    selectModel: "Select model",
    reasoning: "Reasoning",
    reasoningEffort: "Reasoning effort",
  },
  spec: {
    context: "Context",
    speed: "Speed",
    cost: "Cost",
  },
  speed: { standard: "Standard", fast: "Fast" },
  cost: { metered: "Metered" },
  badge: { thinking: "Thinking", longContext: "1M context" },
  effort: { standard: "Standard", high: "High", max: "Max" },
  thread: {
    thinking: "Thinking",
    viewRequest: "View request",
    completed: "Completed",
    approvalPending: "Approval required",
    prevTurn: "Previous turn",
    nextTurn: "Next turn",
    approve: "Approve",
    reject: "Reject",
    approved: "Approved",
    rejected: "Rejected",
    danger: { low: "Low risk", medium: "Medium risk", high: "High risk" },
  },
  agents: {
    default: { description: "Built-in template · alpha-1 · echo tool" },
  },
  models: {
    "deepseek:deepseek-v4-pro": {
      description: "Reasoning model for complex tasks, with explicit thinking.",
    },
    "deepseek:deepseek-v4-flash": {
      description: "Lightweight, fast general model for everyday prompts.",
    },
    "openai:gpt-4.1": {
      description: "Flagship general model with long context and solid tool use.",
    },
    "openai:gpt-4.1-mini": {
      description: "Smaller, faster GPT-4.1 variant for cost-sensitive work.",
    },
  },
  user: { name: "Stratum User", email: "user@stratum.dev" },
  mock: {
    reply:
      "Got it. I'll work on this with the selected agent and model; intermediate steps stay collapsed until you expand them. This is a local mock reply — it will be replaced by the real event stream once wired to /v1/agent-runtimes.",
    reasoning:
      "The user started a new task. Confirm intent and context first, then decide whether tools are needed. This is a mock environment, so a canned reply follows.",
  },
}

const dictionaries: Record<Locale, Dictionary> = { zh, en }

const I18nContext = createContext<Dictionary>(zh)

export function I18nProvider({
  locale = "zh",
  children,
}: {
  locale?: Locale
  children: React.ReactNode
}) {
  return (
    <I18nContext.Provider value={dictionaries[locale]}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  return useContext(I18nContext)
}
