"use client"

import { useEffect, useId, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import Link from "next/link"
import { ArrowRight, Sparkle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import { NavDrawer } from "@/components/stratum-ui/nav-drawer"
import { ThemeToggle } from "@/components/stratum-ui/theme-toggle"
import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const SPRING = { type: "spring" as const, bounce: 0, duration: 0.35 }

export function SiteNavbar() {
  const t = useI18n()
  const reduce = useReducedMotion()
  const uid = useId()
  const [active, setActive] = useState("product")
  const [scrolled, setScrolled] = useState(false)

  const links = [
    { id: "product", label: t.nav.product, href: "#product" },
    { id: "customers", label: t.nav.customers, href: "#customers" },
    { id: "pricing", label: t.nav.pricing, href: "#pricing" },
    { id: "docs", label: t.nav.docs, href: "#docs" },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <>
      {/* Mobile: collapsed app header per App Sidebar 6 */}
      <div className="fixed inset-x-0 top-0 z-50 flex h-14 items-center px-4 sm:hidden">
        <NavDrawer />
        <ThemeToggle className="ml-auto" />
      </div>

      {/* Desktop: floating pill navbar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 hidden justify-center px-3 pt-4 sm:flex">
        <header
          className={cn(
            "pointer-events-auto flex h-12 w-full max-w-[680px] items-center gap-2 rounded-xl border px-2 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 ease-out motion-reduce:transition-none",
            scrolled
              ? "border-border bg-background/80 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)]"
              : "border-transparent bg-background/60"
          )}
        >
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg pr-1 pl-1.5 focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            <span
              aria-hidden
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground"
            >
              <Sparkle className="h-3.5 w-3.5" />
            </span>
            <span className="font-heading text-[14px] font-semibold tracking-[-0.015em] text-foreground">
              Stratum
            </span>
          </Link>

          <NavigationMenu className="mx-auto hidden sm:flex">
            <NavigationMenuList className="gap-0.5" aria-label="Primary">
              {links.map((link) => (
                <NavigationMenuItem key={link.id}>
                  <NavigationMenuLink
                    href={link.href}
                    active={link.id === active}
                    aria-current={link.id === active ? "page" : undefined}
                    onClick={() => setActive(link.id)}
                    className={cn(
                      "relative h-8 rounded-lg px-2.5 text-[13px] font-medium transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out",
                      link.id === active
                        ? "bg-transparent text-foreground hover:bg-transparent"
                        : "text-muted-foreground hover:bg-transparent hover:text-foreground"
                    )}
                  >
                    {link.id === active && (
                      <motion.span
                        aria-hidden
                        layoutId={`${uid}-nav`}
                        transition={reduce ? { duration: 0 } : SPRING}
                        className="absolute inset-0 rounded-lg bg-muted"
                      />
                    )}
                    <span className="relative">{link.label}</span>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          <ThemeToggle className="ml-auto hidden sm:inline-flex" />

          <Button
            size="lg"
            className="hidden rounded-full sm:inline-flex"
            render={<a href="/conversation" />}
          >
            {t.common.getStarted}
            <ArrowRight aria-hidden />
          </Button>
        </header>
      </div>
    </>
  )
}
