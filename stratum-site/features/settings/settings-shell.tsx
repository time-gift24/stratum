"use client";

/**
 * 设置页模型面板 —— Provider CRUD（双列卡片；顶栏/侧栏由 (workspace) 组的 AppShell 持有）。
 * Runtime 未接入本站点：数据活在本地 state，不伪造持久化（PRODUCT.md 真实状态原则）。
 * 数据模型对齐 Studio 管理 API：ProviderKind = openai | deepseek（每种一条）；凭据只写不读，已存 secret 永不回显。
 */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/lib/i18n";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

type ProviderKind = "openai" | "deepseek";

type ProviderEntry = {
  kind: ProviderKind;
  credentialConfigured: boolean;
  models: string[];
};

const KINDS: ProviderKind[] = ["openai", "deepseek"];

/** 示例初始数据：每种 kind 至多一条（与后端一致），deepseek 留给新建流程演示。 */
const INITIAL_PROVIDERS: ProviderEntry[] = [
  {
    kind: "openai",
    credentialConfigured: true,
    models: ["gpt-5", "gpt-4o-mini"],
  },
];

type Draft = {
  kind: ProviderKind;
  /** 只写：保存后清空，永不回显 */
  apiKey: string;
  models: string[];
  modelInput: string;
};

const inputClass =
  "h-9 w-full rounded-lg border border-ink/15 bg-paper px-3 text-sm text-ink outline-none transition-colors duration-250 placeholder:text-ink-soft/50 focus:border-ink/40";

export function SettingsShell(): ReactNode {
  const { t } = useLanguage();
  const [providers, setProviders] = useState<ProviderEntry[]>(INITIAL_PROVIDERS);
  /** null = 列表态；"new" 或 kind = 编辑态 */
  const [editing, setEditing] = useState<"new" | ProviderKind | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirming, setConfirming] = useState<ProviderKind | null>(null);

  const openEditor = (target: "new" | ProviderKind) => {
    const existing = providers.find((p) => p.kind === target);
    setEditing(target);
    setDraft(
      existing
        ? {
            kind: existing.kind,
            apiKey: "",
            models: existing.models,
            modelInput: "",
          }
        : {
            kind:
              KINDS.find((k) => !providers.some((p) => p.kind === k)) ??
              "openai",
            apiKey: "",
            models: [],
            modelInput: "",
          },
    );
  };

  const closeEditor = () => {
    setEditing(null);
    setDraft(null);
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    setProviders((prev) => {
      const next: ProviderEntry = {
        kind: draft.kind,
        credentialConfigured:
          (prev.find((p) => p.kind === draft.kind)?.credentialConfigured ??
            false) ||
          draft.apiKey.trim() !== "",
        models: draft.models,
      };
      const rest = prev.filter((p) => p.kind !== draft.kind);
      return [...rest, next].sort(
        (a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind),
      );
    });
    closeEditor();
  };

  const remove = (kind: ProviderKind) => {
    setProviders((prev) => prev.filter((p) => p.kind !== kind));
    setConfirming(null);
    if (editing === kind) closeEditor();
  };

  const addModel = () => {
    if (!draft) return;
    const name = draft.modelInput.trim();
    if (!name || draft.models.includes(name)) return;
    setDraft({ ...draft, models: [...draft.models, name], modelInput: "" });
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
            disabled={providers.length >= KINDS.length}
            className="px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:bg-ink disabled:hover:shadow-none"
          >
            <Plus size={14} aria-hidden />
            {t.settings.addProvider}
          </Button>
        </div>

        {/* Provider 双列卡片 */}
        {providers.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {providers.map((p) => (
              <li key={p.kind}>
                <Card className="flex h-full flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">
                        {t.settings.kinds[p.kind]}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-ink-soft">
                        {p.kind} · {p.models.length} {t.settings.modelsUnit}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditor(p.kind)}
                        aria-label={`${t.settings.edit} ${t.settings.kinds[p.kind]}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors duration-250 hover:bg-paper hover:text-ink"
                      >
                        <Pencil size={14} aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          confirming === p.kind
                            ? remove(p.kind)
                            : setConfirming(p.kind)
                        }
                        onBlur={() => setConfirming(null)}
                        className={cn(
                          "flex h-8 cursor-pointer items-center justify-center rounded-lg text-xs transition-colors duration-250",
                          confirming === p.kind
                            ? "bg-seal px-3 font-medium text-paper"
                            : "w-8 text-ink-soft hover:bg-paper hover:text-seal",
                        )}
                      >
                        {confirming === p.kind ? (
                          t.settings.confirmDelete
                        ) : (
                          <Trash2 size={14} aria-hidden />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="mt-auto">
                    <Chip tone="paper">
                      {p.credentialConfigured
                        ? t.settings.credentialOk
                        : t.settings.credentialMissing}
                    </Chip>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-soft">{t.settings.empty}</p>
        )}

        {/* 编辑器：内联面板（不用 modal） */}
        {draft ? (
          <form
            onSubmit={save}
            className="rounded-card shadow-card mt-6 flex flex-col gap-6 bg-paper-dim p-6"
          >
            <div>
              <p className="tracking-label mb-2 font-mono text-xs text-ink-soft uppercase">
                {t.settings.kindLabel}
              </p>
              <div className="flex gap-1.5">
                {KINDS.map((k) => {
                  const taken = providers.some(
                    (p) => p.kind === k && p.kind !== draft.kind,
                  );
                  return (
                    <button
                      key={k}
                      type="button"
                      disabled={editing !== "new" || taken}
                      onClick={() => setDraft({ ...draft, kind: k })}
                      className={cn(
                        "h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-250",
                        draft.kind === k
                          ? "bg-ink text-paper"
                          : "bg-paper text-ink-soft hover:text-ink",
                        (editing !== "new" || taken) &&
                          "cursor-not-allowed opacity-50",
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
                {editing === "new"
                  ? t.settings.apiKeyLabel
                  : t.settings.apiKeyReplace}
              </label>
              <input
                id="provider-api-key"
                type="password"
                autoComplete="new-password"
                value={draft.apiKey}
                onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                placeholder={t.settings.apiKeyHint}
                className={inputClass}
              />
            </div>

            <div>
              <p className="tracking-label mb-2 font-mono text-xs text-ink-soft uppercase">
                {t.settings.modelsLabel}
              </p>
              {draft.models.length > 0 ? (
                <ul className="mb-2 flex flex-wrap gap-1.5">
                  {draft.models.map((m) => (
                    <li
                      key={m}
                      className="flex items-center gap-1.5 rounded-pill bg-paper py-1 pr-1.5 pl-3 font-mono text-xs text-ink"
                    >
                      {m}
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            models: draft.models.filter((x) => x !== m),
                          })
                        }
                        aria-label={`${t.settings.delete} ${m}`}
                        className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors duration-250 hover:text-seal"
                      >
                        <X size={11} aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="flex gap-1.5">
                <input
                  value={draft.modelInput}
                  onChange={(e) =>
                    setDraft({ ...draft, modelInput: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addModel();
                    }
                  }}
                  placeholder={t.settings.modelPlaceholder}
                  aria-label={t.settings.modelsLabel}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={addModel}
                  className="h-9 shrink-0 cursor-pointer rounded-lg bg-paper px-4 text-sm font-medium text-ink-soft transition-colors duration-250 hover:text-ink"
                >
                  {t.settings.addModel}
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closeEditor}
                className="h-9 cursor-pointer rounded-lg px-4 text-sm font-medium text-ink-soft transition-colors duration-250 hover:text-ink"
              >
                {t.settings.cancel}
              </button>
              <button
                type="submit"
                className="h-9 cursor-pointer rounded-lg bg-ink px-4 text-sm font-medium text-paper transition-colors duration-250 hover:bg-seal"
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
