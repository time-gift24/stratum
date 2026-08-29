"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"

import type { ThreadEntry } from "@/lib/api/thread"
import { messageText } from "@/lib/api/thread"
import { useI18n } from "@/lib/i18n"
import { ScrollTrigger, useGSAP, useGsapScrollTo } from "@/lib/use-gsap-scroll"
import { cn } from "@/lib/utils"

export interface TurnAnchor {
  seq: string
  text: string
  role: "user" | "assistant"
}

/** Message anchors in ledger order — short dash for user, long for agent. */
export function turnAnchors(entries: ThreadEntry[]): TurnAnchor[] {
  return entries.flatMap((entry) =>
    entry.kind === "message" &&
    (entry.message.role === "user" || entry.message.role === "assistant")
      ? [
          {
            seq: entry.eventSeq,
            text: messageText(entry.message),
            role: entry.message.role,
          },
        ]
      : []
  )
}

/**
 * Right-edge turn navigator: compact dashes, one per message — short for
 * user, long for agent. Hover lengthens a dash and previews the message;
 * click smooth-scrolls it to the top. Chevrons page between anchors.
 * Current-anchor tracking is declarative via ScrollTrigger.
 */
export function TurnNavigator({
  scrollRef,
  turns,
}: {
  scrollRef: React.RefObject<HTMLDivElement | null>
  turns: TurnAnchor[]
}) {
  const t = useI18n()
  const [current, setCurrent] = useState(0)
  const scrollToY = useGsapScrollTo(scrollRef)

  // Scroll-spy: an anchor is current once its top crosses the 112px line —
  // above the 104px landing offset, below the 88px fade zone — so a
  // clicked/landing anchor always reads as current. Fires both directions.
  useGSAP(
    () => {
      const el = scrollRef.current
      if (!el || turns.length === 0) return
      const triggers = turns.map((turn, index) =>
        ScrollTrigger.create({
          scroller: el,
          trigger: `[data-turn-seq="${turn.seq}"]`,
          start: "top 112",
          end: "bottom top",
          onToggle: (self) => {
            if (self.isActive) setCurrent(index)
          },
        })
      )
      return () => triggers.forEach((trigger) => trigger.kill())
    },
    { dependencies: [turns], scope: scrollRef }
  )

  const scrollTo = (index: number) => {
    const el = scrollRef.current
    if (!el) return
    const clamped = Math.min(Math.max(index, 0), turns.length - 1)
    const anchor = el.querySelector(`[data-turn-seq="${turns[clamped].seq}"]`)
    const top = anchor instanceof HTMLElement ? anchor.offsetTop : 0
    scrollToY(Math.max(top - 104, 0))
    setCurrent(clamped)
  }

  if (turns.length === 0) return null

  return (
    <nav
      aria-label={t.thread.prevTurn}
      className="group absolute top-1/2 right-2 z-10 flex -translate-y-1/2 flex-col items-end gap-2"
    >
      <button
        type="button"
        aria-label={t.thread.prevTurn}
        disabled={current === 0}
        onClick={() => scrollTo(current - 1)}
        className="cursor-pointer text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-0"
      >
        <ChevronUp aria-hidden className="h-4 w-4" />
      </button>

      {turns.map((turn, index) => (
        <div key={turn.seq} className="group/dash relative flex items-center">
          {turn.text && (
            <span
              role="tooltip"
              className="pointer-events-none absolute right-full mr-3 w-48 rounded-lg border border-border bg-popover/90 px-3 py-2 text-xs leading-5 text-foreground opacity-0 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)] backdrop-blur-md transition-opacity duration-150 group-hover/dash:opacity-100"
            >
              <span className="line-clamp-3">{turn.text}</span>
            </span>
          )}
          <button
            type="button"
            aria-label={turn.text}
            aria-current={index === current ? "true" : undefined}
            onClick={() => scrollTo(index)}
            className="flex h-4 w-7 cursor-pointer items-center justify-end focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            <span
              aria-hidden
              className={cn(
                "h-px rounded-full transition-all duration-150 ease-out",
                turn.role === "user" ? "w-2" : "w-3.5",
                index === current
                  ? "h-0.5 w-5 bg-ring"
                  : "bg-foreground/25 group-hover/dash:h-0.5 group-hover/dash:w-5 group-hover/dash:bg-ring"
              )}
            />
          </button>
        </div>
      ))}

      <button
        type="button"
        aria-label={t.thread.nextTurn}
        disabled={current === turns.length - 1}
        onClick={() => scrollTo(current + 1)}
        className="cursor-pointer text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-0"
      >
        <ChevronDown aria-hidden className="h-4 w-4" />
      </button>
    </nav>
  )
}
