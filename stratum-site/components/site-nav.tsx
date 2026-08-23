"use client";

import { LanguageToggle } from "@/components/ui/language-toggle";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/config";
import { useLanguage } from "@/lib/i18n";
import { useEffect, useState, type ReactNode } from "react";

/**
 * 顶栏。页顶为纯文字（透明无玻璃），向下滚动后渐变为磨砂悬浮 pill
 * （玻璃 + blur + 软阴影经 transition 渐显）；随下潜深度在纸色/墨底两态间反相
 * （视口中线进入 abyss 渐变带即切换，`page.tsx` 渐变 stop 与本文件阈值必须一起调）。
 * 禁止 mix-blend-difference——中明度雾带上 blend 会失去对比度。
 */
export function SiteNav(): ReactNode {
  const { t } = useLanguage();
  const [deep, setDeep] = useState(false);
  const [floating, setFloating] = useState(false);

  useEffect(() => {
    let ticking = false;
    // 派生布尔只在跨越阈值时 setState
    let lastDeep = false;
    let lastFloating = false;

    function measure() {
      ticking = false;
      const scrollY = window.scrollY;
      const docH = document.documentElement.scrollHeight;
      const mid = (scrollY + window.innerHeight * 0.5) / docH;
      const isDeep = mid > 0.54 && mid < 0.7;
      const isFloating = scrollY > 8;
      if (isDeep !== lastDeep) {
        lastDeep = isDeep;
        setDeep(isDeep);
      }
      if (isFloating !== lastFloating) {
        lastFloating = isFloating;
        setFloating(isFloating);
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(measure);
      }
    }

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const linkClass =
    "inline-flex items-center py-3.5 -my-3.5 opacity-70 transition-opacity hover:opacity-100";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 pt-safe-t pr-safe-r pl-safe-l sm:px-6">
      <div
        className={cn(
          "rounded-pill pointer-events-auto mx-auto max-w-shell border transition-[background-color,border-color,box-shadow,padding,backdrop-filter] duration-300",
          floating
            ? cn(
                "py-2.5 shadow-card backdrop-blur-md",
                deep ? "border-bone/12 bg-abyss/62" : "border-ink/8 bg-paper/72",
              )
            : "border-transparent bg-transparent py-3.5 shadow-none backdrop-blur-none",
        )}
      >
        <nav
          className={cn(
            "flex w-full items-center justify-between px-4 transition-colors duration-300 sm:px-5",
            deep ? "text-bone" : "text-ink",
          )}
        >
          <a
            href="#main"
            translate="no"
            className="-my-3.5 py-3.5 font-display text-ui font-bold"
          >
            运筹 STRATUM
          </a>
          <div className="tracking-label flex items-center gap-6 font-mono text-xs uppercase">
            <a
              href="#mechanism"
              className={cn(linkClass, "hidden sm:inline-flex")}
            >
              {t.nav.mechanism}
            </a>
            <a href="#depth" className={cn(linkClass, "hidden sm:inline-flex")}>
              {t.nav.depth}
            </a>
            <a
              href="#quickstart"
              className={cn(linkClass, "hidden sm:inline-flex")}
            >
              {t.nav.quickstart}
            </a>
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noreferrer"
              className={linkClass}
            >
              {t.nav.github}
            </a>
            <LanguageToggle />
          </div>
        </nav>
      </div>
    </header>
  );
}
