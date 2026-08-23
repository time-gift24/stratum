import { AppShell } from "@/components/app/app-shell";
import { cookies } from "next/headers";
import type { ReactNode } from "react";

export default async function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}): Promise<ReactNode> {
  // 侧栏折叠态首帧即正确（cookie 驱动），避免挂载后宽度跳动
  const cookieStore = await cookies();
  const collapsed =
    cookieStore.get("stratum-site-sidebar-collapsed")?.value === "1";

  return <AppShell initialCollapsed={collapsed}>{children}</AppShell>;
}
