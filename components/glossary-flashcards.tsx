"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Layers, RotateCcw, Shuffle } from "lucide-react";
import { glossaryCollections, glossaryTerms } from "@/data/glossary";

export function GlossaryFlashcards() {
  const [open, setOpen] = useState(false);
  const [collectionId, setCollectionId] = useState("all");
  const [flipped, setFlipped] = useState(false);
  const [index, setIndex] = useState(0);
  const [knownIds, setKnownIds] = useState<string[]>([]);
  const [seed, setSeed] = useState(0);

  const deck = useMemo(() => {
    const base =
      collectionId === "all"
        ? glossaryTerms
        : glossaryTerms.filter((term) => {
            const col = glossaryCollections.find((c) => c.id === collectionId);
            return col ? col.terms.includes(term.title) : true;
          });
    if (seed === 0) return base;
    const copy = [...base];
    let s = seed * 9301 + 49297;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 16807) % 2147483647;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [collectionId, seed]);

  const safeIndex = deck.length ? index % deck.length : 0;
  const card = deck[safeIndex];

  const nextCard = useCallback(() => {
    setFlipped(false);
    setIndex((i) => (deck.length ? (i + 1) % deck.length : 0));
  }, [deck.length]);

  const prevCard = useCallback(() => {
    setFlipped(false);
    setIndex((i) => (deck.length ? (i - 1 + deck.length) % deck.length : 0));
  }, [deck.length]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (e.key === "ArrowRight") {
        nextCard();
      } else if (e.key === "ArrowLeft") {
        prevCard();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, nextCard, prevCard]);

  if (!open) {
    return (
      <div className="glossary-fc-banner">
        <div>
          <span className="editorial-eyebrow">Самопроверка · {glossaryTerms.length} терминов</span>
          <h3>Режим флеш-карточек перед зачётом</h3>
          <p>
            Проверьте знание понятий по подборкам («Первокурсникам», «Психодиагностика», «Нейропсихология» и др.)
            с клавиатурными шорткатами.
          </p>
        </div>
        <button type="button" className="editorial-button" onClick={() => setOpen(true)}>
          <Layers size={18} aria-hidden="true" />
          Открыть флеш-карточки
        </button>
      </div>
    );
  }

  return (
    <section className="glossary-fc-panel" aria-labelledby="fc-heading">
      <div className="glossary-fc-head">
        <div>
          <span className="editorial-eyebrow">Флеш-карточки · самопроверка</span>
          <h3 id="fc-heading">
            Карточка {safeIndex + 1} из {deck.length} · Знаю: {knownIds.length}
          </h3>
        </div>
        <div className="citation-actions">
          <select
            aria-label="Выбор подборки для флеш-карточек"
            className="glossary-fc-select"
            value={collectionId}
            onChange={(e) => {
              setCollectionId(e.target.value);
              setIndex(0);
              setFlipped(false);
            }}
          >
            <option value="all">Все термины ({glossaryTerms.length})</option>
            {glossaryCollections.map((col) => (
              <option key={col.id} value={col.id}>
                {col.title ?? col.id} ({col.terms.length})
              </option>
            ))}
          </select>
          <button
            type="button"
            className="citation-chip"
            onClick={() => {
              setSeed((s) => s + 1);
              setIndex(0);
              setFlipped(false);
            }}
          >
            <Shuffle size={15} aria-hidden="true" />
            Перемешать
          </button>
          <button type="button" className="citation-chip" onClick={() => setOpen(false)}>
            Свернуть
          </button>
        </div>
      </div>

      {card && (
        <div className="glossary-fc-stage">
          <button
            type="button"
            className={`glossary-fc-card ${flipped ? "is-flipped" : ""}`}
            aria-pressed={flipped}
            onClick={() => setFlipped((v) => !v)}
          >
            <span className="glossary-fc-tag">
              {flipped
                ? "Определение"
                : `${card.categories[0] ?? "Термин"} · нажмите или Пробел, чтобы перевернуть`}
            </span>
            <strong>{card.title}</strong>
            {flipped && (
              <>
                <p>{card.definition}</p>
                {card.usefulFor.length > 0 && (
                  <small>Зачем знать: {card.usefulFor.join(" · ")}</small>
                )}
              </>
            )}
          </button>

          <div className="citation-actions">
            <button type="button" className="citation-chip" onClick={prevCard}>
              ← Назад
            </button>
            <button
              type="button"
              className="citation-chip"
              onClick={() => {
                setKnownIds((prev) => (prev.includes(card.title) ? prev : [...prev, card.title]));
                nextCard();
              }}
            >
              <Check size={15} aria-hidden="true" />
              Знаю · дальше
            </button>
            <button type="button" className="citation-chip" onClick={nextCard}>
              Повторить позже →
            </button>
            {knownIds.length > 0 && (
              <button
                type="button"
                className="citation-chip"
                onClick={() => {
                  setKnownIds([]);
                  setIndex(0);
                  setFlipped(false);
                }}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Сбросить счёт
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
