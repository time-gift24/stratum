"use client";

import { SmoothScroll } from "@/components/smooth-scroll";
import { LanguageProvider } from "@/lib/i18n";
import type { Language } from "@/lib/lang";
import { ReducedMotionProvider } from "@/lib/motion";
import type { ReactNode } from "react";

export function Providers({
  initialLang,
  children,
}: {
  initialLang: Language;
  children: ReactNode;
}): ReactNode {
  return (
    <ReducedMotionProvider>
      <LanguageProvider initialLang={initialLang}>
        <SmoothScroll>{children}</SmoothScroll>
      </LanguageProvider>
    </ReducedMotionProvider>
  );
}
