"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/**
 * Shared scroll-edge detection (top/bottom), with a ResizeObserver so
 * content growth re-evaluates the edges. Used by the nav surfaces and the
 * conversation scroll viewport.
 */
export function useScrollEdges<T extends HTMLElement>() {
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

  return { ref, edges, update, onScroll: update }
}

/** Pick the content-fade mask class for the current scroll edges. */
export function scrollMaskClass(edges: { start: boolean; end: boolean }) {
  if (edges.start && edges.end) return "scroll-mask-both"
  if (edges.start) return "scroll-mask-top"
  if (edges.end) return "scroll-mask-bottom"
  return ""
}
