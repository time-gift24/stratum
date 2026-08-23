"use client";

/**
 * 设置页模型面板 —— 直连 Studio 管理面（浏览器经 /api/studio 同源代理）。
 * 资源边界对齐后端：Provider（凭据，ETag 条件写）与 Model（provider 作用域子资源、各自 ETag）分开操作；
 * 状态自己说话（AGENTS.md「少解释多呈现」）：加载骨架、失败条 + 重试、412 冲突给出「重新加载」、
 * 409 blockers 逐条列出、模型测试把真实延迟就地显示在行内。
 */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/lib/i18n";
import {
  createStudioClient,
  StudioError,
  type ModelView,
  type ProviderKind,
  type ProviderView,
} from "@/lib/studio/client";
import { Pencil, Plus, Trash2, X, Zap } from "lucide-react";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

const KINDS: ProviderKind[] = ["openai", "deepseek"];

const client = createStudioClient();

type ProviderEntry = {
  view: ProviderView;
  models: ModelView[];
};

type Notice = {
  text: string;
  /** true 时附「重新加载」动作（412 冲突场景） */
  reload?: boolean;
};

type EditorState = { mode: "new" } | { mode: "edit"; kind: ProviderKind };

const inputClass =
  "h-9 w-full rounded-lg border border-ink/15 bg-paper px-3 text-sm text-ink outline-none transition-colors duration-250 placeholder:text-ink-soft/50 focus:border-ink/40";

function asStudioError(error: unknown): StudioError {
  return error instanceof StudioError
    ? error
    : new StudioError(0, "unknown_error", String(error));
}

export function SettingsShell(): ReactNode {
  const { t } = useLanguage();
  /** null = 首次加载中 */
  const [entries, setEntries] = useState<ProviderEntry[] | null>(null);
  const [loadError, setLoadError] = useState<StudioError | null>(null);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [kind, setKind] = useState<ProviderKind>("openai");
  const [apiKey, setApiKey] = useState("");
  const [modelInputs, setModelInputs] = useState<Record<string, string>>({});
  const [latencies, setLatencies] = useState<Record<string, number | "error">>(
    {},
  );
  const [notices, setNotices] = useState<Record<string, Notice>>({});
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const [confirming, setConfirming] = useState<string | null>(null);

  const start = (key: string) =>
    setPending((prev) => new Set(prev).add(key));
  const done = (key: string) =>
    setPending((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  const setNotice = (key: string, notice: Notice | null) =>
    setNotices((prev) => {
      const next = { ...prev };
      if (notice) next[key] = notice;
      else delete next[key];
      return next;
    });

  const load = useCallback(async () => {
    // 注意：不要在首行同步 setState（react-hooks/set-state-in-effect）——
    // 重试时由点击处理器先清 loadError，这里首行直接进异步
    try {
      const views = await client.listProviders();
      const loaded = await Promise.all(
        views.map(async (view) => ({
          view,
          models: await client.listModels(view.provider),
        })),
      );
      loaded.sort(
        (a, b) =>
          KINDS.indexOf(a.view.provider) - KINDS.indexOf(b.view.provider),
      );
      setEntries(loaded);
    } catch (error) {
      setLoadError(asStudioError(error));
    }
  }, []);

  useEffect(() => {
    // 挂载时进微任务再拉取：load 体内的 setState 全部发生在 await 之后，
    // 同步段保持干净（react-hooks/set-state-in-effect）
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) void load();
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  /** 单卡刷新（模型增删后 models_count 与列表同步） */
  const refreshEntry = useCallback(async (providerKind: ProviderKind) => {
    const [provider, models] = await Promise.all([
      client.getProvider(providerKind),
      client.listModels(providerKind),
    ]);
    setEntries(
      (prev) =>
        prev?.map((entry) =>
          entry.view.provider === providerKind
            ? { view: provider.value, models }
            : entry,
        ) ?? null,
    );
  }, []);

  /** 写操作失败的统一归置：412 → 重新加载提示；409 blockers → 逐条列出；其余原文 mono 展示 */
  const failWith = useCallback(
    (scope: string, error: unknown) => {
      const err = asStudioError(error);
      if (err.isStale) {
        setNotice(scope, { text: t.settings.stale, reload: true });
      } else if (err.isBlocked) {
        setNotice(scope, {
          text: `${t.settings.blocked}：${err.blockers.map((b) => b.name).join("、")}`,
        });
      } else if (err.violations.length > 0) {
        const v = err.violations[0];
        setNotice(scope, { text: `${v.field}: ${v.message}` });
      } else {
        setNotice(scope, { text: err.message });
      }
    },
    [t],
  );

  const openEditor = (target: "new" | ProviderKind) => {
    setEditor(
      target === "new" ? { mode: "new" } : { mode: "edit", kind: target },
    );
    setKind(
      target === "new"
        ? (KINDS.find(
            (k) => !entries?.some((e) => e.view.provider === k),
          ) ?? "openai")
        : target,
    );
    setApiKey("");
    setNotice("form", null);
  };

  const saveProvider = async (event: FormEvent) => {
    event.preventDefault();
    if (!editor || !apiKey.trim()) return;
    const scope = "form";
    setNotice(scope, null);
    start(scope);
    try {
      if (editor.mode === "new") {
        await client.createProvider({ provider: kind, apiKey: apiKey.trim() });
      } else {
        const current = await client.getProvider(editor.kind);
        await client.replaceProviderCredential(
          editor.kind,
          apiKey.trim(),
          current.etag,
        );
      }
      setEditor(null);
      await load();
    } catch (error) {
      failWith(scope, error);
    } finally {
      done(scope);
    }
  };

  const deleteProvider = async (providerKind: ProviderKind) => {
    const scope = `provider:${providerKind}`;
    if (confirming !== scope) {
      setConfirming(scope);
      return;
    }
    setConfirming(null);
    setNotice(scope, null);
    start(scope);
    try {
      const current = await client.getProvider(providerKind);
      await client.deleteProvider(providerKind, current.etag);
      if (editor?.mode === "edit" && editor.kind === providerKind) {
        setEditor(null);
      }
      await load();
    } catch (error) {
      failWith(scope, error);
    } finally {
      done(scope);
    }
  };

  const addModel = async (providerKind: ProviderKind) => {
    const name = (modelInputs[providerKind] ?? "").trim();
    if (!name) return;
    const scope = `models:${providerKind}`;
    setNotice(scope, null);
    start(scope);
    try {
      await client.createModel(providerKind, name);
      setModelInputs((prev) => ({ ...prev, [providerKind]: "" }));
      await refreshEntry(providerKind);
    } catch (error) {
      failWith(scope, error);
    } finally {
      done(scope);
    }
  };

  const deleteModel = async (providerKind: ProviderKind, name: string) => {
    const scope = `model:${providerKind}/${name}`;
    if (confirming !== scope) {
      setConfirming(scope);
      return;
    }
    setConfirming(null);
    setNotice(`models:${providerKind}`, null);
    start(scope);
    try {
      const current = await client.getModel(providerKind, name);
      await client.deleteModel(providerKind, name, current.etag);
      await refreshEntry(providerKind);
    } catch (error) {
      failWith(`models:${providerKind}`, error);
    } finally {
      done(scope);
    }
  };

  const testModel = async (providerKind: ProviderKind, name: string) => {
    const key = `${providerKind}/${name}`;
    const scope = `test:${key}`;
    start(scope);
    try {
      const latency = await client.testModel(providerKind, name);
      setLatencies((prev) => ({ ...prev, [key]: latency }));
    } catch {
      setLatencies((prev) => ({ ...prev, [key]: "error" }));
    } finally {
      done(scope);
    }
  };

  return (
    <main
      id="main"
      tabIndex={-1}
      className="mx-auto w-full max-w-4xl flex-1 px-6 sm:px-10"
    >
      <div className="py-10">
        {/* 排列上方工具行：新建钮钉右上角（项目级 Button + 图标） */}
        <div className="mb-4 flex justify-end">
          <Button
            onClick={() => openEditor("new")}
            disabled={
              !entries || entries.length >= KINDS.length || editor !== null
            }
            className="px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-ink disabled:hover:shadow-none"
          >
            <Plus size={14} aria-hidden />
            {t.settings.addProvider}
          </Button>
        </div>

        {loadError ? (
          <Card className="flex items-center justify-between gap-4 p-5">
            <p className="text-sm text-ink-soft">
              {t.settings.loadFailed}
              <span className="mt-0.5 block font-mono text-xs text-ink-soft/70">
                {loadError.message}
              </span>
            </p>
            <Button
              variant="ghost"
              onClick={() => {
                setLoadError(null);
                void load();
              }}
              className="px-5 py-2.5 text-sm"
            >
              {t.settings.retry}
            </Button>
          </Card>
        ) : entries === null ? (
          <ul className="grid gap-4 sm:grid-cols-2" aria-busy="true">
            {[0, 1].map((i) => (
              <li
                key={i}
                className="rounded-card h-40 animate-pulse bg-paper-dim"
              />
            ))}
          </ul>
        ) : entries.length === 0 ? (
          <p className="text-sm text-ink-soft">{t.settings.empty}</p>
        ) : (
          <ul className="grid items-start gap-4 sm:grid-cols-2">
            {entries.map((entry) => {
              const providerKind = entry.view.provider;
              const providerScope = `provider:${providerKind}`;
              const modelsScope = `models:${providerKind}`;
              return (
                <li key={providerKind}>
                  <Card className="flex h-full flex-col gap-4 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">
                          {t.settings.kinds[providerKind]}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-ink-soft">
                          {providerKind} · {entry.view.models_count}{" "}
                          {t.settings.modelsUnit}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditor(providerKind)}
                          aria-label={`${t.settings.edit} ${t.settings.kinds[providerKind]}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors duration-250 hover:bg-paper hover:text-ink"
                        >
                          <Pencil size={14} aria-hidden />
                        </button>
                        <button
                          type="button"
                          disabled={pending.has(providerScope)}
                          onClick={() => void deleteProvider(providerKind)}
                          onBlur={() => setConfirming(null)}
                          className={cn(
                            "flex h-8 cursor-pointer items-center justify-center rounded-lg text-xs transition-colors duration-250 disabled:opacity-50",
                            confirming === providerScope
                              ? "bg-seal px-3 font-medium text-paper"
                              : "w-8 text-ink-soft hover:bg-paper hover:text-seal",
                          )}
                        >
                          {confirming === providerScope ? (
                            t.settings.confirmDelete
                          ) : (
                            <Trash2 size={14} aria-hidden />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <Chip tone="paper">
                        {entry.view.credential_configured
                          ? t.settings.credentialOk
                          : t.settings.credentialMissing}
                      </Chip>
                    </div>

                    {/* 模型：独立子资源，行内增删与真实消息测试 */}
                    {entry.models.length > 0 ? (
                      <ul className="flex flex-col gap-1">
                        {entry.models.map((model) => {
                          const key = `${providerKind}/${model.name}`;
                          const modelScope = `model:${key}`;
                          const latency = latencies[key];
                          return (
                            <li
                              key={model.name}
                              className="flex items-center gap-1.5"
                            >
                              <span className="min-w-0 flex-1 truncate rounded-lg bg-paper px-2.5 py-1.5 font-mono text-xs text-ink">
                                {model.name}
                              </span>
                              <span
                                className={cn(
                                  "shrink-0 font-mono text-xs",
                                  latency === "error"
                                    ? "text-seal"
                                    : latency !== undefined
                                      ? "rounded-md bg-jade-wash px-1.5 py-0.5 font-medium text-jade"
                                      : "text-ink-soft",
                                )}
                              >
                                {latency === "error"
                                  ? t.settings.testFailed
                                  : latency !== undefined
                                    ? `${latency} ms`
                                    : null}
                              </span>
                              <button
                                type="button"
                                disabled={pending.has(`test:${key}`)}
                                onClick={() =>
                                  void testModel(providerKind, model.name)
                                }
                                aria-label={`${t.settings.test} ${model.name}`}
                                title={t.settings.test}
                                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors duration-250 hover:bg-paper hover:text-ink disabled:opacity-50"
                              >
                                <Zap size={12} aria-hidden />
                              </button>
                              <button
                                type="button"
                                disabled={pending.has(modelScope)}
                                onClick={() =>
                                  void deleteModel(providerKind, model.name)
                                }
                                onBlur={() => setConfirming(null)}
                                className={cn(
                                  "flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-xs transition-colors duration-250 disabled:opacity-50",
                                  confirming === modelScope
                                    ? "bg-seal px-2 font-medium text-paper"
                                    : "w-7 text-ink-soft hover:bg-paper hover:text-seal",
                                )}
                              >
                                {confirming === modelScope ? (
                                  t.settings.confirmDelete
                                ) : (
                                  <X size={12} aria-hidden />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}

                    <div className="flex gap-1.5">
                      <input
                        value={modelInputs[providerKind] ?? ""}
                        onChange={(e) =>
                          setModelInputs((prev) => ({
                            ...prev,
                            [providerKind]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void addModel(providerKind);
                          }
                        }}
                        placeholder={t.settings.modelPlaceholder}
                        aria-label={t.settings.modelsLabel}
                        className={cn(inputClass, "h-8 font-mono text-xs")}
                      />
                      <button
                        type="button"
                        disabled={pending.has(modelsScope)}
                        onClick={() => void addModel(providerKind)}
                        className="h-8 shrink-0 cursor-pointer rounded-lg bg-paper px-3.5 text-xs font-medium text-ink-soft transition-colors duration-250 hover:text-ink disabled:opacity-50"
                      >
                        {t.settings.addModel}
                      </button>
                    </div>

                    {[providerScope, modelsScope].map((scope) =>
                      notices[scope] ? (
                        <p
                          key={scope}
                          className="flex items-center gap-2 text-xs text-seal"
                        >
                          {notices[scope].text}
                          {notices[scope].reload ? (
                            <button
                              type="button"
                              onClick={() => void load()}
                              className="cursor-pointer font-medium underline underline-offset-2"
                            >
                              {t.settings.reload}
                            </button>
                          ) : null}
                        </p>
                      ) : null,
                    )}
                  </Card>
                </li>
              );
            })}
          </ul>
        )}

        {/* 编辑器：内联面板（不用 modal）。新建 = kind + 凭据；编辑 = 仅替换凭据 */}
        {editor ? (
          <form
            onSubmit={(e) => void saveProvider(e)}
            className="rounded-card shadow-card mt-6 flex flex-col gap-6 bg-paper-dim p-6"
          >
            <div>
              <p className="tracking-label mb-2 font-mono text-xs text-ink-soft uppercase">
                {t.settings.kindLabel}
              </p>
              <div className="flex gap-1.5">
                {KINDS.map((k) => {
                  const taken = entries?.some(
                    (e) => e.view.provider === k,
                  );
                  const disabled =
                    editor.mode === "edit" ? k !== editor.kind : taken;
                  return (
                    <button
                      key={k}
                      type="button"
                      disabled={disabled}
                      onClick={() => setKind(k)}
                      className={cn(
                        "h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-250",
                        kind === k
                          ? "bg-ink text-paper"
                          : "bg-paper text-ink-soft hover:text-ink",
                        disabled && "cursor-not-allowed opacity-50",
                      )}
                    >
                      {t.settings.kinds[k]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="provider-api-key"
                className="tracking-label mb-2 block font-mono text-xs text-ink-soft uppercase"
              >
                {editor.mode === "new"
                  ? t.settings.apiKeyLabel
                  : t.settings.apiKeyReplace}
              </label>
              <input
                id="provider-api-key"
                type="password"
                autoComplete="new-password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={t.settings.apiKeyHint}
                className={inputClass}
              />
            </div>

            {notices.form ? (
              <p className="flex items-center gap-2 text-xs text-seal">
                {notices.form.text}
                {notices.form.reload ? (
                  <button
                    type="button"
                    onClick={() => void load()}
                    className="cursor-pointer font-medium underline underline-offset-2"
                  >
                    {t.settings.reload}
                  </button>
                ) : null}
              </p>
            ) : null}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="h-9 cursor-pointer rounded-lg px-4 text-sm font-medium text-ink-soft transition-colors duration-250 hover:text-ink"
              >
                {t.settings.cancel}
              </button>
              <button
                type="submit"
                disabled={!apiKey.trim() || pending.has("form")}
                className="h-9 cursor-pointer rounded-lg bg-ink px-4 text-sm font-medium text-paper transition-colors duration-250 hover:bg-seal disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t.settings.save}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </main>
  );
}
