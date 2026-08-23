"use client";

import { LanguageToggle } from "@/components/ui/language-toggle";
import { StratumMark } from "@/components/ui/stratum-mark";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/config";
import { useLanguage } from "@/lib/i18n";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

/**
 * 顶栏。布局取 React Bits Pro Navbar 12：品牌左 / 链接居中 / 动作右 + 移动端下拉菜单，
 * 固定 h-12、rounded-nav（14px，框架 chrome 不用全圆 pill）。
 * 保留本站锁定行为：页顶为纯文字（透明无玻璃），向下滚动后渐变为磨砂悬浮条；
 * 随下潜深度在纸色/墨底两态间反相（视口中线进入 abyss 渐变带即切换，
 * `page.tsx` 渐变 stop 与本文件阈值必须一起调）。禁止 mix-blend-difference。
 */
export function SiteNav(): ReactNode {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [deep, setDeep] = useState(false);
  const [floating, setFloating] = useState(false);
  const [open, setOpen] = useState(false);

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

  // Escape 关移动菜单
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const anchors = [
    { href: "#mechanism", label: t.nav.mechanism },
    { href: "#depth", label: t.nav.depth },
    { href: "#quickstart", label: t.nav.quickstart },
  ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 pt-safe-t pr-safe-r pl-safe-l sm:px-4">
      <div className="relative mx-auto max-w-shell">
        <div
          className={cn(
            "pointer-events-auto rounded-nav flex h-12 items-center gap-2 border px-2 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300",
            floating
              ? cn(
                  "shadow-card backdrop-blur-md",
                  deep ? "border-bone/12 bg-abyss/62" : "border-ink/8 bg-paper/72",
                )
              : "border-transparent bg-transparent shadow-none backdrop-blur-none",
          )}
        >
          {/* 品牌：Stratum 标志 + 字标 */}
          <a
            href="#main"
            translate="no"
            className="flex shrink-0 items-center gap-2 rounded-lg px-1 py-1"
          >
            <StratumMark className="text-brand h-7 w-7" />
            <span
              className={cn(
                "hidden font-display text-ui font-bold transition-colors duration-300 min-[26rem]:inline",
                deep ? "text-bone" : "text-ink",
              )}
            >
              运筹 STRATUM
            </span>
          </a>

          {/* 居中锚点链接 */}
          <nav
            aria-label={t.conversation.navAria}
            className={cn(
              "mx-auto hidden items-center gap-0.5 transition-colors duration-300 sm:flex",
              deep ? "text-bone" : "text-ink",
            )}
          >
            {anchors.map((a) => (
              <a
                key={a.href}
                href={a.href}
                className="tracking-label rounded-lg px-2.5 py-1.5 font-mono text-xs uppercase opacity-70 transition-opacity duration-250 hover:opacity-100"
              >
                {a.label}
              </a>
            ))}
          </nav>

          {/* 右侧动作 */}
          <div
            className={cn(
              "ml-auto flex items-center gap-1.5 transition-colors duration-300 sm:ml-0",
              deep ? "text-bone" : "text-ink",
            )}
          >
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="tracking-label hidden rounded-lg px-2.5 py-1.5 font-mono text-xs uppercase opacity-70 transition-opacity duration-250 hover:opacity-100 md:inline-flex"
            >
              {t.nav.github}
            </a>
            <LanguageToggle />
            <Link
              href="/conversation"
              className={cn(
                "hidden h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors duration-250 sm:inline-flex",
                deep
                  ? "bg-bone text-ink hover:bg-paper"
                  : "bg-ink text-paper hover:bg-seal",
              )}
            >
              {t.nav.cta}
              <ArrowRight size={13} aria-hidden />
            </Link>
            <button
              type="button"
              aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg opacity-70 transition-opacity duration-250 hover:opacity-100 sm:hidden"
            >
              {open ? (
                <X size={16} aria-hidden />
              ) : (
                <Menu size={16} aria-hidden />
              )}
            </button>
          </div>
        </div>

        {/* 移动端下拉菜单（Navbar 12 语法：origin-top 淡入 + 轻位移缩回） */}
        <AnimatePresence>
          {open ? (
            <>
              <motion.div
                aria-hidden
                onClick={() => setOpen(false)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.16 } }}
                transition={{ duration: 0.24 }}
                className="pointer-events-auto fixed inset-0 -z-10 bg-ink/20"
              />
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0.14 } }
                    : { opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.16 } }
                }
                transition={{ duration: 0.26, ease: [0.32, 0.72, 0, 1] }}
                className="rounded-nav shadow-card pointer-events-auto absolute inset-x-0 top-full mt-2 origin-top border border-ink/8 bg-paper p-2 sm:hidden"
              >
                <nav
                  aria-label={t.conversation.navAria}
                  className="flex flex-col"
                >
                  {anchors.map((a) => (
                    <a
                      key={a.href}
                      href={a.href}
                      onClick={() => setOpen(false)}
                      className="tracking-label flex h-10 items-center rounded-lg px-3 font-mono text-xs text-ink uppercase transition-colors duration-250 hover:bg-paper-dim"
                    >
                      {a.label}
                    </a>
                  ))}
                  <a
                    href={siteConfig.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setOpen(false)}
                    className="tracking-label flex h-10 items-center rounded-lg px-3 font-mono text-xs text-ink uppercase transition-colors duration-250 hover:bg-paper-dim"
                  >
                    {t.nav.github}
                  </a>
                </nav>
                <Link
                  href="/conversation"
                  onClick={() => setOpen(false)}
                  className="mt-1 flex h-10 items-center justify-center gap-1.5 rounded-lg bg-ink text-xs font-medium text-paper transition-colors duration-250 hover:bg-seal"
                >
                  {t.nav.cta}
                  <ArrowRight size={13} aria-hidden />
                </Link>
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
