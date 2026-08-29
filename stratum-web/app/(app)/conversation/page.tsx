"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { ConversationComposer } from "@/components/stratum-ui/conversation-composer"
import { ConversationThread } from "@/components/stratum-ui/conversation-thread"
import type { ReasoningEffortId } from "@/components/stratum-ui/composer-data"
import { projectThread } from "@/lib/api/thread"
import type { HistoryItem } from "@/lib/api/types"
import { mockHistory, mockIds } from "@/lib/mocks/conversation"
import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"

function makeItem(
  eventSeq: number,
  turnId: string,
  event: HistoryItem["event"]
): HistoryItem {
  return {
    event_seq: String(eventSeq),
    event_version: 1,
    session_id: mockIds.sessionId,
    turn_id: turnId,
    created_at: new Date().toISOString(),
    event,
  }
}

export default function ConversationPage() {
  const t = useI18n()
  const [items, setItems] = useState<HistoryItem[]>(mockHistory.items)
  const [streaming, setStreaming] = useState(false)
  const [edges, setEdges] = useState({ start: false, end: false })
  const scrollRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setInterval>>(null)

  const entries = useMemo(() => projectThread(items), [items])

  const updateEdges = () => {
    const el = scrollRef.current
    if (!el) return
    const { scrollTop, scrollHeight, clientHeight } = el
    setEdges({
      start: scrollTop > 1,
      end: Math.ceil(scrollTop + clientHeight) < scrollHeight - 1,
    })
  }

  // Stick to the newest content while streaming.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
    updateEdges()
  }, [entries])

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  const send = (
    text: string,
    selection: { agentId: string; modelId: string; effort: ReasoningEffortId }
  ) => {
    if (streaming) return
    const turnId = crypto.randomUUID()
    setItems((prev) => [
      ...prev,
      makeItem(prev.length + 1, turnId, {
        type: "message_appended",
        data: { message: { role: "user", content: { type: "text", data: text } } },
      }),
    ])
    setStreaming(true)

    // Simulate the async turn: 202 accepted, then telemetry text_delta
    // frames accumulate into the assistant message.
    const reply = t.mock.reply
    const reasoning = selection.effort === "standard" ? undefined : t.mock.reasoning
    const assistantSeq = items.length + 2
    setTimeout(() => {
      setItems((prev) => [
        ...prev,
        makeItem(assistantSeq, turnId, {
          type: "message_appended",
          data: {
            message: {
              role: "assistant",
              content: { type: "text", data: "" },
              ...(reasoning ? { reasoning_content: reasoning } : {}),
            },
          },
        }),
      ])
      let pos = 0
      timerRef.current = setInterval(() => {
        pos += 3
        const done = pos >= reply.length
        const chunk = reply.slice(0, pos)
        setItems((prev) =>
          prev.map((item) =>
            item.event_seq === String(assistantSeq) &&
            item.event.type === "message_appended"
              ? {
                  ...item,
                  event: {
                    type: "message_appended",
                    data: {
                      message: {
                        ...item.event.data.message,
                        content: { type: "text", data: chunk },
                      },
                    },
                  },
                }
              : item
          )
        )
        if (done) {
          if (timerRef.current) clearInterval(timerRef.current)
          setStreaming(false)
        }
      }, 24)
    }, 500)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollRef}
          onScroll={updateEdges}
          className={cn(
            "h-full overflow-y-auto",
            edges.start && edges.end
              ? "scroll-mask-both"
              : edges.start
                ? "scroll-mask-top"
                : edges.end
                  ? "scroll-mask-bottom"
                  : ""
          )}
        >
          <div className="mx-auto w-full max-w-2xl pt-12 pb-12">
            <ConversationThread
              entries={entries}
              onDecide={(approvalId, approved) =>
                // Mirror the real API: POST approval -> durable
                // tool_approval_resolved event lands on the ledger.
                setItems((prev) => [
                  ...prev,
                  makeItem(prev.length + 1, mockIds.currentTurnId, {
                    type: "tool_approval_resolved",
                    data: {
                      approval_id: approvalId,
                      decision: approved ? "approve" : "reject",
                    },
                  }),
                ])
              }
            />
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-2xl shrink-0">
        <ConversationComposer onSend={send} generating={streaming} />
      </div>
    </div>
  )
}
