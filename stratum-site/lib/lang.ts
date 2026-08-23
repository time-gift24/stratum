/**
 * 语言解析：cookie 优先（用户手动切换过），否则取 Accept-Language 首个条目。
 * 服务端（layout）与客户端（provider）共用的纯函数，不得引入 client-only 依赖。
 */
import type { Content } from "@/lib/content";

export type Language = keyof Content;

export const LANG_COOKIE = "stratum-site-lang";

export function resolveLanguage(
  cookieValue: string | undefined,
  acceptLanguage: string | null,
): Language {
  if (cookieValue === "zh" || cookieValue === "en") return cookieValue;
  const first = acceptLanguage?.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("zh") ? "zh" : "en";
}
