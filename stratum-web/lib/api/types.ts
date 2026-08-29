/**
 * Wire types mirroring crates/stratum-api DTOs. Field names stay snake_case,
 * event seqs stay decimal strings, IDs stay plain strings — exactly as they
 * appear on the wire. Keep in sync with:
 * - crates/stratum-api/src/dto.rs (REST bodies)
 * - crates/stratum-api/src/frames.rs (event unions)
 * - crates/stratum-core/src/lib.rs (ChatMessage)
 */

export interface TokenUsage {
  input_tokens: number
  output_tokens: number
  total_tokens: number
}

export type ChatRole = "system" | "user" | "assistant" | "tool"

export type ChatContent =
  | { type: "text"; data: string }
  | { type: "json"; data: unknown }

export interface ToolCall {
  call_id: string
  name: string
  arguments: Record<string, unknown>
}

export interface ChatMessage {
  role: ChatRole
  content: ChatContent
  tool_calls?: ToolCall[]
  reasoning_content?: string
  tool_call_id?: string
}

export type ToolKind = "read" | "write"
export type DangerLevel = "low" | "medium" | "high"
export type ApprovalDecision = "approve" | "reject"

export interface ApprovalRequest {
  approval_id: string
  call_id: string
  tool_name: string
  arguments: Record<string, unknown>
  tool_kind: ToolKind
  danger_level: DangerLevel
}

export type AgentRuntimeProductEventV1 =
  | { type: "loop_started" }
  | { type: "message_appended"; data: { message: ChatMessage } }
  | { type: "tool_approval_requested"; data: ApprovalRequest }
  | {
      type: "tool_approval_resolved"
      data: { approval_id: string; decision: ApprovalDecision }
    }
  | {
      type: "transcript_compacted"
      data: { summary: ChatMessage; compacted_iteration: number }
    }
  | {
      type: "iteration_completed"
      data: { iteration: number; usage?: TokenUsage }
    }
  | { type: "loop_finished"; data: { finish_reason: string; usage?: TokenUsage } }
  | { type: "loop_failed"; data: { error_text: string; usage?: TokenUsage } }
  | { type: "loop_cancelled"; data: { usage?: TokenUsage } }

export interface HistoryItem {
  event_seq: string
  event_version: 1
  session_id: string
  turn_id: string
  created_at: string
  event: AgentRuntimeProductEventV1
}

export interface HistoryResponse {
  items: HistoryItem[]
  through_event_seq: string
  next_before_event_seq?: string
  has_more: boolean
}

export type AgentRuntimeStatus =
  | "idle"
  | "running"
  | "finished"
  | "failed"
  | "cancelled"

export interface PendingApproval extends ApprovalRequest {
  requested_event_seq: string
}

export interface AgentRuntimeView {
  agent_runtime_id: string
  agent_id: string
  agent_name: string
  agent_version: string
  status: AgentRuntimeStatus
  model_config: { model: string; parameters: Record<string, unknown> }
  session_id: string
  current_turn_id?: string
  snapshot_event_seq: string
  telemetry_floor_event_seq: string
  pending_approvals: PendingApproval[]
  latest_usage?: TokenUsage
  resume_required: boolean
}
