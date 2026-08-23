"use client";

/**
 * 签名对话盒：多行自动长高输入 + 真实模型选择（Studio 编目 provider:model）+ 实时字数 + 发送/停止。
 * 材质语言与设置页卡片同源：纸凹（paper-dim）凹陷盒地 + 纸（paper）浮起控件——
 * 不再用白盒白 chip 的冷配色；少边框纪律，聚焦只加深阴影。
 * 选择是真实状态：持久化 localStorage，随提交传递（?model=provider/model）。
 * 默认提交跳对话页；宿主可用 onSubmit 接管（对话页本地追加）。
 */
import { Dropdown, type DropdownOption } from "@/components/ui/dropdown";
import { siteConfig } from "@/lib/config";
import { useLanguage } from "@/lib/i18n";
import {
  parseTargetKey,
  readStoredTarget,
  storeTarget,
  targetKey,
  useModelTargets,
  type ModelTarget,
} from "@/lib/studio/use-model-targets";
import { ArrowUp, ArrowUpRight, Square } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

const MAX_COMPOSER_HEIGHT = 200;

function resizeTextarea(el: HTMLTextAreaElement) {
  el.style.height = "auto";
  if (el.scrollHeight === 0) return;
  el.style.height = `${Math.min(el.scrollHeight, MAX_COMPOSER_HEIGHT)}px`;
}

type PromptBoxProps = {
  /** 初始内容（如落地页带过来的 ?task=） */
  initialValue?: string;
  /** 初始模型目标（?model=provider/model），优先级高于 localStorage */
  initialTarget?: string;
  /** 覆盖默认提交行为（默认跳转对话页）；对话页内提交走本地回调 */
  onSubmit?: (task: string, target: ModelTarget | null) => void;
  /** 宿主驱动的执行态：true 时发送钮变停止钮 */
  busy?: boolean;
  onCancel?: () => void;
};

export function PromptBox({
  initialValue = "",
  initialTarget,
  onSubmit,
  busy = false,
  onCancel,
}: PromptBoxProps = {}): ReactNode {
  const { t } = useLanguage();
  const router = useRouter();
  const [value, setValue] = useState(initialValue);
  const [target, setTarget] = useState<ModelTarget | null>(null);
  const { groups, error } = useModelTargets();
  const didInitTarget = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const options: DropdownOption[] = (groups ?? []).flatMap((group) =>
    group.models.map((model) => ({
      key: targetKey({ provider: group.provider, model: model.name }),
      name: model.name,
      hint: group.label,
    })),
  );

  // 编目到达后解析初始选择：URL 参数 > localStorage > 第一项；失效条目静默落到第一项
  useEffect(() => {
    if (groups === null || didInitTarget.current) return;
    didInitTarget.current = true;
    const keys = new Set(options.map((o) => o.key));
    const fromUrl = initialTarget ? parseTargetKey(initialTarget) : null;
    const stored = readStoredTarget();
    const next =
      (fromUrl && keys.has(targetKey(fromUrl)) ? fromUrl : null) ??
      (stored && keys.has(targetKey(stored)) ? stored : null) ??
      (options[0]?.key ? parseTargetKey(options[0].key) : null);
    queueMicrotask(() => setTarget(next));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 只在编目首次到达时解析一次
  }, [groups]);

  // 自动长高：宽度/字体变化监听只挂一次，封顶 MAX_COMPOSER_HEIGHT
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    el.ownerDocument.fonts?.ready
      .then(() => resizeTextarea(el))
      .catch(() => {});

    let lastWidth = el.clientWidth;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth === lastWidth) return;
      lastWidth = el.clientWidth;
      resizeTextarea(el);
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  // 内容变化时重算高度
  useEffect(() => {
    const el = textareaRef.current;
    if (el) resizeTextarea(el);
  }, [value]);

  const canSend = value.trim().length > 0 && !busy;

  function selectTarget(key: string) {
    const next = parseTargetKey(key);
    setTarget(next);
    if (next) storeTarget(next);
  }

  function submit(task: string) {
    if (!task) return;
    if (onSubmit) {
      onSubmit(task, target);
      return;
    }
    const query = target ? `&model=${encodeURIComponent(targetKey(target))}` : "";
    router.push(
      `${siteConfig.conversationPath}?task=${encodeURIComponent(task)}${query}`,
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSend) return;
    submit(value.trim());
    setValue("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (canSend) {
        submit(value.trim());
        setValue("");
      }
    }
  }

  const charCount = value.trim().length;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-card shadow-pill focus-within:shadow-pill-focus w-full max-w-2xl bg-paper-dim/90 p-3 backdrop-blur-md transition-shadow duration-250"
    >
      <label htmlFor="task-input" className="sr-only">
        {t.hero.pillPlaceholder}
      </label>
      <textarea
        ref={textareaRef}
        id="task-input"
        name="task"
        autoComplete="off"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={t.hero.pillPlaceholder}
        rows={1}
        className="text-input text-ink placeholder:text-ink-soft/60 block max-h-50 min-h-13 w-full resize-none bg-transparent px-3 py-2.5 leading-relaxed outline-none"
      />

      <div className="flex items-center gap-2 px-1.5 pt-1 pb-1.5">
        {groups === null ? (
          <span className="rounded-pill shadow-chip inline-flex h-9 shrink-0 items-center bg-paper px-3.5 font-mono text-xs text-ink-soft">
            {t.conversation.modelLoading}
          </span>
        ) : error || options.length === 0 ? (
          <Link
            href="/settings"
            className="rounded-pill shadow-chip hover:shadow-chip-hover inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 bg-paper px-3.5 text-sm font-medium whitespace-nowrap text-ink-soft transition-[background-color,color,transform] duration-250 ease-fluid hover:text-ink active:scale-97"
          >
            {t.conversation.modelSetup}
            <ArrowUpRight size={14} aria-hidden />
          </Link>
        ) : (
          <Dropdown
            label={t.conversation.modelLabel}
            options={options}
            value={target ? targetKey(target) : ""}
            display={target?.model}
            onChange={selectTarget}
            triggerMaxWidth="max-w-44"
          />
        )}

        <div className="ml-auto flex items-center gap-2.5">
          <span className="min-w-14 text-right font-mono text-xs text-ink-soft tabular-nums">
            {charCount > 0 ? `${charCount} ${t.conversation.charsUnit}` : ""}
          </span>
          {busy ? (
            <button
              type="button"
              onClick={onCancel}
              aria-label={t.conversation.stop}
              className="rounded-pill flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center bg-seal text-paper transition-[background-color,transform] duration-250 ease-fluid hover:bg-seal-deep active:scale-95"
            >
              <Square size={15} aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              aria-label={t.conversation.send}
              disabled={!canSend}
              className="rounded-pill bg-seal text-paper duration-250 ease-fluid hover:bg-seal-deep flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center transition-[background-color,transform] hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:bg-paper disabled:text-ink-soft/40"
            >
              <ArrowUp size={18} strokeWidth={2.2} aria-hidden />
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
