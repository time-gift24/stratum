"use client"

import { useEffect, useId, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowRight, Menu, Sparkle, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import { cn } from "@/lib/utils"

const SPRING = { type: "spring" as const, bounce: 0, duration: 0.35 }
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]
const EASE_DRAWER: [number, number, number, number] = [0.32, 0.72, 0, 1]

const LINKS = [
  { id: "product", label: "Product", href: "#product" },
  { id: "customers", label: "Customers", href: "#customers" },
  { id: "pricing", label: "Pricing", href: "#pricing" },
  { id: "docs", label: "Docs", href: "#docs" },
]

export function SiteNavbar() {
  const reduce = useReducedMotion()
  const uid = useId()
  const [active, setActive] = useState("product")
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-4 sm:pt-4">
        <header
          className={cn(
            "pointer-events-auto flex h-12 w-full max-w-[680px] items-center gap-2 rounded-xl border px-2 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 ease-out motion-reduce:transition-none",
            scrolled
              ? "border-border bg-background/80 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)]"
              : "border-transparent bg-background/60"
          )}
        >
          <a
            href="#"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg pr-1 pl-1.5 focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
          >
            <span
              aria-hidden
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground"
            >
              <Sparkle className="h-3.5 w-3.5" />
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.015em] text-foreground">
              Stratum
            </span>
          </a>

          <NavigationMenu className="mx-auto hidden sm:flex">
            <NavigationMenuList className="gap-0.5" aria-label="Primary">
              {LINKS.map((link) => (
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

          <Button size="lg" className="ml-auto hidden sm:inline-flex">
            Get started
            <ArrowRight aria-hidden />
          </Button>

          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="ml-auto sm:hidden"
          >
            <Menu />
          </Button>
        </header>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              aria-hidden
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                transition: { duration: 0.16, ease: EASE_OUT },
              }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="fixed inset-0 z-50 bg-neutral-950/40 sm:hidden"
            />
            <motion.div
              initial={
                reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduce
                  ? { opacity: 0, transition: { duration: 0.14 } }
                  : {
                      opacity: 0,
                      y: -8,
                      scale: 0.98,
                      transition: { duration: 0.16, ease: EASE_OUT },
                    }
              }
              transition={{ duration: 0.26, ease: EASE_DRAWER }}
              className="fixed inset-x-3 top-3 z-50 origin-top rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18)] sm:hidden"
            >
              <div className="flex h-8 items-center justify-between pr-1 pl-1.5">
                <span className="text-[14px] font-semibold tracking-[-0.015em] text-foreground">
                  Stratum
                </span>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                >
                  <X />
                </Button>
              </div>
              <nav aria-label="Primary" className="mt-1">
                {LINKS.map((link) => (
                  <Button
                    key={link.id}
                    variant="ghost"
                    size="lg"
                    onClick={() => {
                      setActive(link.id)
                      setOpen(false)
                    }}
                    render={<a href={link.href} />}
                    className="h-10 w-full justify-start px-2.5 text-[13px]"
                  >
                    {link.label}
                  </Button>
                ))}
              </nav>
              <Button size="lg" className="mt-1 h-10 w-full">
                Get started
                <ArrowRight aria-hidden />
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
