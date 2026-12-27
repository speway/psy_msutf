"use client";

import { Readiness, Seal } from "./route-trace";
import { local } from "@/data/schools";
import { DrawMark } from "@/components/draw-mark";
import { SectionIntro } from "./section-intro";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { localizeHref, useLangFromPath } from "@/lib/i18n";
import {
  ArrowRight,
  ChevronDown,
  ListChecks,
  ExternalLink,
  Target,
  Check,
} from "lucide-react";
import { roadmapStepsRu } from "@/data/roadmap";
import type { RoadmapStep } from "@/data/roadmap";
import type { RoadmapUITranslation } from "@/data/i18n";

const STORAGE_KEY = "roadmap-completed";

interface RoadmapProps {
  t: RoadmapUITranslation;
  steps?: RoadmapStep[];
}

export function Roadmap({ t, steps }: RoadmapProps) {
  const lang = useLangFromPath(usePathname());
  const stepList = steps ?? roadmapStepsRu;
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [stamp, setStamp] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved: unknown = JSON.parse(raw);
        if (Array.isArray(saved))
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setCompleted(
            new Set(
              saved.filter(
                (key) => typeof key === "string" && /^0[1-7]$/.test(key)
              )
            )
          );
      }
    } catch {
      /* ignore */
    }
    setMounted(true);
  }, []);

  const toggleStep = (step: string) => {
    setStamp(completed.has(step) ? "" : step);
    const next = new Set(completed);
    if (next.has(step)) {
      next.delete(step);
    } else {
      next.add(step);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      /* ignore */
    }
    setCompleted(next);
  };

  const toggleExpanded = (step: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(step)) {
        next.delete(step);
      } else {
        next.add(step);
      }
      return next;
    });
  };

  const allDone = mounted && completed.size === stepList.length;
  const doneCount = mounted ? completed.size : 0;

  const percent = Math.round((doneCount * 100) / stepList.length);
  const active = stepList.find(
    (s) => !completed.has(String(s.step).padStart(2, "0"))
  );
  const tr = local.bind(null, lang);
  return (
    <div className="roadmap-page relative animate-in fade-in slide-in-from-bottom-4 duration-500">
      <SectionIntro
        lang={lang}
        title={t.heading + " " + t.headingLine2}
        description={t.description}
        number="04"
        eyebrow={t.badge}
      />
      <div className="container py-8">
        <div className="mb-6">
          {mounted && (
            <div className="flex items-center gap-3 mt-4">
              <div
                role="progressbar"
                aria-label={t.badge}
                aria-valuenow={doneCount}
                aria-valuemax={stepList.length}
                className="h-2 flex-1 max-w-xs bg-bauhaus-blue/10 rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-bauhaus-ochre transition-all duration-500"
                  style={{
                    width: `${(doneCount / stepList.length) * 100}%`,
                  }}
                />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {doneCount}/{stepList.length}
              </span>
              <Readiness percent={percent} />
              <span className="sr-only" aria-live="polite">
                {allDone ? t.completed : t.badge} · {percent}%
              </span>
            </div>
          )}
        </div>

        <div className="relative space-y-6">
          {/* Vertical timeline line — desktop only */}
          <div
            className="absolute left-5 top-0 bottom-0 w-0.5 bg-bauhaus-blue/10 -z-10 hidden sm:block"
            aria-hidden="true"
          />

          {stepList.map((item) => {
            const stepKey = String(item.step).padStart(2, "0");
            const isCompleted = mounted && completed.has(stepKey);
            const isExpanded = expanded.has(stepKey);
            return (
              <div
                key={stepKey}
                className={`route-step relative border-2 transition-all duration-300 ${
                  isCompleted
                    ? "border-bauhaus-ochre/20 bg-bauhaus-ochre/[0.02]"
                    : "border-bauhaus-blue/10 bg-transparent"
                }`}
              >
                <div className="flex items-start gap-3 p-4 sm:gap-4 sm:p-6">
                  <button
                    type="button"
                    onClick={() => toggleStep(stepKey)}
                    className={`relative z-10 w-11 h-11 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 transition-all duration-300 ${
                      isCompleted
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-bauhaus-blue/30 bg-background text-bauhaus-blue hover:border-bauhaus-blue/60"
                    }`}
                    aria-pressed={isCompleted}
                    aria-label={`${t.mark} · ${item.title}`}
                  >
                    <DrawMark className="absolute inset-0 size-full opacity-50">
                      <circle cx="22" cy="22" r="19" />
                    </DrawMark>
                    {isCompleted ? <Check className="w-4 h-4" /> : stepKey}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="trace-status">
                          {stamp === stepKey && isCompleted && <Seal />}
                          {isCompleted
                            ? tr("Пройдено", "Completed", "Bajarildi")
                            : active === item
                              ? tr("В работе", "In progress", "Jarayonda")
                              : tr(
                                  "Следующий шаг",
                                  "Next step",
                                  "Keyingi qadam"
                                )}
                        </div>
                        <h2
                          className={`text-base sm:text-lg font-semibold tracking-wide transition-colors duration-300 ${
                            isCompleted
                              ? "text-foreground/85"
                              : "text-foreground"
                          }`}
                        >
                          {item.title}
                        </h2>
                        <p className="text-sm sm:text-[0.95rem] text-muted-foreground mt-1.5 leading-relaxed max-w-[66ch]">
                          {item.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 sm:shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleStep(stepKey)}
                          aria-pressed={isCompleted}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold tracking-wide border transition-colors rounded-sm min-h-[44px] ${
                            isCompleted
                              ? "border-bauhaus-ochre/40 text-bauhaus-ochre bg-bauhaus-ochre/5 hover:bg-bauhaus-ochre/10"
                              : "border-bauhaus-blue/20 text-bauhaus-blue hover:bg-primary hover:text-primary-foreground"
                          }`}
                        >
                          {isCompleted ? t.done : t.mark}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleExpanded(stepKey)}
                          className="sm:hidden inline-flex items-center justify-center w-11 h-11 shrink-0 border border-border/60 rounded text-muted-foreground hover:text-foreground transition-colors"
                          aria-expanded={isExpanded}
                          aria-label={item.title}
                        >
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <div
                      className={`mt-4 pt-4 border-t sm:block ${
                        isExpanded ? "block" : "hidden"
                      } ${
                        isCompleted
                          ? "border-bauhaus-ochre/10"
                          : "border-bauhaus-blue/10"
                      }`}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <div className="flex items-center gap-1.5 mb-2">
                            <ListChecks className="w-3.5 h-3.5 text-bauhaus-blue/60" />
                            <span className="text-xs font-semibold uppercase tracking-wide text-bauhaus-blue/70">
                              {t.actions}
                            </span>
                          </div>
                          <ul className="space-y-1">
                            {item.actions.map((action, ai) => (
                              <li
                                key={ai}
                                className="text-[13px] text-muted-foreground leading-relaxed flex items-start gap-1.5"
                              >
                                <span className="mt-0.5 block w-1 h-1 rounded-full bg-bauhaus-blue/30 shrink-0" />
                                {action}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 mb-2">
                            <ExternalLink className="w-3.5 h-3.5 text-bauhaus-ochre/70" />
                            <span className="text-xs font-semibold uppercase tracking-wide text-bauhaus-ochre">
                              {t.links}
                            </span>
                          </div>
                          <ul className="space-y-1.5">
                            {item.links.map((link, li) => (
                              <li key={li}>
                                <Link
                                  href={
                                    link.url.startsWith("/")
                                      ? localizeHref(link.url, lang)
                                      : link.url
                                  }
                                  className="inline-flex items-center gap-1 text-[13px] font-medium text-bauhaus-blue hover:text-bauhaus-ochre transition-colors no-underline"
                                >
                                  <ArrowRight className="w-2.5 h-2.5" />
                                  {link.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 mb-2">
                            <Target className="w-3.5 h-3.5 text-bauhaus-blue/60" />
                            <span className="text-xs font-semibold uppercase tracking-wide text-bauhaus-blue/70">
                              {t.result}
                            </span>
                          </div>
                          <p className="text-[13px] text-muted-foreground leading-relaxed">
                            {item.result}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {allDone && (
          <div className="mt-8 border-2 border-bauhaus-ochre/30 bg-bauhaus-ochre/[0.03] p-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-12 h-12 rounded-full border-2 border-bauhaus-ochre flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6 text-bauhaus-ochre" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wider text-bauhaus-ochre">
              {t.completed}
            </h2>
            <p className="text-xs text-muted-foreground mt-2 max-w-sm mx-auto leading-relaxed">
              {lang === "en"
                ? "You have completed all seven steps. Keep exploring!"
                : lang === "uz"
                  ? "Siz barcha yetti bosqichni yakunladingiz. Izlanishda davom eting!"
                  : "Вы отметили все семь шагов на пути студента в науку. Продолжайте исследовать и открывать новое!"}
            </p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-border">
          <button
            type="button"
            onClick={() => {
              setStamp("");
              setCompleted(new Set());
              try {
                localStorage.removeItem(STORAGE_KEY);
              } catch {
                /* ignore */
              }
            }}
            className="min-h-11 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
          >
            {t.reset}
          </button>
        </div>
      </div>
    </div>
  );
}
