// Placeholder options for the conversation composer, shaped after the
// backend contracts (`stratum_core::ModelId` = "provider:model", agent
// templates like templates/default-agent.toml). Replace with real API
// data once the stratum-api endpoints are wired.
//
// Display copy lives in lib/i18n dictionaries (models/agents/speed/cost/
// badge/effort sections); this module only carries locale-neutral facts.

export type ReasoningEffortId = "standard" | "high" | "max"

export interface AgentOption {
  id: string
  name: string
}

export interface ModelOption {
  /** Backend ModelId, e.g. "deepseek:deepseek-v4-pro". */
  id: string
  name: string
  badge?: "thinking" | "longContext"
  context: string
  speed: "standard" | "fast"
  cost: "metered"
  /**
   * Reasoning effort levels this model supports, mapped from the backend
   * contract: standard = thinking enabled, high/max =
   * `DeepSeekReasoningEffort::{High, Max}`. Absent = no thinking support.
   */
  reasoningEfforts?: ReasoningEffortId[]
}

export interface ProviderOption {
  id: string
  name: string
  models: ModelOption[]
}

export const AGENTS: AgentOption[] = [{ id: "default", name: "Default Agent" }]

export const PROVIDERS: ProviderOption[] = [
  {
    id: "deepseek",
    name: "DeepSeek",
    models: [
      {
        id: "deepseek:deepseek-v4-pro",
        name: "V4 Pro",
        badge: "thinking",
        context: "128K tokens",
        speed: "standard",
        cost: "metered",
        reasoningEfforts: ["standard", "high", "max"],
      },
      {
        id: "deepseek:deepseek-v4-flash",
        name: "V4 Flash",
        context: "128K tokens",
        speed: "fast",
        cost: "metered",
      },
    ],
  },
  {
    id: "openai",
    name: "OpenAI",
    models: [
      {
        id: "openai:gpt-4.1",
        name: "GPT-4.1",
        badge: "longContext",
        context: "1M tokens",
        speed: "standard",
        cost: "metered",
      },
      {
        id: "openai:gpt-4.1-mini",
        name: "GPT-4.1 mini",
        context: "1M tokens",
        speed: "fast",
        cost: "metered",
      },
    ],
  },
]

export function findModel(modelId: string) {
  for (const provider of PROVIDERS) {
    const model = provider.models.find((m) => m.id === modelId)
    if (model) return { provider, model }
  }
  return undefined
}
