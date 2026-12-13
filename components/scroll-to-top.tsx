"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLangFromPath } from "@/lib/i18n";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const lang = useLangFromPath(usePathname());
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;
  return (
    <button
      onClick={() => {
        document.getElementById("main-content")?.focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
      }}
      className="back-top xl:fixed z-30 flex size-12 shrink-0 items-center justify-center border-2 border-primary bg-background text-primary hover:bg-primary hover:text-primary-foreground"
      aria-label={
        lang === "en" ? "Back to top" : lang === "uz" ? "Yuqoriga" : "Наверх"
      }
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
