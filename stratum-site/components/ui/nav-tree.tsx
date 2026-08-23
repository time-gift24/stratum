"use client";

/**
 * NavTree — 可复用导航树组件。
 * 章法：mono 小节标签 + 扁平图标列（无树线、无缩进）；行高 40px、图标槽 40×40、行距 6px、小节间距 24px。
 * 两态同坐标契约（用户明确要求：切换折叠时任何图标位置不动）——
 *   展开：容器 px-3，图标槽左缘 12px，图标中线 x=32；
 *   折叠：同样左锚定 px-3（12px 左缘在 64px 轨内天然居中），不用 items-center——居中会随宽度动画摆动；
 *   纵向：行高/行距/小节间距两态一致，折叠时小节标签以同高占位（h-4 + mb-2 = 24px）。
 */
import { cn } from "@/lib/cn";
import Link from "next/link";
import type { ReactNode } from "react";

export type NavTreeItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  /** 形如 NEW 的小徽标 */
  badge?: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  active?: boolean;
};

export type NavTreeSection = {
  id: string;
  label?: string;
  /** 小节说明文字（非链接，如空态提示） */
  note?: string;
  items: NavTreeItem[];
};

type NavTreeProps = {
  sections: NavTreeSection[];
  collapsed?: boolean;
  /** 条目点击后回调（抽屉场景用于收起） */
  onNavigate?: () => void;
  /** nav 的无障碍名称，默认 "sections" */
  ariaLabel?: string;
  className?: string;
};

const itemBase =
  "group relative flex h-10 items-center gap-2.5 rounded-lg text-xs whitespace-nowrap transition-[background-color,color] duration-250 ease-fluid";

function Item({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavTreeItem;
  collapsed: boolean;
  onNavigate?: () => void;
}): ReactNode {
  const cls = cn(
    itemBase,
    collapsed ? "w-10 justify-center p-0" : "pr-3",
    item.active
      ? "bg-seal/8 font-medium text-seal"
      : "text-ink-soft hover:bg-seal/6 hover:text-seal",
  );
  const inner = (
    <>
      {/* 图标槽固定 40×40：两态图标中线同为 x=32，切换折叠时图标不动 */}
      <span
        aria-hidden
        className={cn(
          "flex w-10 shrink-0 items-center justify-center transition-colors duration-250",
          item.active ? "text-seal" : "text-ink-soft/70 group-hover:text-seal",
        )}
      >
        {item.icon}
      </span>
      <span className={cn(collapsed && "sr-only")}>{item.label}</span>
      {item.badge && !collapsed ? (
        <span className="rounded-pill border border-ink/15 px-1.5 font-mono text-xs leading-4 text-ink-soft">
          {item.badge}
        </span>
      ) : null}
    </>
  );

  const handleClick = () => {
    item.onClick?.();
    onNavigate?.();
  };

  if (item.href && item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noreferrer"
        className={cls}
        title={collapsed ? item.label : undefined}
        onClick={handleClick}
      >
        {inner}
      </a>
    );
  }
  if (item.href) {
    return (
      <Link
        href={item.href}
        className={cls}
        title={collapsed ? item.label : undefined}
        aria-current={item.active ? "page" : undefined}
        onClick={handleClick}
      >
        {inner}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={cn(cls, "w-full cursor-pointer text-left")}
      title={collapsed ? item.label : undefined}
      aria-current={item.active ? "page" : undefined}
      onClick={handleClick}
    >
      {inner}
    </button>
  );
}

export function NavTree({
  sections,
  collapsed = false,
  onNavigate,
  ariaLabel = "sections",
  className,
}: NavTreeProps): ReactNode {
  // 折叠态跳过无条目小节：标签/说明已隐去，空小节没有可承载的内容
  const visibleSections = collapsed
    ? sections.filter((section) => section.items.length > 0)
    : sections;
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "flex flex-col gap-6 overflow-x-hidden px-3",
        className,
      )}
    >
      {visibleSections.map((section) => (
        <div key={section.id}>
          {section.label ? (
            collapsed ? (
              /* 标签同高占位（16+8=24px）：保持与展开态一致的纵向节奏 */
              <div aria-hidden className="mb-2 h-4" />
            ) : (
              <p className="tracking-label mb-2 px-3 font-mono text-xs whitespace-nowrap text-ink-soft/80 uppercase">
                {section.label}
              </p>
            )
          ) : null}
          {section.note && !collapsed ? (
            <p className="px-3 py-0.5 text-xs whitespace-nowrap text-ink-soft/60">
              {section.note}
            </p>
          ) : null}
          {/* 两态一律左锚定：折叠终态 12px 左缘天然等于 64px 轨内居中，
              且切换动画期间位置不随宽度重算（居中会随宽度摆动） */}
          <ul className="flex flex-col gap-1.5">
            {section.items.map((item) => (
              <li key={item.id}>
                <Item item={item} collapsed={collapsed} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
