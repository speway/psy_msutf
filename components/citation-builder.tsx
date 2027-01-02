"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { BookMarked, Check, Copy, Plus, Trash2 } from "lucide-react";
import { useCurrentYear, useTodayDateRu } from "@/components/current-year";

type SourceKind = "book" | "article" | "web" | "thesis";

interface CitationDraft {
  kind: SourceKind;
  author: string;
  initials: string;
  year: string;
  title: string;
  city: string;
  publisher: string;
  journal: string;
  volume: string;
  pages: string;
  url: string;
}

interface SavedItem {
  id: string;
  gost: string;
  apa: string;
}

const STORAGE_KEY = "psy-msutf-bibliography-v1";

const PRESETS: { label: string; data: CitationDraft }[] = [
  {
    label: "Выготский (1934)",
    data: {
      kind: "book",
      author: "Выготский",
      initials: "Л. С.",
      year: "1999",
      title: "Мышление и речь",
      city: "Москва",
      publisher: "Лабиринт",
      journal: "",
      volume: "",
      pages: "352",
      url: "",
    },
  },
  {
    label: "Леонтьев (1975)",
    data: {
      kind: "book",
      author: "Леонтьев",
      initials: "А. Н.",
      year: "2005",
      title: "Деятельность. Сознание. Личность",
      city: "Москва",
      publisher: "Смысл",
      journal: "",
      volume: "",
      pages: "352",
      url: "",
    },
  },
  {
    label: "Лурия (нейропсихология)",
    data: {
      kind: "book",
      author: "Лурия",
      initials: "А. Р.",
      year: "2002",
      title: "Основы нейропсихологии",
      city: "Москва",
      publisher: "Академия",
      journal: "",
      volume: "",
      pages: "384",
      url: "",
    },
  },
  {
    label: "Cohen (Power Analysis)",
    data: {
      kind: "article",
      author: "Cohen",
      initials: "J.",
      year: "1992",
      title: "A power primer",
      city: "",
      publisher: "",
      journal: "Psychological Bulletin",
      volume: "112(1)",
      pages: "155–159",
      url: "https://doi.org/10.1037/0033-2909.112.1.155",
    },
  },
];

function formatCitations(
  d: CitationDraft,
  fallbackYear: string,
  accessDate: string
) {
  const author = d.author.trim() || "Автор";
  const initials = d.initials.trim() || "И. О.";
  const year = d.year.trim() || fallbackYear;
  const title = d.title.trim() || "Название работы";
  const city = d.city.trim() || "Москва";
  const publisher = d.publisher.trim() || "Издательство";
  const journal = d.journal.trim() || "Психологический журнал";
  const volume = d.volume.trim() || "45(2)";
  const pages = d.pages.trim() || "12–24";
  const url = d.url.trim();

  let gost = "";
  let apa = "";

  if (d.kind === "book") {
    gost = `${author}, ${initials} ${title} / ${initials} ${author}. — ${city} : ${publisher}, ${year}. — ${pages} с.`;
    apa = `${author}, ${initials} (${year}). ${title}. ${publisher}.${url ? " " + url : ""}`;
  } else if (d.kind === "article") {
    gost = `${author}, ${initials} ${title} / ${initials} ${author} // ${journal}. — ${year}. — Т. ${volume}. — С. ${pages}.${url ? " — URL: " + url : ""}`;
    apa = `${author}, ${initials} (${year}). ${title}. ${journal}, ${volume}, ${pages}.${url ? " " + url : ""}`;
  } else if (d.kind === "web") {
    gost = `${author}, ${initials} ${title} : электронный ресурс / ${initials} ${author}. — ${year}. — URL: ${url || "https://example.org"} (дата обращения: ${accessDate}).`;
    apa = `${author}, ${initials} (${year}). ${title}. ${url || "https://example.org"}`;
  } else {
    gost = `${author}, ${initials} ${title} : дис. ... канд. психол. наук / ${initials} ${author}. — ${city}, ${year}. — ${pages} с.`;
    apa = `${author}, ${initials} (${year}). ${title} [Диссертация кандидата психологических наук]. ${publisher}.`;
  }

  const inTextApa = `(${author}, ${year})`;
  const inTextGost = `[${author}, ${year}]`;
  return { gost, apa, inTextApa, inTextGost };
}

const EMPTY_LIST: SavedItem[] = [];
let cachedRaw: string | null = null;
let cachedParsed: SavedItem[] = EMPTY_LIST;
const listeners = new Set<() => void>();

function subscribeBibliography(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  const onSync = () => cb();
  window.addEventListener("storage", onStorage);
  window.addEventListener("psy-msutf-bib-sync", onSync);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("psy-msutf-bib-sync", onSync);
  };
}

function getBibliographySnapshot(): SavedItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_LIST;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed.slice(0, 40) : EMPTY_LIST;
    return cachedParsed;
  } catch {
    return EMPTY_LIST;
  }
}

export function CitationBuilder({ lang = "ru" }: { lang?: string }) {
  const [draft, setDraft] = useState<CitationDraft>(PRESETS[0].data);
  const saved = useSyncExternalStore(
    subscribeBibliography,
    getBibliographySnapshot,
    () => EMPTY_LIST
  );
  const [copied, setCopied] = useState("");
  const [status, setStatus] = useState("");

  function persist(next: SavedItem[]) {
    try {
      const raw = JSON.stringify(next);
      localStorage.setItem(STORAGE_KEY, raw);
      cachedRaw = raw;
      cachedParsed = next;
    } catch {
      /* ignore restricted storage */
    }
    listeners.forEach((fn) => fn());
  }

  const currentYear = useCurrentYear();
  const todayRu = useTodayDateRu();

  const formatted = useMemo(
    () => formatCitations(draft, String(currentYear), todayRu),
    [draft, currentYear, todayRu]
  );

  async function copyText(key: string, value: string, message: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setStatus(message);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setStatus(
        lang === "en"
          ? "Copy manually from the preview box."
          : "Скопируйте текст вручную из блока ниже."
      );
    }
  }

  function addToList() {
    const next: SavedItem[] = [
      ...saved,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        gost: formatted.gost,
        apa: formatted.apa,
      },
    ].sort((a, b) => a.gost.localeCompare(b.gost, "ru"));
    persist(next);
    setStatus(
      lang === "en"
        ? "Added to your bibliography list (alphabetized)."
        : "Источник добавлен в ваш список по алфавиту."
    );
  }

  const titleText =
    lang === "en"
      ? "GOST & APA 7 Citation Builder"
      : lang === "uz"
        ? "GOST va APA 7 adabiyotlar konstruktori"
        : "Конструктор библиографии ГОСТ Р 7.0.100 и APA 7";

  const leadText =
    lang === "en"
      ? "Build clean references for coursework and theses in both GOST and APA 7 formats, and collect an alphabetized reading list right in your browser."
      : lang === "uz"
        ? "Kurs ishi va diplom uchun manbalarni GOST va APA 7 standartlarida shakllantiring hamda brauzerda shaxsiy ro‘yxat yig‘ing."
        : "Соберите аккуратную ссылку для курсовой или диплома сразу в двух стандартах — ГОСТ и APA 7 — и накопите личный список литературы по алфавиту.";

  return (
    <section
      id="citations"
      className="container citation-section"
      aria-labelledby="citation-builder-title"
    >
      <div className="citation-card">
        <p className="editorial-eyebrow">
          <span className="editorial-rule" />
          {lang === "en"
            ? "Student thesis toolkit"
            : lang === "uz"
              ? "Diplomchi vositasi"
              : "Инструмент дипломника · ГОСТ / APA 7"}
        </p>
        <h2 id="citation-builder-title">{titleText}</h2>
        <p className="citation-lead">{leadText}</p>

        <div className="citation-presets" role="group" aria-label="Классические примеры">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="citation-chip"
              onClick={() => {
                setDraft(preset.data);
                setStatus(`Загружен пример: ${preset.label}`);
              }}
            >
              <BookMarked size={15} aria-hidden="true" />
              {preset.label}
            </button>
          ))}
        </div>

        <div className="citation-kinds" role="group" aria-label="Тип источника">
          {(
            [
              ["book", lang === "en" ? "Book" : "Книга / учебник"],
              ["article", lang === "en" ? "Journal article" : "Статья в журнале"],
              ["web", lang === "en" ? "Web / DOI" : "Электронный ресурс"],
              ["thesis", lang === "en" ? "Dissertation" : "Диссертация"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={draft.kind === id}
              onClick={() => setDraft((prev) => ({ ...prev, kind: id }))}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="citation-form-grid">
          <label>
            <span>Фамилия автора</span>
            <input
              value={draft.author}
              onChange={(e) => setDraft({ ...draft, author: e.target.value })}
            />
          </label>
          <label>
            <span>Инициалы</span>
            <input
              value={draft.initials}
              onChange={(e) => setDraft({ ...draft, initials: e.target.value })}
            />
          </label>
          <label>
            <span>Год издания</span>
            <input
              value={draft.year}
              onChange={(e) => setDraft({ ...draft, year: e.target.value })}
            />
          </label>
          <label className="citation-wide">
            <span>Название книги или статьи</span>
            <input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </label>
          {draft.kind === "article" ? (
            <>
              <label>
                <span>Журнал</span>
                <input
                  value={draft.journal}
                  onChange={(e) =>
                    setDraft({ ...draft, journal: e.target.value })
                  }
                />
              </label>
              <label>
                <span>Том / номер</span>
                <input
                  value={draft.volume}
                  onChange={(e) =>
                    setDraft({ ...draft, volume: e.target.value })
                  }
                />
              </label>
              <label>
                <span>Страницы</span>
                <input
                  value={draft.pages}
                  onChange={(e) =>
                    setDraft({ ...draft, pages: e.target.value })
                  }
                />
              </label>
            </>
          ) : draft.kind !== "web" ? (
            <>
              <label>
                <span>Город</span>
                <input
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                />
              </label>
              <label>
                <span>Издательство / ВУЗ</span>
                <input
                  value={draft.publisher}
                  onChange={(e) =>
                    setDraft({ ...draft, publisher: e.target.value })
                  }
                />
              </label>
              <label>
                <span>Объём (стр.)</span>
                <input
                  value={draft.pages}
                  onChange={(e) =>
                    setDraft({ ...draft, pages: e.target.value })
                  }
                />
              </label>
            </>
          ) : null}
          <label className="citation-wide">
            <span>DOI или URL (необязательно)</span>
            <input
              value={draft.url}
              placeholder="https://doi.org/..."
              onChange={(e) => setDraft({ ...draft, url: e.target.value })}
            />
          </label>
        </div>

        <div className="citation-outputs">
          <div className="citation-box">
            <div className="citation-box-head">
              <strong>ГОСТ Р 7.0.100-2018</strong>
              <button
                type="button"
                onClick={() =>
                  copyText("gost", formatted.gost, "Ссылка ГОСТ скопирована.")
                }
              >
                {copied === "gost" ? <Check size={16} /> : <Copy size={16} />}
                {copied === "gost" ? "Скопировано" : "Копировать"}
              </button>
            </div>
            <p suppressHydrationWarning>{formatted.gost}</p>
            <small suppressHydrationWarning>В тексте: {formatted.inTextGost}</small>
          </div>

          <div className="citation-box">
            <div className="citation-box-head">
              <strong>APA 7th Edition</strong>
              <button
                type="button"
                onClick={() =>
                  copyText("apa", formatted.apa, "Ссылка APA 7 скопирована.")
                }
              >
                {copied === "apa" ? <Check size={16} /> : <Copy size={16} />}
                {copied === "apa" ? "Скопировано" : "Копировать"}
              </button>
            </div>
            <p suppressHydrationWarning>{formatted.apa}</p>
            <small suppressHydrationWarning>In-text: {formatted.inTextApa}</small>
          </div>
        </div>

        <div className="citation-actions">
          <button
            type="button"
            className="editorial-button"
            onClick={addToList}
          >
            <Plus size={18} aria-hidden="true" />
            Добавить в мой список ({saved.length})
          </button>
          {saved.length > 0 && (
            <>
              <button
                type="button"
                className="citation-chip"
                onClick={() =>
                  copyText(
                    "all-gost",
                    saved.map((item, i) => `${i + 1}. ${item.gost}`).join("\n"),
                    "Весь список (ГОСТ) скопирован."
                  )
                }
              >
                Скопировать весь список (ГОСТ)
              </button>
              <button
                type="button"
                className="citation-chip"
                onClick={() =>
                  copyText(
                    "all-apa",
                    saved.map((item) => item.apa).join("\n\n"),
                    "Весь список (APA 7) скопирован."
                  )
                }
              >
                Скопировать весь список (APA 7)
              </button>
            </>
          )}
        </div>

        {saved.length > 0 && (
          <ol className="citation-saved-list" aria-label="Сохранённый список литературы">
            {saved.map((item) => (
              <li key={item.id}>
                <span>{item.gost}</span>
                <button
                  type="button"
                  aria-label="Удалить источник из списка"
                  onClick={() => persist(saved.filter((x) => x.id !== item.id))}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        )}

        <p role="status" aria-live="polite" className="citation-status">
          {status}
        </p>
      </div>
    </section>
  );
}
