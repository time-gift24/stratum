"use client"

import { useState } from "react"

import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input"
import { AgentPicker } from "@/components/stratum-ui/agent-picker"
import { ModelPicker } from "@/components/stratum-ui/model-picker"
import {
  AGENTS,
  PROVIDERS,
  type ReasoningEffortId,
} from "@/components/stratum-ui/composer-data"
import { useI18n } from "@/lib/i18n"

export function ConversationComposer() {
  const t = useI18n()
  const [text, setText] = useState("")
  const [agentId, setAgentId] = useState(AGENTS[0].id)
  const [modelId, setModelId] = useState(PROVIDERS[0].models[0].id)
  const [effort, setEffort] = useState<ReasoningEffortId>("standard")

  return (
    <PromptInput
      className="[--ring:var(--ring-form)]"
      onSubmit={() => {
        // Backend wiring (create runtime + start turn) lands later; for now
        // submitting just clears the composer.
        setText("")
      }}
    >
      <PromptInputBody>
        <PromptInputTextarea
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
          placeholder={t.conversation.placeholder}
        />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputTools>
          <AgentPicker value={agentId} onChange={setAgentId} />
          <ModelPicker
            value={modelId}
            onChange={(id) => {
              setModelId(id)
              setEffort("standard")
            }}
            effort={effort}
            onEffortChange={setEffort}
          />
        </PromptInputTools>
        <PromptInputSubmit disabled={!text.trim()} />
      </PromptInputFooter>
    </PromptInput>
  )
}
