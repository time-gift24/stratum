/**
 * Studio 管理面 typed client（`/v1/providers*`，浏览器经同源代理 `/api/studio` 转发）。
 *
 * 设计要点：
 * - ETag 是一等公民：单资源读写返回 [`Versioned`]（value + etag），条件写（PUT/DELETE）
 *   必须显式回传 etag——与后端的乐观并发契约（428 缺 If-Match / 412 过期）一一对应；
 * - 错误收敛为 [`StudioError`]：code 原样保留后端稳定 snake_case 判别码，
 *   violations（字段级）与 blockers（删除依赖）保留结构，便捷判定走 `isStale` 等 getter；
 * - 零依赖（裸 fetch），baseUrl 默认同源代理路径，测试时可指向任意实现。
 */

/** 封闭 Provider 种类（与后端 `ProviderKindDto` 对齐）。 */
export type ProviderKind = "openai" | "deepseek";

/** Provider 投影：凭据永不回显，只有配置状态。 */
export type ProviderView = {
  provider: ProviderKind;
  credential_configured: boolean;
  models_count: number;
  updated_at: string;
};

/** Provider 作用域内的模型投影。 */
export type ModelView = {
  model_id: string;
  provider: ProviderKind;
  name: string;
  parameter_schema: unknown;
  updated_at: string;
};

/** 带版本指纹的资源：条件写（If-Match）必须回传 etag。 */
export type Versioned<T> = {
  value: T;
  etag: string;
};

/** 字段级校验细节（后端稳定码 `invalid_field`）。 */
export type FieldViolation = {
  field: string;
  code: string;
  message: string;
};

/** 删除依赖：仍引用目标资源的资源身份。 */
export type ResourceBlocker = {
  resourceType: string;
  name: string;
};

/** Studio 管理面失败：稳定 code + HTTP status + 结构化细节。 */
export class StudioError extends Error {
  readonly status: number;
  readonly code: string;
  readonly violations: FieldViolation[];
  readonly blockers: ResourceBlocker[];

  constructor(
    status: number,
    code: string,
    message: string,
    violations: FieldViolation[] = [],
    blockers: ResourceBlocker[] = [],
  ) {
    super(message);
    this.name = "StudioError";
    this.status = status;
    this.code = code;
    this.violations = violations;
    this.blockers = blockers;
  }

  /** 网络不可达（fetch 自身失败，无 HTTP 响应）。 */
  get isNetwork(): boolean {
    return this.status === 0;
  }

  /** ETag 过期（412）：资源已在别处变更，需要重新加载。 */
  get isStale(): boolean {
    return this.status === 412;
  }

  /** 删除被依赖阻断（409 + blockers）。 */
  get isBlocked(): boolean {
    return this.blockers.length > 0;
  }

  /** 已存在（409 无 blockers）。 */
  get isConflict(): boolean {
    return this.status === 409 && this.blockers.length === 0;
  }
}

type ErrorEnvelope = {
  error?: {
    code?: string;
    message?: string;
    violations?: { field?: string; code?: string; message?: string }[];
    blockers?: { resource_type?: string; name?: string }[];
  };
};

async function parseError(response: Response): Promise<StudioError> {
  let envelope: ErrorEnvelope = {};
  try {
    envelope = (await response.json()) as ErrorEnvelope;
  } catch {
    // 非 JSON 错误体（网关、代理截断等）：落到稳定兜底
  }
  const body = envelope.error;
  return new StudioError(
    response.status,
    body?.code ?? "unknown_error",
    body?.message ?? `request failed with status ${response.status}`,
    (body?.violations ?? [])
      .filter((v): v is { field: string; code: string; message: string } =>
        Boolean(v.field && v.code && v.message),
      )
      .map((v) => ({ field: v.field, code: v.code, message: v.message })),
    (body?.blockers ?? [])
      .filter((b): b is { resource_type: string; name: string } =>
        Boolean(b.resource_type && b.name),
      )
      .map((b) => ({ resourceType: b.resource_type, name: b.name })),
  );
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  /** 条件写：映射为 If-Match 头 */
  etag?: string;
};

async function request<T>(
  baseUrl: string,
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T; etag: string | null }> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? "GET",
      headers: {
        ...(options.body !== undefined
          ? { "content-type": "application/json" }
          : {}),
        ...(options.etag ? { "if-match": options.etag } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });
  } catch (cause) {
    throw new StudioError(
      0,
      "network_error",
      cause instanceof Error ? cause.message : "network request failed",
    );
  }
  if (!response.ok) throw await parseError(response);
  const etag = response.headers.get("etag");
  if (response.status === 204) return { data: undefined as T, etag };
  return { data: (await response.json()) as T, etag };
}

/** 单资源读取：后端契约保证带 ETag，缺失视为协议违约。 */
async function requestVersioned<T>(
  baseUrl: string,
  path: string,
  options: RequestOptions = {},
): Promise<Versioned<T>> {
  const { data, etag } = await request<T>(baseUrl, path, options);
  if (!etag) {
    throw new StudioError(0, "protocol_error", "response is missing the ETag header");
  }
  return { value: data, etag };
}

type ProvidersPage = { data: ProviderView[] };
type ModelsPage = { data: ModelView[] };

const enc = encodeURIComponent;

/** Studio 管理面 client。所有写操作的错误都以 [`StudioError`] 抛出。 */
export function createStudioClient(baseUrl = "/api/studio") {
  return {
    /** Provider 列表（种类封闭，per_page=100 一页取全）。 */
    async listProviders(): Promise<ProviderView[]> {
      const { data } = await request<ProvidersPage>(
        baseUrl,
        "/v1/providers?per_page=100",
      );
      return data.data;
    },

    /** 配置一个 Provider 的凭据（只写不读）。 */
    createProvider(input: {
      provider: ProviderKind;
      apiKey: string;
    }): Promise<Versioned<ProviderView>> {
      return requestVersioned<ProviderView>(baseUrl, "/v1/providers", {
        method: "POST",
        body: { provider: input.provider, api_key: input.apiKey },
      });
    },

    /** 读单个 Provider（取条件写所需的当前 ETag）。 */
    getProvider(kind: ProviderKind): Promise<Versioned<ProviderView>> {
      return requestVersioned<ProviderView>(baseUrl, `/v1/providers/${kind}`);
    },

    /** 替换凭据：必须提供当前 ETag（If-Match），412 表示已在别处变更。 */
    replaceProviderCredential(
      kind: ProviderKind,
      apiKey: string,
      etag: string,
    ): Promise<Versioned<ProviderView>> {
      return requestVersioned<ProviderView>(baseUrl, `/v1/providers/${kind}`, {
        method: "PUT",
        body: { api_key: apiKey },
        etag,
      });
    },

    /** 删除 Provider：409 + blockers 表示仍被 Agent definition 引用。 */
    async deleteProvider(kind: ProviderKind, etag: string): Promise<void> {
      await request<undefined>(baseUrl, `/v1/providers/${kind}`, {
        method: "DELETE",
        etag,
      });
    },

    /** 某 Provider 的模型列表。 */
    async listModels(kind: ProviderKind): Promise<ModelView[]> {
      const { data } = await request<ModelsPage>(
        baseUrl,
        `/v1/providers/${kind}/models?per_page=100`,
      );
      return data.data;
    },

    /** 读单个模型（取条件写所需的当前 ETag）。 */
    getModel(kind: ProviderKind, name: string): Promise<Versioned<ModelView>> {
      return requestVersioned<ModelView>(
        baseUrl,
        `/v1/providers/${kind}/models/${enc(name)}`,
      );
    },

    /** 添加模型：后端经 adapter 校验，不支持的名称 422（violations 带字段细节）。 */
    createModel(kind: ProviderKind, name: string): Promise<Versioned<ModelView>> {
      return requestVersioned<ModelView>(
        baseUrl,
        `/v1/providers/${kind}/models`,
        { method: "POST", body: { name } },
      );
    },

    /** 删除模型：409 + blockers 表示仍被 Agent definition 引用。 */
    async deleteModel(kind: ProviderKind, name: string, etag: string): Promise<void> {
      await request<undefined>(
        baseUrl,
        `/v1/providers/${kind}/models/${enc(name)}`,
        { method: "DELETE", etag },
      );
    },

    /** 真实最小消息测试：返回往返延迟（ms）；502 表示 Provider 拒答。 */
    async testModel(kind: ProviderKind, name: string): Promise<number> {
      const { data } = await request<{ latency_ms: number }>(
        baseUrl,
        `/v1/providers/${kind}/models/${enc(name)}/test`,
        { method: "POST" },
      );
      return data.latency_ms;
    },
  };
}

export type StudioClient = ReturnType<typeof createStudioClient>;
