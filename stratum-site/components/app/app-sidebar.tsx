"use client";

/**
 * App 侧栏：NavTree 组件驱动，位于顶栏之下（上下结构）。
 * 纯展示组件——sections 由 AppShell 按路由注入（对话：新对话/历史；设置：模型）；
 * 布局：无品牌图标行——折叠开关钉在侧栏右上角（用户明确；right-3 两态一致，
 * 宽度动画时随右缘连续滑动，终态落在轨内 12px 槽位），顶部留白与开关槽同高，
 * 两态导航图标坐标不变；主导航在中部滚动区，资源钉在最底部；
 * 桌面可折叠为图标轨（cookie 记忆，SSR 首帧即正确宽度），lg 以下收纳为抽屉。
 */
import { NavTree, type NavTreeSection } from "@/components/ui/nav-tree";
import { StratumMark } from "@/components/ui/stratum-mark";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/lib/i18n";
import { ChevronsLeft, ChevronsRight, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

const COLLAPSE_KEY = "stratum-site-sidebar-collapsed";

export function AppSidebar({
  open,
  onClose,
  initialCollapsed = false,
  mainSections,
  resourceSections,
}: {
  open: boolean;
  onClose: () => void;
  /** SSR 首帧折叠态（服务端读 cookie 传入），避免挂载后恢复造成宽度跳动 */
  initialCollapsed?: boolean;
  /** 主导航（中部滚动区）与资源导航（钉在底部），由 AppShell 按路由注入 */
  mainSections: NavTreeSection[];
  resourceSections: NavTreeSection[];
}): ReactNode {
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const closeRef = useRef<HTMLButtonElement>(null);

  // 抽屉打开：焦点移到关闭钮，Escape 关闭
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const toggleCollapsed = () => {
    // cookie 写入放在事件处理器里，state updater 保持纯净（StrictMode 会双调 updater）
    const next = !collapsed;
    document.cookie = `${COLLAPSE_KEY}=${next ? "1" : "0"}; path=/; max-age=31536000; SameSite=Lax`;
    setCollapsed(next);
  };

  return (
    <>
      {/* 桌面：nav 之下的静态栏，可折叠为图标轨，内容独立滚动；右侧分割线满高、上下对称渐隐 */}
      <aside
        className={cn(
          "sticky top-16 hidden h-app-view shrink-0 flex-col pt-2 pb-8 transition-[width] duration-300 ease-fluid lg:flex",
          collapsed ? "w-16" : "w-60",
        )}
      >
        {/* 分割线：满高，上下两端对称渐隐 */}
        <span
          aria-hidden
          className="mask-divider-y absolute inset-y-0 right-0 w-px bg-ink/10"
        />
        {/* 折叠开关钉在侧栏右上角（用户明确）：right-3 两态一致——宽度动画时随右缘连续滑动，
            终态恰好落在轨内 12px 槽位；不占导航行，图标位置契约不受影响 */}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? t.conversation.expand : t.conversation.collapse}
          title={collapsed ? t.conversation.expand : t.conversation.collapse}
          className="absolute top-2 right-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors duration-250 hover:bg-ink/5 hover:text-ink"
        >
          {collapsed ? (
            <ChevronsRight size={16} aria-hidden />
          ) : (
            <ChevronsLeft size={16} aria-hidden />
          )}
        </button>
        {/* 顶部留白带：与开关槽同高（40+12），两态导航图标 y 坐标一致 */}
        <div aria-hidden className="mb-3 h-10 shrink-0" />
        <div className="flex-1 overflow-y-auto">
          <NavTree
            sections={mainSections}
            collapsed={collapsed}
            ariaLabel={t.conversation.navAria}
          />
        </div>
        <div className="shrink-0 pt-3">
          <NavTree
            sections={resourceSections}
            collapsed={collapsed}
            ariaLabel={t.conversation.navAria}
          />
        </div>
      </aside>

      {/* 移动/中屏：抽屉（dialog；不加 inert——结构成本高，记为已知取舍） */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden
            onClick={onClose}
            className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={t.conversation.menu}
            className="shadow-card absolute inset-y-0 left-0 flex w-72 flex-col bg-white"
          >
            <div className="flex items-center justify-between px-4 py-4">
              <StratumMark className="text-brand h-7 w-7" />
              <CloseButton onClose={onClose} closeRef={closeRef} />
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <NavTree
                sections={mainSections}
                onNavigate={onClose}
                ariaLabel={t.conversation.navAria}
              />
            </div>
            <div className="shrink-0 py-3">
              <NavTree
                sections={resourceSections}
                onNavigate={onClose}
                ariaLabel={t.conversation.navAria}
              />
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}

function CloseButton({
  onClose,
  closeRef,
}: {
  onClose: () => void;
  closeRef?: RefObject<HTMLButtonElement | null>;
}): ReactNode {
  const { t } = useLanguage();
  return (
    <button
      ref={closeRef}
      type="button"
      onClick={onClose}
      aria-label={t.conversation.close}
      className="cursor-pointer p-2 text-ink-soft transition-colors hover:text-ink"
    >
      <X size={18} aria-hidden />
    </button>
  );
}
