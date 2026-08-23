import { ConversationShell } from "@/features/conversation/conversation-shell";
import { content } from "@/lib/content";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: `对话 — ${content.zh.footer.rights}`,
  description: content.zh.hero.sub,
};

export default async function ConversationPage(): Promise<ReactNode> {
  // 侧栏折叠态首帧即正确（cookie 驱动），避免挂载后宽度跳动
  const cookieStore = await cookies();
  const collapsed =
    cookieStore.get("stratum-site-sidebar-collapsed")?.value === "1";

  return (
    <Suspense>
      <ConversationShell initialCollapsed={collapsed} />
    </Suspense>
  );
}
