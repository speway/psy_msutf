"use client";

import { usePathname } from "next/navigation";
import { useLangFromPath } from "@/lib/i18n";

export function SkipLink() {
  const lang = useLangFromPath(usePathname());
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-background focus:text-foreground focus:border focus:border-ring focus:rounded-sm focus:text-sm focus:font-semibold focus:outline-none"
    >
      {lang === "en"
        ? "Skip to content"
        : lang === "uz"
          ? "Mazmunga o‘tish"
          : "Перейти к содержимому"}
    </a>
  );
}
