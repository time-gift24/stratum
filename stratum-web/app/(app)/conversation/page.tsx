"use client"

import { useEffect, useMemo, useRef } from "react"

import { ConversationComposer } from "@/components/stratum-ui/conversation-composer"
import { ConversationThread } from "@/components/stratum-ui/conversation-thread"
import {
  TurnNavigator,
  turnAnchors,
} from "@/components/stratum-ui/turn-navigator"
import { useMockConversation } from "@/lib/mocks/use-conversation"
import { useI18n } from "@/lib/i18n"
import { useGsapScrollTo } from "@/lib/use-gsap-scroll"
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
  const scrollToY = useGsapScrollTo(scrollRef)
  const turns = useMemo(() => turnAnchors(entries), [entries])
  const pendingPinRef = useRef<string | null>(null)

  // Pin the just-sent user message to the top of the viewport once its
  // anchor has rendered.
  useEffect(() => {
    const el = scrollRef.current
    const seq = pendingPinRef.current
    if (!el || !seq) return
    const anchor = el.querySelector(`[data-turn-seq="${seq}"]`)
    if (anchor instanceof HTMLElement) {
      scrollToY(Math.max(anchor.offsetTop - 104, 0), { smooth: false })
      pendingPinRef.current = null
    }
    updateEdges()
  }, [entries, scrollRef, scrollToY, updateEdges])

  return (
    <div className="-mx-6 flex h-full flex-col">
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollRef}
          onScroll={onScroll}
          className={cn(
            "h-full scrollbar-none overflow-y-auto",
            scrollMaskClass(edges)
          )}
        >
          <div className="mx-auto w-full max-w-2xl px-6 pt-12 pb-12">
            <ConversationThread entries={entries} onDecide={decide} />
            {/*
             * Spacer so the latest user message can always scroll to the
             * top of the viewport (history rolls out of view above it).
             */}
            <div aria-hidden className="h-[calc(100svh-14rem)]" />
          </div>
        </div>
        <TurnNavigator scrollRef={scrollRef} turns={turns} />
      </div>
      <div className="mx-auto w-full max-w-2xl shrink-0 px-6">
        <ConversationComposer
          generating={streaming}
          onSend={(text, selection) => {
            const seq = send(text, {
              reply: t.mock.reply,
              reasoning:
                selection.effort === "standard" ? undefined : t.mock.reasoning,
            })
            if (seq) pendingPinRef.current = seq
          }}
        />
      </div>
    </div>
  )
}
