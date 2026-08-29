"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { projectThread } from "@/lib/api/thread"
import type { HistoryItem } from "@/lib/api/types"

import { mockHistory, mockIds } from "./conversation"

/**
 * Mock conversation controller. Owns the ledger items, simulates the async
 * turn lifecycle (202 accepted -> telemetry text_delta frames accumulate)
 * and approval resolution, so the page stays declarative. Replaced by the
 * real /v1/agent-runtimes client later — the ThreadEntry projection the UI
 * consumes stays identical.
 */
export function useMockConversation() {
  const [items, setItems] = useState<HistoryItem[]>(mockHistory.items)
  const [streaming, setStreaming] = useState(false)
  const busyRef = useRef(false)
  const seqRef = useRef(mockHistory.items.length)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null)

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      if (intervalRef.current) clearInterval(intervalRef.current)
    },
    []
  )

  const entries = useMemo(() => projectThread(items), [items])

  const append = useCallback((turnId: string, event: HistoryItem["event"]) => {
    const item: HistoryItem = {
      event_seq: String(++seqRef.current),
      event_version: 1,
      session_id: mockIds.sessionId,
      turn_id: turnId,
      created_at: new Date().toISOString(),
      event,
    }
    setItems((prev) => [...prev, item])
    return item.event_seq
  }, [])

  const send = useCallback(
    (text: string, content: { reply: string; reasoning?: string }) => {
      if (busyRef.current) return
      busyRef.current = true
      setStreaming(true)

      const turnId = crypto.randomUUID()
      append(turnId, {
        type: "message_appended",
        data: {
          message: { role: "user", content: { type: "text", data: text } },
        },
      })

      timeoutRef.current = setTimeout(() => {
        const assistantSeq = append(turnId, {
          type: "message_appended",
          data: {
            message: {
              role: "assistant",
              content: { type: "text", data: "" },
              ...(content.reasoning
                ? { reasoning_content: content.reasoning }
                : {}),
            },
          },
        })

        let pos = 0
        intervalRef.current = setInterval(() => {
          pos += 3
          const chunk = content.reply.slice(0, pos)
          const done = pos >= content.reply.length
          setItems((prev) =>
            prev.map((item) =>
              item.event_seq === assistantSeq &&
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
            if (intervalRef.current) clearInterval(intervalRef.current)
            busyRef.current = false
            setStreaming(false)
          }
        }, 24)
      }, 500)
    },
    [append]
  )

  const decide = useCallback(
    (approvalId: string, approved: boolean) => {
      // Mirror the real API: POST approval -> durable tool_approval_resolved
      // event lands on the ledger.
      append(mockIds.currentTurnId, {
        type: "tool_approval_resolved",
        data: {
          approval_id: approvalId,
          decision: approved ? "approve" : "reject",
        },
      })
    },
    [append]
  )

  return { entries, streaming, send, decide }
}
