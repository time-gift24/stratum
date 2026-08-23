import { SettingsShell } from "@/features/settings/settings-shell";
import { content } from "@/lib/content";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: `设置 — ${content.zh.footer.rights}`,
  description: content.zh.settings.modelsHint,
};

export default function SettingsPage(): ReactNode {
  return <SettingsShell />;
}
