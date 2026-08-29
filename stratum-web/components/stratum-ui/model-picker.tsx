"use client"

import { useState } from "react"
import { Check, ChevronUp, Gauge, Layers, Sparkles, Wallet } from "lucide-react"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { PromptInputButton } from "@/components/ai-elements/prompt-input"
import {
  PROVIDERS,
  findModel,
  type ModelOption,
  type ProviderOption,
  type ReasoningEffortId,
} from "@/components/stratum-ui/composer-data"
import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"

function ReasoningEffortControl({
  levels,
  value,
  onChange,
}: {
  levels: ReasoningEffortId[]
  value: ReasoningEffortId
  onChange: (effort: ReasoningEffortId) => void
}) {
  const t = useI18n()

  return (
    <div className="mt-4">
      <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
        {t.picker.reasoning}
      </p>
      <div
        role="group"
        aria-label={t.picker.reasoningEffort}
        className="mt-2 flex rounded-lg border bg-background p-0.5"
      >
        {levels.map((level) => {
          const active = level === value
          return (
            <button
              key={level}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(level)}
              className={cn(
                "flex-1 rounded-md px-2 py-1 text-xs transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none",
                active
                  ? "bg-primary font-medium text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.effort[level]}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ModelDetailPane({
  provider,
  model,
  effort,
  onEffortChange,
}: {
  provider: ProviderOption
  model: ModelOption
  effort: ReasoningEffortId
  onEffortChange: (effort: ReasoningEffortId) => void
}) {
  const t = useI18n()
  const specRows = [
    { icon: Layers, label: t.spec.context, value: model.context },
    { icon: Gauge, label: t.spec.speed, value: t.speed[model.speed] },
    { icon: Wallet, label: t.spec.cost, value: t.cost[model.cost] },
  ]

  return (
    <div className="h-80 w-56 shrink-0 overflow-y-auto border-l bg-muted/40 p-4">
      <p className="font-heading text-sm font-semibold text-foreground">
        {model.name}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{provider.name}</p>
      <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
        {t.models[model.id as keyof typeof t.models]?.description}
      </p>
      <dl className="mt-4 space-y-2.5">
        {specRows.map((row) => (
          <div key={row.label} className="flex items-center text-xs">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <row.icon aria-hidden className="size-3.5" />
              {row.label}
            </dt>
            <dd className="ml-auto font-medium text-foreground">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      {model.reasoningEfforts && (
        <ReasoningEffortControl
          levels={model.reasoningEfforts}
          value={effort}
          onChange={onEffortChange}
        />
      )}
    </div>
  )
}

function ModelListItem({
  provider,
  model,
  selected,
  onPreview,
  onSelect,
}: {
  provider: ProviderOption
  model: ModelOption
  selected: boolean
  onPreview: () => void
  onSelect: () => void
}) {
  const t = useI18n()

  return (
    <button
      type="button"
      aria-current={selected || undefined}
      onMouseEnter={onPreview}
      onFocus={onPreview}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none",
        selected ? "bg-muted" : "hover:bg-muted/60"
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span
            className={cn(
              "truncate text-[13px] text-foreground",
              selected && "font-medium"
            )}
          >
            {model.name}
          </span>
          {model.badge && (
            <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 text-[11px] text-secondary-foreground">
              {t.badge[model.badge]}
            </span>
          )}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {provider.name}
        </span>
      </span>
      {selected && (
        <Check aria-hidden className="size-3.5 shrink-0 text-foreground" />
      )}
    </button>
  )
}

export function ModelPicker({
  value,
  onChange,
  effort,
  onEffortChange,
}: {
  value: string
  onChange: (modelId: string) => void
  effort: ReasoningEffortId
  onEffortChange: (effort: ReasoningEffortId) => void
}) {
  const t = useI18n()
  const [open, setOpen] = useState(false)
  const [previewId, setPreviewId] = useState(value)
  const selected = findModel(value)
  const preview = findModel(previewId) ?? selected

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setPreviewId(value)
      }}
    >
      <PopoverTrigger
        render={
          <PromptInputButton
            variant="ghost"
            size="sm"
            aria-label={t.picker.selectModel}
            className="gap-1.5 px-2 font-medium text-muted-foreground hover:text-foreground"
          />
        }
      >
        <Sparkles aria-hidden className="size-3.5" />
        <span className="max-w-40 truncate">
          {selected
            ? selected.model.reasoningEfforts
              ? `${selected.model.name} · ${t.effort[effort]}`
              : selected.model.name
            : t.picker.modelSection}
        </span>
        <ChevronUp aria-hidden className="size-3" />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-[540px] flex-row items-stretch gap-0 overflow-hidden bg-popover/85 p-0 backdrop-blur-md"
      >
        <div className="h-80 min-w-0 flex-1 overflow-y-auto p-1.5">
          <p className="px-2 pt-1 pb-1.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            {t.picker.modelSection}
          </p>
          {PROVIDERS.map((provider) => (
            <div key={provider.id} className="mt-1 first:mt-0">
              {provider.models.map((model) => (
                <ModelListItem
                  key={model.id}
                  provider={provider}
                  model={model}
                  selected={model.id === value}
                  onPreview={() => setPreviewId(model.id)}
                  onSelect={() => {
                    onChange(model.id)
                    setPreviewId(model.id)
                    setOpen(false)
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        {preview && (
          <ModelDetailPane
            provider={preview.provider}
            model={preview.model}
            effort={effort}
            onEffortChange={(next) => {
              // Effort clicked on a previewed (not yet selected) model:
              // choosing its reasoning level implies choosing the model.
              if (preview.model.id !== value) onChange(preview.model.id)
              onEffortChange(next)
              // Picking a reasoning level completes the selection; close.
              setOpen(false)
            }}
          />
        )}
      </PopoverContent>
    </Popover>
  )
}
