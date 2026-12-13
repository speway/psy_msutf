"use client";

import { Languages } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { LANGUAGES, localizeHref, useLangFromPath } from "@/lib/i18n";
import { HeaderOptions } from "./header-options";

export function LanguageSwitcher({
  compact,
  onClose,
}: {
  compact?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const current = useLangFromPath(pathname);
  const label = { ru: "Язык", en: "Language", uz: "Til" }[current];
  const names = { ru: "Русский", en: "English", uz: "O‘zbekcha" };

  return (
    <HeaderOptions
      compact={compact}
      label={`${label} · ${current.toUpperCase()} · ${names[current]}`}
      trigger={
        <>
          <Languages size={16} aria-hidden="true" />
          <span className="uppercase">{current}</span>
        </>
      }
    >
      {LANGUAGES.map(({ code, flag }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={current === code}
          className="dropdown-item"
          aria-label={compact ? `${flag} · ${names[code]}` : names[code]}
          onClick={() => {
            onClose?.();
            if (current === code) return;
            try {
              localStorage.setItem("lang", code);
            } catch {}
            const path = pathname.replace(/^\/(ru|en|uz)(?=\/|$)/, "") || "/";
            router.push(
              localizeHref(path, code) + location.search + location.hash
            );
          }}
        >
          {compact ? flag : names[code]}
        </button>
      ))}
    </HeaderOptions>
  );
}
