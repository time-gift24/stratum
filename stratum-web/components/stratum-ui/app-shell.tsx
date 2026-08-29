"use client"

import { useState } from "react"
import { Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  NavBrand,
  NavGroups,
  NavUserFooter,
} from "@/components/stratum-ui/nav-drawer"
import { ThemeToggle } from "@/components/stratum-ui/theme-toggle"
import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/**
 * App shell per React Bits Pro "App Sidebar 6", adapted to a structural
 * left-right layout: the expanded sidebar occupies layout width and pushes
 * the content column; collapsed, only the menu trigger remains top-left.
 */
export function AppShell({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [open, setOpen] = useState(true)
  const t = useI18n()

  return (
    <div className="relative flex h-svh w-full overflow-hidden">
      <div
        aria-hidden
        className="bg-ambient pointer-events-none absolute inset-0"
      />
      <div
        className={cn(
          "shrink-0 overflow-hidden transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          open ? "w-[252px]" : "w-0"
        )}
      >
        <div className="h-full w-[252px] py-3 pl-3">
          <aside className="flex h-full w-60 flex-col overflow-hidden rounded-xl border border-sidebar-border bg-sidebar/90 text-sidebar-foreground shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)] backdrop-blur-md">
            <NavBrand onClose={() => setOpen(false)} />
            <NavGroups surface="sidebar" />
            <NavUserFooter />
          </aside>
        </div>
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col">
        <main className="min-h-0 flex-1 overflow-y-auto px-6 pb-2">
          {children}
        </main>
        {/* Floating controls: no layout cost, content keeps full height. */}
        <Button
          variant="secondary"
          size="icon-lg"
          aria-label={t.common.openNavigation}
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className={cn("absolute top-3 left-4 z-10", open && "invisible")}
        >
          <Menu />
        </Button>
        <ThemeToggle className="absolute top-3 right-4 z-10" />
      </div>
    </div>
  )
}
