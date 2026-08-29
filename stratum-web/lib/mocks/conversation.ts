import type { AgentRuntimeView, HistoryResponse } from "@/lib/api/types"

/**
 * Placeholder conversation data matching the wire contract exactly, used
 * until the frontend wires up /v1/agent-runtimes. Two turns: a completed
 * read task, then a running turn waiting on a write approval.
 */

const RUNTIME_ID = "3f6b2c2e-8f1a-4c3d-9b2a-1e5d7a9c0b11"
const AGENT_ID = "7a1e4d90-2b6c-4e8f-a3d5-9c0b2e4f6a81"
const SESSION_ID = "b2d5f8a1-4c7e-4a9b-8d3f-2e6a1c5b9d04"
const TURN_1 = "c9e2a4f7-1b8d-4f3c-a6e2-5d0b8c4a7f19"
const TURN_2 = "d4f7b1a9-6c3e-4a8d-b2f5-8e1a7d3c6b02"
const APPROVAL_ID = "e8a3c6d2-9b4f-4e1a-c7d3-6f2b9e5a8d14"

/** IDs needed to synthesize new ledger items for the send-flow mock. */
export const mockIds = {
  runtimeId: RUNTIME_ID,
  agentId: AGENT_ID,
  sessionId: SESSION_ID,
  currentTurnId: TURN_2,
} as const

export const mockRuntimeView: AgentRuntimeView = {
  agent_runtime_id: RUNTIME_ID,
  agent_id: AGENT_ID,
  agent_name: "default-agent",
  agent_version: "alpha-1",
  status: "running",
  model_config: { model: "deepseek:deepseek-v4-pro", parameters: {} },
  session_id: SESSION_ID,
  current_turn_id: TURN_2,
  snapshot_event_seq: "9",
  telemetry_floor_event_seq: "9",
  pending_approvals: [
    {
      requested_event_seq: "9",
      approval_id: APPROVAL_ID,
      call_id: "call_2f8a1c",
      tool_name: "filesystem.write_file",
      arguments: {
        path: "docs/api-surface.md",
        content: "# API Surface\n\n| 方法 | 路径 | 说明 |\n| --- | --- | --- |\n…",
      },
      tool_kind: "write",
      danger_level: "medium",
    },
  ],
  latest_usage: { input_tokens: 4210, output_tokens: 813, total_tokens: 5023 },
  resume_required: false,
}

export const mockHistory: HistoryResponse = {
  through_event_seq: "9",
  has_more: false,
  items: [
    {
      event_seq: "1",
      event_version: 1,
      session_id: SESSION_ID,
      turn_id: TURN_1,
      created_at: "2026-08-28T10:12:04Z",
      event: { type: "loop_started" },
    },
    {
      event_seq: "2",
      event_version: 1,
      session_id: SESSION_ID,
      turn_id: TURN_1,
      created_at: "2026-08-28T10:12:04Z",
      event: {
        type: "message_appended",
        data: {
          message: {
            role: "user",
            content: {
              type: "text",
              data: "帮我梳理一下 stratum-api 这个 crate 对外暴露了哪些 HTTP 路由，按资源分组汇总。",
            },
          },
        },
      },
    },
    {
      event_seq: "3",
      event_version: 1,
      session_id: SESSION_ID,
      turn_id: TURN_1,
      created_at: "2026-08-28T10:12:09Z",
      event: {
        type: "message_appended",
        data: {
          message: {
            role: "assistant",
            reasoning_content:
              "用户想要 stratum-api 的对外路由清单。路由集中在 crates/stratum-api/src/http/mod.rs 的 Router 构建处，我先读这个文件拿到全部路径，再对照 dto.rs 确认每个端点的请求响应形状。",
            content: { type: "text", data: "" },
            tool_calls: [
              {
                call_id: "call_9d3e01",
                name: "echo",
                arguments: { text: "crates/stratum-api/src/http/mod.rs" },
              },
            ],
          },
        },
      },
    },
    {
      event_seq: "4",
      event_version: 1,
      session_id: SESSION_ID,
      turn_id: TURN_1,
      created_at: "2026-08-28T10:12:10Z",
      event: {
        type: "message_appended",
        data: {
          message: {
            role: "tool",
            tool_call_id: "call_9d3e01",
            content: {
              type: "text",
              data: "POST /v1/agent-runtimes\nGET /v1/agent-runtimes/{id}\nGET /v1/agent-runtimes/{id}/history\nPOST /v1/agent-runtimes/{id}/messages\nPOST /v1/agent-runtimes/{id}/resume\nPOST /v1/agent-runtimes/{id}/cancel\nPOST /v1/agent-runtimes/{id}/approvals/{approval_id}\nGET /v1/agent-runtimes/{id}/events\nGET /v1/agent-templates\nGET /v1/models",
            },
          },
        },
      },
    },
    {
      event_seq: "5",
      event_version: 1,
      session_id: SESSION_ID,
      turn_id: TURN_1,
      created_at: "2026-08-28T10:12:16Z",
      event: {
        type: "message_appended",
        data: {
          message: {
            role: "assistant",
            content: {
              type: "text",
              data: "stratum-api 的路由可以分成三组：\n\nAgent 运行时\n- POST /v1/agent-runtimes 创建运行时（需 Idempotency-Key）\n- GET /v1/agent-runtimes/{id} 冷视图\n- POST /v1/agent-runtimes/{id}/messages 发起 turn（202 异步受理）\n- POST …/resume、POST …/cancel 控制当前 turn\n- POST …/approvals/{approval_id} 批准或拒绝工具调用\n\n历史与实时\n- GET …/history 账本事件分页（event_seq 游标）\n- GET …/events SSE 流，durable + telemetry 两种帧\n\n元数据\n- GET /v1/agent-templates、GET /v1/models",
            },
          },
        },
      },
    },
    {
      event_seq: "6",
      event_version: 1,
      session_id: SESSION_ID,
      turn_id: TURN_1,
      created_at: "2026-08-28T10:12:16Z",
      event: {
        type: "loop_finished",
        data: {
          finish_reason: "stop",
          usage: { input_tokens: 3120, output_tokens: 540, total_tokens: 3660 },
        },
      },
    },
    {
      event_seq: "7",
      event_version: 1,
      session_id: SESSION_ID,
      turn_id: TURN_2,
      created_at: "2026-08-28T10:15:41Z",
      event: {
        type: "message_appended",
        data: {
          message: {
            role: "user",
            content: {
              type: "text",
              data: "把这张分组表写进 docs/api-surface.md。",
            },
          },
        },
      },
    },
    {
      event_seq: "8",
      event_version: 1,
      session_id: SESSION_ID,
      turn_id: TURN_2,
      created_at: "2026-08-28T10:15:47Z",
      event: {
        type: "message_appended",
        data: {
          message: {
            role: "assistant",
            reasoning_content:
              "用户要把上面的汇总落成文档。docs/ 下还没有 api-surface.md，这是新增文件，属于写操作，需要先取得用户批准再执行。",
            content: { type: "text", data: "" },
            tool_calls: [
              {
                call_id: "call_2f8a1c",
                name: "filesystem.write_file",
                arguments: {
                  path: "docs/api-surface.md",
                  content:
                    "# API Surface\n\n| 方法 | 路径 | 说明 |\n| --- | --- | --- |\n…",
                },
              },
            ],
          },
        },
      },
    },
    {
      event_seq: "9",
      event_version: 1,
      session_id: SESSION_ID,
      turn_id: TURN_2,
      created_at: "2026-08-28T10:15:47Z",
      event: {
        type: "tool_approval_requested",
        data: {
          approval_id: APPROVAL_ID,
          call_id: "call_2f8a1c",
          tool_name: "filesystem.write_file",
          arguments: {
            path: "docs/api-surface.md",
            content:
              "# API Surface\n\n| 方法 | 路径 | 说明 |\n| --- | --- | --- |\n…",
          },
          tool_kind: "write",
          danger_level: "medium",
        },
      },
    },
  ],
}
