"use client"

import { ConversationComposer } from "@/components/stratum-ui/conversation-composer"
import { useI18n } from "@/lib/i18n"

export default function ConversationPage() {
  const t = useI18n()

  return (
    <div className="flex h-full flex-col items-center justify-center">
      <div className="w-full max-w-2xl">
        <h1 className="font-heading text-xl font-medium tracking-tight">
          {t.conversation.title}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t.conversation.subtitle}
        </p>
        <div className="mt-6">
          <ConversationComposer />
        </div>
      </div>
    </div>
  )
}
