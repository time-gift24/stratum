"use client";

/**
 * 双语（中/英）上下文：首语言由服务端经 cookie/Accept-Language 解析（见 lib/lang.ts），
 * 无 hydration 闪烁；手动切换同时写 localStorage 与 cookie（cookie 供后续 SSR 首帧使用）。
 * 文案字典在 lib/content.ts，类型从字典推导，缺 key 直接编译错误。
 */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { content, type Content } from "@/lib/content";
import { LANG_COOKIE, type Language } from "@/lib/lang";

export type { Language } from "@/lib/lang";

type LanguageContextValue = {
  lang: Language;
  t: Content[Language];
  setLang: (lang: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Language;
  children: ReactNode;
}): ReactNode {
  const [lang, setLangState] = useState<Language>(initialLang);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    window.localStorage.setItem(LANG_COOKIE, next);
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
  }, []);

  const value = useMemo(
    () => ({ lang, t: content[lang], setLang }),
    [lang, setLang],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
