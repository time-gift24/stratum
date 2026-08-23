"use client";

/**
 * 对话目标（provider:model）拉取与选择持久化。
 * 数据来自 Studio 管理面（同源代理）：先取 Provider 列表，再并行取各 Provider 的模型；
 * 选择以 `stratum:model-target:v1` 持久化到 localStorage，跨页面/刷新保持。
 */
import { useEffect, useState } from "react";
import {
  createStudioClient,
  type ModelView,
  type ProviderKind,
} from "./client";

/** 一次提交的对话目标：发到哪个 Provider 的哪个模型。 */
export type ModelTarget = {
  provider: ProviderKind;
  model: string;
};

/** 选择器分组：Provider 展示名 + 其下模型。 */
export type ProviderGroup = {
  provider: ProviderKind;
  label: string;
  models: ModelView[];
};

/** Provider 展示名（kind 是机器标识，不直接上屏）。 */
export const PROVIDER_LABELS: Record<ProviderKind, string> = {
  deepseek: "DeepSeek",
  openai: "OpenAI",
};

/** 与设置页 KINDS 一致的稳定排序。 */
const ORDER: ProviderKind[] = ["openai", "deepseek"];

const STORAGE_KEY = "stratum:model-target:v1";

const client = createStudioClient();

/** target 与选项 key 的双向编码：`provider/model`。 */
export function targetKey(target: ModelTarget): string {
  return `${target.provider}/${target.model}`;
}

export function parseTargetKey(key: string): ModelTarget | null {
  const slash = key.indexOf("/");
  if (slash <= 0 || slash === key.length - 1) return null;
  const provider = key.slice(0, slash) as ProviderKind;
  if (!ORDER.includes(provider)) return null;
  return { provider, model: key.slice(slash + 1) };
}

export function readStoredTarget(): ModelTarget | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { provider, model } = parsed as Record<string, unknown>;
    if (typeof provider !== "string" || typeof model !== "string") return null;
    return parseTargetKey(`${provider}/${model}`);
  } catch {
    return null;
  }
}

export function storeTarget(target: ModelTarget) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(target));
  } catch {
    // 隐私模式等写入失败：选择仍然在本次会话内有效
  }
}

export type ModelTargetsState = {
  /** null = 加载中 */
  groups: ProviderGroup[] | null;
  /** 拉取失败（管理面不可达等） */
  error: boolean;
};

/** 拉取全部 Provider 的模型编目，按稳定顺序分组。 */
export function useModelTargets(): ModelTargetsState {
  const [state, setState] = useState<ModelTargetsState>({
    groups: null,
    error: false,
  });

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      void (async () => {
        try {
          const providers = await client.listProviders();
          const groups = await Promise.all(
            providers
              .filter((p) => p.models_count > 0)
              .map(async (p) => ({
                provider: p.provider,
                label: PROVIDER_LABELS[p.provider],
                models: await client.listModels(p.provider),
              })),
          );
          if (cancelled) return;
          groups.sort(
            (a, b) => ORDER.indexOf(a.provider) - ORDER.indexOf(b.provider),
          );
          setState({ groups, error: false });
        } catch {
          if (!cancelled) setState({ groups: [], error: true });
        }
      })();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
