"use client"

import { useCallback, useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollToPlugin } from "gsap/ScrollToPlugin"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger, useGSAP)

/**
 * One smooth-scroll entry point for the conversation viewport. Interruptible
 * (re-calling kills the in-flight tween) and reduced-motion aware.
 */
export function useGsapScrollTo(
  scrollRef: React.RefObject<HTMLDivElement | null>
) {
  const tweenRef = useRef<gsap.core.Tween | null>(null)

  useEffect(
    () => () => {
      tweenRef.current?.kill()
    },
    []
  )

  return useCallback(
    (y: number, options?: { smooth?: boolean }) => {
      const el = scrollRef.current
      if (!el) return
      tweenRef.current?.kill()
      const reduce = el.ownerDocument.defaultView?.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      if (options?.smooth === false || reduce) {
        el.scrollTop = y
        return
      }
      tweenRef.current = gsap.to(el, {
        scrollTo: { y },
        duration: 0.6,
        ease: "expo.out",
        overwrite: true,
      })
    },
    [scrollRef]
  )
}

export { gsap, ScrollTrigger, useGSAP }
