"use client";

/**
 * App 侧栏：NavTree 组件驱动，位于顶栏之下（上下结构）。
 * 布局：顶部「筹」字章即折叠开关（logo 资产待补，字章为占位）——两态同一坐标、同一 40×40 方格，
 * 切换时按钮不动，hover 字章淡出、方向箭头淡入并浮出文字气泡；对话/历史在中部滚动区，资源钉在最底部；
 * 桌面可折叠为图标轨（cookie 记忆，SSR 首帧即正确宽度），lg 以下收纳为抽屉。
 */
import { NavTree, type NavTreeSection } from "@/components/ui/nav-tree";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/config";
import { useLanguage } from "@/lib/i18n";
import {
  Blocks,
  ChevronsLeft,
  ChevronsRight,
  Github,
  SquarePen,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

const COLLAPSE_KEY = "stratum-site-sidebar-collapsed";

function useMainSections(): NavTreeSection[] {
  const { t } = useLanguage();
  return [
    {
      id: "conversation",
      items: [
        {
          id: "new",
          label: t.conversation.newChat,
          icon: <SquarePen size={15} />,
          href: "/conversation",
          active: true,
        },
      ],
    },
    {
      id: "history",
      label: t.conversation.history,
      note: t.conversation.historyEmpty,
      items: [],
    },
  ];
}

function useResourceSections(): NavTreeSection[] {
  const { t } = useLanguage();
  return [
    {
      id: "resources",
      label: t.conversation.resources,
      items: [
        {
          id: "gallery",
          label: t.footer.gallery,
          icon: <Blocks size={15} />,
          href: "/components",
        },
        {
          id: "github",
          label: "GitHub",
          icon: <Github size={15} />,
          href: siteConfig.githubUrl,
          external: true,
        },
      ],
    },
  ];
}

/** 品牌位。TODO(assets): 替换为正式 Stratum 标志（仓库中 SVG 已佚失）。 */
function BrandMark(): ReactNode {
  return (
    <span
      aria-hidden
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ink font-display text-xs font-bold text-paper"
    >
      筹
    </span>
  );
}

/** 字章开关：两态同一坐标、同一 40×40 方格——点击切换折叠，hover 时「筹」淡出、方向箭头淡入，并浮出文字气泡。 */
function SealToggle({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}): ReactNode {
  const { t } = useLanguage();
  const Chevron = collapsed ? ChevronsRight : ChevronsLeft;
  return (
    <span className="group relative flex">
      <button
        type="button"
        onClick={onToggle}
        aria-label={collapsed ? t.conversation.expand : t.conversation.collapse}
        className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center"
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-ink font-display text-xs font-bold text-paper">
          <span
            aria-hidden
            className="transition-opacity duration-200 group-hover:opacity-0"
          >
            筹
          </span>
          <Chevron
            size={14}
            aria-hidden
            className="absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          />
        </span>
      </button>
      <span
        aria-hidden
        className="rounded-pill pointer-events-none absolute top-1/2 left-full ml-2 -translate-y-1/2 translate-x-1 bg-ink px-2.5 py-1 text-xs whitespace-nowrap text-paper opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-x-0 group-hover:opacity-100"
      >
        {collapsed ? t.conversation.expand : t.conversation.collapse}
      </span>
    </span>
  );
}

export function AppSidebar({
  open,
  onClose,
  initialCollapsed = false,
}: {
  open: boolean;
  onClose: () => void;
  /** SSR 首帧折叠态（服务端读 cookie 传入），避免挂载后恢复造成宽度跳动 */
  initialCollapsed?: boolean;
}): ReactNode {
  const mainSections = useMainSections();
  const resourceSections = useResourceSections();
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
        {/* 字章开关两态同坐标、一律左锚定 px-3（12px 左缘在 64px 轨内天然居中），切换时按钮不动、不随宽度摆动 */}
        <div className="mb-3 flex px-3">
          <SealToggle collapsed={collapsed} onToggle={toggleCollapsed} />
        </div>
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
              <BrandMark />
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
