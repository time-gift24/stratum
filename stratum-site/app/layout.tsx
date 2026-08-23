import { Providers } from "@/components/providers";
import { SkipToContent } from "@/components/skip-to-content";
import { content } from "@/lib/content";
import { LANG_COOKIE, resolveLanguage } from "@/lib/lang";
import type { Metadata, Viewport } from "next";
import { Archivo, Chivo_Mono, Noto_Sans_SC, Source_Serif_4 } from "next/font/google";
import { cookies, headers } from "next/headers";
import type { ReactNode } from "react";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  style: ["italic"],
  display: "swap",
});

const chivoMono = Chivo_Mono({
  variable: "--font-chivo-mono",
  subsets: ["latin"],
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sc",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "运筹 Stratum — Rust-first Agent Runtime",
  description: content.zh.hero.sub,
};

export const viewport: Viewport = {
  themeColor: "#edeae4",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>): Promise<ReactNode> {
  // 首语言在服务端解析（cookie 优先，Accept-Language 兜底），避免客户端挂载后整页切换
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  const lang = resolveLanguage(
    cookieStore.get(LANG_COOKIE)?.value,
    headerList.get("accept-language"),
  );

  return (
    <html lang={lang === "zh" ? "zh-CN" : "en"}>
      <body
        className={`${archivo.variable} ${sourceSerif.variable} ${chivoMono.variable} ${notoSansSC.variable} min-h-screen bg-paper font-sans text-ink antialiased`}
      >
        <Providers initialLang={lang}>
          <SkipToContent />
          {children}
        </Providers>
      </body>
    </html>
  );
}
