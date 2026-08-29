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

export function ConversationComposer({
  onSend,
  generating = false,
}: {
  onSend: (
    text: string,
    selection: { agentId: string; modelId: string; effort: ReasoningEffortId }
  ) => void
  generating?: boolean
}) {
  const t = useI18n()
  const [text, setText] = useState("")
  const [agentId, setAgentId] = useState(AGENTS[0].id)
  const [modelId, setModelId] = useState(PROVIDERS[0].models[0].id)
  const [effort, setEffort] = useState<ReasoningEffortId>("standard")

  return (
    <PromptInput
      className="[&_[data-slot=input-group]]:border-border/60 [&_[data-slot=input-group]]:bg-background/70 [&_[data-slot=input-group]]:backdrop-blur-md"
      onSubmit={() => {
        const value = text.trim()
        if (!value || generating) return
        onSend(value, { agentId, modelId, effort })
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
        <PromptInputSubmit
          disabled={!text.trim() || generating}
          status={generating ? "streaming" : "ready"}
        />
      </PromptInputFooter>
    </PromptInput>
  )
}
