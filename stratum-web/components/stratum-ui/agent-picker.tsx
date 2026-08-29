"use client"

import { useState } from "react"
import { Bot, Check, ChevronUp } from "lucide-react"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { PromptInputButton } from "@/components/ai-elements/prompt-input"
import { AGENTS } from "@/components/stratum-ui/composer-data"
import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export function AgentPicker({
  value,
  onChange,
}: {
  value: string
  onChange: (agentId: string) => void
}) {
  const t = useI18n()
  const [open, setOpen] = useState(false)
  const selected = AGENTS.find((a) => a.id === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <PromptInputButton
            variant="ghost"
            size="sm"
            aria-label={t.picker.selectAgent}
            className="gap-1.5 px-2 font-medium text-muted-foreground hover:text-foreground"
          />
        }
      >
        <Bot aria-hidden className="size-3.5" />
        <span className="max-w-32 truncate">
          {selected?.name ?? t.picker.agentSection}
        </span>
        <ChevronUp aria-hidden className="size-3" />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-64 gap-0 bg-popover/85 p-1.5 backdrop-blur-md"
      >
        <p className="px-2 pt-1 pb-1.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          {t.picker.agentSection}
        </p>
        {AGENTS.map((agent) => {
          const active = agent.id === value
          return (
            <button
              key={agent.id}
              type="button"
              aria-current={active || undefined}
              onClick={() => {
                onChange(agent.id)
                setOpen(false)
              }}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none",
                active ? "bg-muted" : "hover:bg-muted/60"
              )}
            >
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block truncate text-[13px]",
                    active && "font-medium"
                  )}
                >
                  {agent.name}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {t.agents[agent.id as keyof typeof t.agents]?.description}
                </span>
              </span>
              {active && (
                <Check
                  aria-hidden
                  className="size-3.5 shrink-0 text-foreground"
                />
              )}
            </button>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}
