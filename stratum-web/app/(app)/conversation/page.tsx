"use client"

import { useState } from "react"

import { ConversationComposer } from "@/components/stratum-ui/conversation-composer"
import { ConversationThread } from "@/components/stratum-ui/conversation-thread"
import { projectThread, resolveApproval } from "@/lib/api/thread"
import { mockHistory } from "@/lib/mocks/conversation"

export default function ConversationPage() {
  const [entries, setEntries] = useState(() => projectThread(mockHistory.items))

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl py-4">
          <ConversationThread
            entries={entries}
            onDecide={(approvalId, approved) =>
              setEntries((prev) =>
                resolveApproval(prev, approvalId, approved ? "approve" : "reject")
              )
            }
          />
        </div>
      </div>
      <div className="mx-auto w-full max-w-2xl shrink-0 pt-3">
        <ConversationComposer />
      </div>
    </div>
  )
}
