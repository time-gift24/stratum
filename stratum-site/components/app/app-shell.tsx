"use client";

/**
 * 工作区外壳（(workspace) 路由组：/conversation、/settings 共用）。
 * 顶栏 + 左侧栏是工作区共享 chrome（用户明确：每个页面都有左侧边栏，侧栏是高度复用组件）——
 * 顶栏持久挂载，对话 ↔ 设置切换不重放入场展开动画；
 * 侧栏由 AppShell 按路由注入 sections（对话：新对话/历史；设置：模型），折叠态 cookie 由 (workspace)/layout 服务端读入；
 * 抽屉开关状态也在这里，顶栏移动菜单钮全工作区可用。
 */
import { AppSidebar } from "@/components/app/app-sidebar";
import { AppTopBar } from "@/components/app/app-top-bar";
import type { NavTreeSection } from "@/components/ui/nav-tree";
import { siteConfig } from "@/lib/config";
import { useLanguage } from "@/lib/i18n";
import { Blocks, Boxes, Github, SquarePen } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

function useWorkspaceSections(pathname: string): {
  main: NavTreeSection[];
  resources: NavTreeSection[];
} {
  const { t } = useLanguage();
  const settings = pathname.startsWith("/settings");
  return {
    main: settings
      ? [
          {
            id: "settings",
            items: [
              {
                id: "models",
                label: t.settings.navModels,
                icon: <Boxes size={15} />,
                href: "/settings?tab=models",
                active: true,
              },
            ],
          },
        ]
      : [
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
        ],
    resources: [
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
    ],
  };
}

export function AppShell({
  children,
  initialCollapsed = false,
}: {
  children: ReactNode;
  /** SSR 首帧折叠态（服务端读 cookie 传入），避免挂载后宽度跳动 */
  initialCollapsed?: boolean;
}): ReactNode {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const sections = useWorkspaceSections(pathname);

  return (
    <div className="flex min-h-svh flex-col bg-paper">
      <AppTopBar onMenuClick={() => setDrawerOpen(true)} />
      <div className="flex w-full flex-1 pt-16">
        <AppSidebar
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          initialCollapsed={initialCollapsed}
          mainSections={sections.main}
          resourceSections={sections.resources}
        />
        {children}
      </div>
    </div>
  );
}
