"use client"

import { useState } from "react"
import { Check, ChevronRight, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  messageText,
  type ThreadEntry,
  type ToolCallState,
} from "@/lib/api/thread"
import type { ChatMessage } from "@/lib/api/types"
import { useI18n, type Dictionary } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/**
 * Thread projection renderer, per React Bits Pro "Tool Calls 6": each tool
 * call is one row — status dot, mono name, raw-request disclosure, and
 * approve/reject actions while pending. Reasoning stays collapsed until
 * asked for (progressive transparency).
 */
export function ConversationThread({
  entries,
  onDecide,
}: {
  entries: ThreadEntry[]
  onDecide: (approvalId: string, approved: boolean) => void
}) {
  return (
    <div className="flex flex-col gap-5">
      {entries.map((entry) =>
        entry.kind === "message" ? (
          <MessageBlock
            key={entry.eventSeq}
            turnSeq={entry.eventSeq}
            message={entry.message}
            toolCalls={entry.toolCalls}
            onDecide={onDecide}
          />
        ) : (
          <ToolCallRow
            key={entry.eventSeq}
            state={entry.state}
            onDecide={onDecide}
          />
        )
      )}
    </div>
  )
}

function MessageBlock({
  turnSeq,
  message,
  toolCalls,
  onDecide,
}: {
  turnSeq?: string
  message: ChatMessage
  toolCalls: ToolCallState[]
  onDecide: (approvalId: string, approved: boolean) => void
}) {
  const t = useI18n()
  const text = messageText(message)

  if (message.role === "user") {
    return (
      <div data-turn-seq={turnSeq} className="flex justify-end">
        <p className="max-w-[85%] rounded-xl bg-ring/10 px-4 py-2.5 text-sm whitespace-pre-wrap">
          {text}
        </p>
      </div>
    )
  }

  if (!text && !message.reasoning_content && toolCalls.length === 0) {
    // Empty assistant message while telemetry streams in.
    return (
      <div data-turn-seq={turnSeq}>
        <span
          aria-hidden
          className="inline-block h-2 w-2 animate-pulse rounded-full bg-ring"
        />
      </div>
    )
  }

  return (
    <div data-turn-seq={turnSeq} className="space-y-2">
      {message.reasoning_content && (
        <Disclosure
          label={t.thread.thinking}
          text={message.reasoning_content}
        />
      )}
      {text && <p className="text-sm leading-6 whitespace-pre-wrap">{text}</p>}
      {toolCalls.length > 0 && (
        <ul className="space-y-1.5 pt-1">
          {toolCalls.map((state) => (
            <li key={state.call.call_id}>
              <ToolCallRow state={state} onDecide={onDecide} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Disclosure({ label, text }: { label: string; text: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex cursor-pointer items-center gap-1 text-[13px] text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none",
            open && "rotate-90"
          )}
        />
        {label}
      </button>
      {open && (
        <p className="mt-1.5 pl-5 text-[13px] leading-6 whitespace-pre-wrap text-muted-foreground">
          {text}
        </p>
      )}
    </div>
  )
}

function statusText(state: ToolCallState, t: Dictionary): string {
  if (state.decision) {
    return state.decision === "approve" ? t.thread.approved : t.thread.rejected
  }
  if (state.approval) {
    return `${t.thread.approvalPending} · ${t.thread.danger[state.approval.danger_level]}`
  }
  return state.result !== undefined ? t.thread.completed : ""
}

function ToolCallRow({
  state,
  onDecide,
}: {
  state: ToolCallState
  onDecide: (approvalId: string, approved: boolean) => void
}) {
  const t = useI18n()
  const [showRaw, setShowRaw] = useState(false)
  const approval = state.approval
  const pending = approval !== undefined && state.decision === undefined

  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden
          className={cn(
            "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
            pending ? "bg-coral" : "bg-foreground/25"
          )}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-mono text-xs font-medium">{state.call.name}</p>
            <span className="shrink-0 text-xs text-muted-foreground">
              {statusText(state, t)}
            </span>
          </div>

          <button
            type="button"
            aria-expanded={showRaw}
            onClick={() => setShowRaw((v) => !v)}
            className="mt-2 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-muted px-2 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            <ChevronRight
              aria-hidden
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none",
                showRaw && "rotate-90"
              )}
            />
            {t.thread.viewRequest}
          </button>
          {showRaw && (
            <div className="mt-2 space-y-2">
              <pre className="max-h-32 overflow-auto rounded-md bg-muted p-3 font-mono text-xs leading-5 whitespace-pre text-muted-foreground">
                {JSON.stringify(state.call.arguments, null, 2)}
              </pre>
              {state.result !== undefined && (
                <pre className="max-h-32 overflow-auto rounded-md bg-muted p-3 font-mono text-xs leading-5 whitespace-pre text-muted-foreground">
                  {state.result}
                </pre>
              )}
            </div>
          )}

          {approval && !state.decision && (
            <div className="mt-3 flex items-center gap-2">
              <Button
                size="sm"
                onClick={() => onDecide(approval.approval_id, true)}
              >
                <Check aria-hidden />
                {t.thread.approve}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDecide(approval.approval_id, false)}
              >
                <X aria-hidden />
                {t.thread.reject}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
