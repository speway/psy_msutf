"use client";

import { Sun, Moon, Contrast, Check } from "lucide-react";
import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useLangFromPath } from "@/lib/i18n";
import { HeaderOptions } from "./header-options";

const themes = [
  { id: "academic", ru: "Светлая", en: "Light", uz: "Yorug‘", icon: Sun },
  { id: "bauhaus", ru: "Ночная", en: "Dark", uz: "Tungi", icon: Moon },
  {
    id: "high-contrast",
    ru: "Высокий контраст",
    en: "High contrast",
    uz: "Yuqori kontrast",
    icon: Contrast,
  },
];

function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  function sync(event: StorageEvent) {
    if (event.key === "theme") {
      document.documentElement.dataset.theme =
        themes.find((t) => t.id === event.newValue)?.id ?? "academic";
    }
  }
  window.addEventListener("storage", sync);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", sync);
  };
}

export function ThemeSwitcher({ compact }: { compact?: boolean }) {
  const lang = useLangFromPath(usePathname());
  const label = { ru: "Тема", en: "Theme", uz: "Mavzu" }[lang];
  const current = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme,
    () => "academic"
  );
  const selected = themes.find((t) => t.id === current) ?? themes[0];
  return (
    <HeaderOptions
      compact={compact}
      label={`${label} · ${selected[lang]}`}
      trigger={
        <>
          <selected.icon size={16} aria-hidden="true" />
          <span>{label}</span>
        </>
      }
    >
      {themes.map(({ icon: Icon, ...theme }) => (
        <button
          key={theme.id}
          type="button"
          aria-pressed={theme.id === current}
          className="dropdown-item"
          onClick={() => {
            document.documentElement.dataset.theme = theme.id;
            try {
              localStorage.setItem("theme", theme.id);
            } catch {}
          }}
        >
          <Icon size={16} aria-hidden="true" />
          <span className="flex-1">{theme[lang]}</span>
          {theme.id === current && <Check size={16} aria-hidden="true" />}
        </button>
      ))}
    </HeaderOptions>
  );
}
