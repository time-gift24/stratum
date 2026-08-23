"use client";

/**
 * 主对话区：消息区 + 底部停靠 PromptBox（顶栏与侧栏由 (workspace) 组的 AppShell 持有）。
 * Runtime 未接入本站点：落地页 ?task= 预填输入框，提交只在本地追加用户消息，
 * 并以 mono 小字明示预览状态——不伪造 agent 回复（PRODUCT.md 真实状态原则）。
 */
import { PromptBox } from "@/components/ui/prompt-box";
import { useLanguage } from "@/lib/i18n";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";

export function ConversationShell(): ReactNode {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<string[]>([]);
  const searchParams = useSearchParams();
  const taskParam = searchParams.get("task") ?? "";
  const modelParam = searchParams.get("model") ?? undefined;

  return (
    <main
      id="main"
      tabIndex={-1}
      className="flex min-w-0 flex-1 flex-col px-6 sm:px-10"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center">
        {messages.length === 0 ? (
          <div className="pb-16 text-center">
            <h1 className="font-display text-headline font-bold tracking-display text-balance text-ink">
              {t.conversation.emptyTitle}
            </h1>
            <p className="tracking-label mt-4 font-mono text-xs text-ink-soft uppercase">
              {t.conversation.emptyNote}
            </p>
          </div>
        ) : (
          <div
            aria-live="polite"
            className="flex flex-col items-end gap-3 py-8"
          >
            {messages.map((m, i) => (
              <p
                key={i}
                className="rounded-card bg-ink px-5 py-3 text-ui break-words text-paper"
              >
                {m}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="sticky bottom-0 mx-auto flex w-full max-w-3xl justify-center pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <PromptBox
          initialValue={taskParam}
          initialTarget={modelParam}
          onSubmit={(task) => {
            if (task) setMessages((prev) => [...prev, task]);
          }}
        />
      </div>
    </main>
  );
}
