"use client";

/**
 * App 顶栏：布局取 React Bits Pro Navbar 12 的骨架——品牌左 / 动作右，固定 h-12、
 * rounded-nav（14px，框架 chrome 不用全圆 pill）；业务导航（对话 / 设置下拉）靠左跟随品牌（用户明确）。
 * 常驻 paper/60 同色系玻璃 + shadow-band 下缘分隔，进入工作区时从 38% 丝滑展开到全宽（ease-fluid 0.9s）；
 * 由 (workspace) 路由组的 AppShell 持久挂载，对话 ↔ 设置切换不重放入场动画（用户明确要求）。
 * 设置项：点击直跳 /settings，hover/聚焦展开下拉（模型 → /settings?tab=models）。
 */
import { LanguageToggle } from "@/components/ui/language-toggle";
import { StratumMark } from "@/components/ui/stratum-mark";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/lib/i18n";
import { easeFluid } from "@/lib/motion";
import { ChevronDown, Menu } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

type AppTopBarProps = {
  /** 传入时显示移动端菜单钮（对话页侧栏抽屉）；设置页等无侧栏场景省略 */
  onMenuClick?: () => void;
};

const navItemClass =
  "relative inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-xs font-medium transition-colors duration-250";

export function AppTopBar({ onMenuClick }: AppTopBarProps): ReactNode {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  // 设置下拉：外点 / Escape 关闭
  useEffect(() => {
    if (!settingsOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!settingsRef.current?.contains(event.target as Node)) {
        setSettingsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSettingsOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [settingsOpen]);

  // 路由变化后收起菜单（hover 场景 pointerleave 会兜底，这里覆盖键盘导航）
  useEffect(() => {
    queueMicrotask(() => setSettingsOpen(false));
  }, [pathname]);

  const conversationActive = pathname.startsWith("/conversation");
  const settingsActive = pathname.startsWith("/settings");

  const activePill = (
    <motion.span
      aria-hidden
      layoutId="app-top-nav-active"
      transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.35 }}
      className="absolute inset-0 rounded-lg bg-ink/6"
    />
  );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 pt-safe-t pr-safe-r pl-safe-l sm:px-4">
      <motion.div
        initial={{ width: "38%" }}
        animate={{ width: "100%" }}
        transition={{ duration: 0.9, ease: [...easeFluid], delay: 0.1 }}
        className="rounded-nav shadow-band pointer-events-auto mx-auto border border-ink/8 bg-paper/60 backdrop-blur-md"
      >
        <div className="flex h-12 items-center gap-2 px-2">
          {onMenuClick ? (
            <button
              type="button"
              onClick={onMenuClick}
              aria-label={t.conversation.menu}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors duration-250 hover:bg-ink/5 hover:text-ink lg:hidden"
            >
              <Menu size={16} aria-hidden />
            </button>
          ) : null}

          {/* 品牌：Stratum 标志 + 字标 */}
          <Link
            href="/"
            translate="no"
            className="flex shrink-0 items-center gap-2 rounded-lg px-1 py-1"
          >
            <StratumMark className="text-brand h-7 w-7" />
            <span className="hidden font-display text-ui font-bold whitespace-nowrap text-ink min-[26rem]:inline">
              运筹 STRATUM
            </span>
          </Link>

          {/* 业务导航：对话 / 设置（靠左，跟随品牌） */}
          <nav
            aria-label={t.conversation.navAria}
            className="ml-1 flex items-center gap-0.5"
          >
            <Link
              href="/conversation"
              aria-current={conversationActive ? "page" : undefined}
              className={cn(
                navItemClass,
                conversationActive
                  ? "text-ink"
                  : "text-ink-soft hover:text-ink",
              )}
            >
              {conversationActive ? activePill : null}
              <span className="relative">{t.conversation.title}</span>
            </Link>
            <div
              ref={settingsRef}
              className="relative"
              onPointerEnter={() => setSettingsOpen(true)}
              onPointerLeave={() => setSettingsOpen(false)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setSettingsOpen(false);
                }
              }}
            >
              <Link
                href="/settings"
                aria-haspopup="menu"
                aria-expanded={settingsOpen}
                onFocus={() => setSettingsOpen(true)}
                className={cn(
                  navItemClass,
                  settingsActive
                    ? "text-ink"
                    : "text-ink-soft hover:text-ink",
                )}
              >
                {settingsActive ? activePill : null}
                <span className="relative flex items-center gap-1">
                  {t.settings.title}
                  <ChevronDown
                    size={12}
                    aria-hidden
                    className={cn(
                      "transition-transform duration-250",
                      settingsOpen && "rotate-180",
                    )}
                  />
                </span>
              </Link>
              <AnimatePresence>
                {settingsOpen ? (
                  <div className="absolute top-full left-1/2 z-30 w-56 -translate-x-1/2 pt-2">
                    <motion.div
                      role="menu"
                      aria-label={t.settings.title}
                      initial={
                        reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        reduce
                          ? { opacity: 0, transition: { duration: 0.14 } }
                          : {
                              opacity: 0,
                              y: -4,
                              scale: 0.98,
                              transition: { duration: 0.16 },
                            }
                      }
                      transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                      className="rounded-nav shadow-card origin-top border border-ink/8 bg-paper p-1.5"
                    >
                      <Link
                        role="menuitem"
                        href="/settings?tab=models"
                        onClick={() => setSettingsOpen(false)}
                        className="flex flex-col gap-0.5 rounded-lg px-3 py-2 transition-colors duration-250 hover:bg-paper-dim"
                      >
                        <span className="text-sm font-medium text-ink">
                          {t.settings.tabs.models}
                        </span>
                        <span className="text-xs text-ink-soft">
                          {t.settings.modelsHint}
                        </span>
                      </Link>
                    </motion.div>
                  </div>
                ) : null}
              </AnimatePresence>
            </div>
          </nav>

          {/* 右侧动作：语言切换钉最右；GitHub 入口已按用户要求从 nav 移除（footer 保留） */}
          <div className="ml-auto flex items-center gap-1.5 text-ink">
            <LanguageToggle />
          </div>
        </div>
      </motion.div>
    </header>
  );
}
