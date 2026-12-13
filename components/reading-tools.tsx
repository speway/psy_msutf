"use client";

import { useEffect, useRef } from "react";
import type { ReactNode, CSSProperties } from "react";
import { usePreference } from "./use-preference";
import { BookOpen, Minus, Plus } from "lucide-react";
import type { Lang } from "@/lib/i18n";

const labels = {
  ru: [
    "Режим чтения",
    "Уменьшить шрифт",
    "Увеличить шрифт",
    "Сбросить масштаб",
  ],
  en: [
    "Reading mode",
    "Decrease font size",
    "Increase font size",
    "Reset zoom",
  ],
  uz: [
    "O‘qish rejimi",
    "Shriftni kichraytirish",
    "Shriftni kattalashtirish",
    "O‘lchamni tiklash",
  ],
};

export function ReadingTools({
  lang,
  children,
}: {
  lang: string;
  children: ReactNode;
}) {
  const [mode, smaller, larger, reset] = labels[lang as Lang] ?? labels.ru;
  const [modeValue, setMode] = usePreference("reading-mode", "false");
  const [zoom, setZoom] = usePreference("font-scale", "1");
  const reading = modeValue === "true";
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = progress.current!;
    const body = bar.closest(".reading-body")!;
    function update() {
      const end =
        body.getBoundingClientRect().bottom +
        window.scrollY -
        window.innerHeight;
      const value = end <= 0 ? 1 : window.scrollY / end;
      bar.style.transform = "scaleX(" + Math.max(0, Math.min(1, value)) + ")";
    }
    const observer = new ResizeObserver(update);
    observer.observe(body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const percent = Math.round(Number(zoom) * 100);
  const scale = percent >= 90 && percent <= 150 ? percent : 100;

  return (
    <div
      className={reading ? "reading-body reading-mode" : "reading-body"}
      style={{ "--font-scale": scale / 100 } as CSSProperties}
    >
      <div className="reading-tools">
        <div ref={progress} aria-hidden="true" className="reading-progress" />
        <button
          aria-pressed={reading}
          onClick={() => setMode(String(!reading))}
        >
          <BookOpen size={18} aria-hidden="true" /> {mode}
        </button>
        <div className="reading-scale">
          <button
            title={smaller}
            aria-label={smaller}
            disabled={scale <= 90}
            onClick={() => setZoom(String(Math.max(90, scale - 10) / 100))}
          >
            <Minus size={16} />
          </button>
          <button
            title={reset}
            aria-label={`${reset} · ${scale}%`}
            onClick={() => setZoom("1")}
          >
            <span aria-live="polite">{scale}%</span>
          </button>
          <button
            title={larger}
            aria-label={larger}
            disabled={scale >= 150}
            onClick={() => setZoom(String(Math.min(150, scale + 10) / 100))}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
