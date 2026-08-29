import type {
  ApprovalDecision,
  ApprovalRequest,
  ChatMessage,
  HistoryItem,
  ToolCall,
} from "./types"

/**
 * Projection of the durable event ledger into renderable thread entries.
 * Tool results and approval events are folded into the tool call they
 * reference (by call_id / approval_id), so each tool invocation renders as
 * exactly one row. The same fold applies whether items come from GET
 * history (cold start) or SSE durable frames (live).
 */
export interface ToolCallState {
  call: ToolCall
  result?: string
  approval?: ApprovalRequest
  decision?: ApprovalDecision
}

export type ThreadEntry =
  | {
      kind: "message"
      eventSeq: string
      turnId: string
      message: ChatMessage
      toolCalls: ToolCallState[]
    }
  | { kind: "toolCall"; eventSeq: string; turnId: string; state: ToolCallState }

export function projectThread(items: HistoryItem[]): ThreadEntry[] {
  const entries: ThreadEntry[] = []
  const callIndex = new Map<string, ToolCallState>()
  const approvalIndex = new Map<string, ToolCallState>()

  const adoptOrphan = (eventSeq: string, turnId: string, state: ToolCallState) => {
    entries.push({ kind: "toolCall", eventSeq, turnId, state })
    callIndex.set(state.call.call_id, state)
  }

  for (const item of items) {
    const event = item.event

    if (event.type === "message_appended") {
      const message = event.data.message
      if (message.role === "tool") {
        // Fold the result into its originating call.
        const state = message.tool_call_id
          ? callIndex.get(message.tool_call_id)
          : undefined
        const text =
          message.content.type === "text"
            ? message.content.data
            : JSON.stringify(message.content.data, null, 2)
        if (state) {
          state.result = text
        } else {
          adoptOrphan(item.event_seq, item.turn_id, {
            call: {
              call_id: message.tool_call_id ?? "unknown",
              name: "unknown",
              arguments: {},
            },
            result: text,
          })
        }
        continue
      }
      const entry: Extract<ThreadEntry, { kind: "message" }> = {
        kind: "message",
        eventSeq: item.event_seq,
        turnId: item.turn_id,
        message,
        toolCalls: (message.tool_calls ?? []).map((call) => ({ call })),
      }
      for (const state of entry.toolCalls) {
        callIndex.set(state.call.call_id, state)
      }
      entries.push(entry)
    } else if (event.type === "tool_approval_requested") {
      const approval = event.data
      const state = callIndex.get(approval.call_id)
      if (state) {
        state.approval = approval
        approvalIndex.set(approval.approval_id, state)
      } else {
        adoptOrphan(item.event_seq, item.turn_id, {
          call: {
            call_id: approval.call_id,
            name: approval.tool_name,
            arguments: approval.arguments,
          },
          approval,
        })
        approvalIndex.set(approval.approval_id, callIndex.get(approval.call_id)!)
      }
    } else if (event.type === "tool_approval_resolved") {
      const state = approvalIndex.get(event.data.approval_id)
      if (state) state.decision = event.data.decision
    }
    // loop_started / iteration_completed / loop_* are runtime lifecycle;
    // they don't surface as thread content.
  }

  return entries
}

/** Apply an approval decision, returning a new entries array. */
export function resolveApproval(
  entries: ThreadEntry[],
  approvalId: string,
  decision: ApprovalDecision
): ThreadEntry[] {
  const mapState = (state: ToolCallState): ToolCallState =>
    state.approval?.approval_id === approvalId
      ? { ...state, decision }
      : state
  return entries.map((entry) =>
    entry.kind === "message"
      ? { ...entry, toolCalls: entry.toolCalls.map(mapState) }
      : { ...entry, state: mapState(entry.state) }
  )
}

/** Extract display text from a chat message content union. */
export function messageText(message: ChatMessage): string {
  return message.content.type === "text"
    ? message.content.data
    : JSON.stringify(message.content.data, null, 2)
}
