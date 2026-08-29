"use client"

import { useEffect } from "react"

import { ConversationComposer } from "@/components/stratum-ui/conversation-composer"
import { ConversationThread } from "@/components/stratum-ui/conversation-thread"
import { useMockConversation } from "@/lib/mocks/use-conversation"
import { useI18n } from "@/lib/i18n"
import { scrollMaskClass, useScrollEdges } from "@/lib/use-scroll-edges"
import { cn } from "@/lib/utils"

export default function ConversationPage() {
  const t = useI18n()
  const { entries, streaming, send, decide } = useMockConversation()
  const {
    ref: scrollRef,
    edges,
    update: updateEdges,
    onScroll,
  } = useScrollEdges<HTMLDivElement>()

  // Stick to the newest content while streaming.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
    updateEdges()
  }, [entries, scrollRef, updateEdges])

  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollRef}
          onScroll={onScroll}
          className={cn("h-full overflow-y-auto", scrollMaskClass(edges))}
        >
          <div className="mx-auto w-full max-w-2xl pt-12 pb-12">
            <ConversationThread entries={entries} onDecide={decide} />
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-2xl shrink-0">
        <ConversationComposer
          generating={streaming}
          onSend={(text, selection) =>
            send(text, {
              reply: t.mock.reply,
              reasoning:
                selection.effort === "standard" ? undefined : t.mock.reasoning,
            })
          }
        />
      </div>
    </div>
  )
}
