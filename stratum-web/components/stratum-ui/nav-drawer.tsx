"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"
import {
  BookOpen,
  Boxes,
  Menu,
  MessageSquare,
  Network,
  Tag,
  Users,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"

function useScrollFade<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [edges, setEdges] = useState({ start: false, end: false })

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    const { scrollTop, scrollHeight, clientHeight } = el
    setEdges({
      start: scrollTop > 1,
      end: Math.ceil(scrollTop + clientHeight) < scrollHeight - 1,
    })
  }, [])

  useEffect(() => {
    update()
    const el = ref.current
    const view = el?.ownerDocument.defaultView
    if (!el || !view?.ResizeObserver) return
    const observer = new view.ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [update])

  return { ref, edges, onScroll: update }
}

/**
 * Brand mark: three tapering strata lines — the literal meaning of
 * "stratum". Pure glyph, no container square.
 */
function StrataMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <rect x="2" y="4.5" width="20" height="3.2" rx="1.6" />
      <rect x="4.5" y="10.4" width="15" height="3.2" rx="1.6" />
      <rect x="7" y="16.3" width="10" height="3.2" rx="1.6" />
    </svg>
  )
}

export function NavBrand({ onClose }: { onClose?: () => void }) {
  const t = useI18n()

  return (
    <div className="flex h-16 shrink-0 items-center gap-3 px-4">
      <StrataMark className="h-5 w-5 shrink-0 text-foreground" />
      <div className="min-w-0 flex-1">
        <p className="font-heading truncate text-[15px] font-semibold tracking-[-0.01em] text-foreground">
          Stratum
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {t.nav.brandSub}
        </p>
      </div>
      {onClose && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={t.common.closeNavigation}
          onClick={onClose}
        >
          <X />
        </Button>
      )}
    </div>
  )
}

export function NavGroups({
  onNavigate,
  surface = "popover",
}: {
  onNavigate?: () => void
  surface?: "popover" | "sidebar"
}) {
  const t = useI18n()
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const pillId = useId()
  const {
    ref: navRef,
    edges: navEdges,
    onScroll: onNavScroll,
  } = useScrollFade<HTMLElement>()
  const fadeFrom = surface === "sidebar" ? "from-sidebar" : "from-popover"

  const groups = [
    {
      label: t.nav.site,
      items: [
        { label: t.nav.product, href: "/#product", icon: Boxes },
        { label: t.nav.customers, href: "/#customers", icon: Users },
        { label: t.nav.pricing, href: "/#pricing", icon: Tag },
        { label: t.nav.docs, href: "/#docs", icon: BookOpen },
      ],
    },
    {
      label: t.nav.workspace,
      items: [
        {
          label: t.nav.conversation,
          href: "/conversation",
          icon: MessageSquare,
          badge: "6",
        },
        { label: t.nav.ontologies, href: "/ontologies", icon: Network, badge: "4" },
      ],
    },
  ]

  return (
    <div className="relative min-h-0 flex-1">
      <nav
        ref={navRef}
        onScroll={onNavScroll}
        aria-label="Primary"
        className="h-full space-y-5 overflow-y-auto px-3 pt-1 pb-3"
      >
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-2 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const current =
                  pathname === item.href ||
                  (item.href === "/#product" && pathname === "/")
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none",
                        current
                          ? "font-medium text-primary-foreground"
                          : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                      )}
                    >
                      {current && (
                        <motion.span
                          aria-hidden
                          layoutId={`${pillId}-active`}
                          transition={
                            reduce
                              ? { duration: 0 }
                              : { type: "spring", bounce: 0, duration: 0.35 }
                          }
                          className="absolute inset-0 rounded-lg bg-primary"
                        />
                      )}
                      <item.icon
                        aria-hidden
                        className={cn(
                          "relative h-4 w-4 shrink-0",
                          current
                            ? "text-primary-foreground"
                            : "text-muted-foreground"
                        )}
                      />
                      <span className="relative min-w-0 flex-1 truncate">
                        {item.label}
                      </span>
                      {"badge" in item && item.badge && (
                        <span
                          className={cn(
                            "relative text-xs tabular-nums",
                            current
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b to-transparent transition-opacity duration-200 ease-out",
          fadeFrom,
          navEdges.start ? "opacity-100" : "opacity-0"
        )}
      />
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t to-transparent transition-opacity duration-200 ease-out",
          fadeFrom,
          navEdges.end ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  )
}

export function NavUserFooter() {
  const t = useI18n()

  return (
    <div className="shrink-0 border-t border-sidebar-border px-3 py-2.5">
      <div className="flex h-11 items-center gap-2.5 rounded-lg px-1.5">
        <span
          aria-hidden
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground/10 text-xs font-medium text-foreground"
        >
          SU
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-foreground">
            {t.user.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {t.user.email}
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * Mobile overlay drawer (site navbar): sheet + scrim, closes on navigate.
 */
export function NavDrawer() {
  const t = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="secondary"
            size="icon-lg"
            aria-label={t.common.openNavigation}
          />
        }
      >
        <Menu />
      </SheetTrigger>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="w-72 max-w-[85%] rounded-r-2xl border-r-0 bg-popover/90 p-0 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.18)] backdrop-blur-md"
      >
        <NavBrand onClose={() => setOpen(false)} />
        <NavGroups onNavigate={() => setOpen(false)} surface="popover" />
        <NavUserFooter />
      </SheetContent>
    </Sheet>
  )
}
