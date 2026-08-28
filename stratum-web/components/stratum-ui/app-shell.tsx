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
    <div className="flex h-svh w-full overflow-hidden">
      <div
        className={cn(
          "shrink-0 overflow-hidden transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          open ? "w-60" : "w-0"
        )}
      >
        <aside className="flex h-full w-60 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
          <NavBrand onClose={() => setOpen(false)} />
          <NavGroups surface="sidebar" />
          <NavUserFooter />
        </aside>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center px-4">
          <Button
            variant="secondary"
            size="icon-lg"
            aria-label={t.common.openNavigation}
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className={cn(open && "invisible")}
          >
            <Menu />
          </Button>
          <ThemeToggle className="ml-auto" />
        </div>
        <main className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
          {children}
        </main>
      </div>
    </div>
  )
}
