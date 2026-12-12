"use client";

import { useState, useMemo, useCallback } from "react";
import {
  Search,
  RotateCcw,
  GraduationCap,
  BookOpen,
  Languages,
  Check,
} from "lucide-react";
import { SearchField } from "./search-field";
import { disciplinesData } from "@/data/disciplines";
import type { EducationLevel } from "@/data/disciplines";
import type { DisciplinesUITranslation } from "@/data/i18n";

interface DisciplinesExplorerProps {
  t: DisciplinesUITranslation;
  clearLabel: string;
  allCourses: string;
  disciplineNotice?: string;
}

function getCountedForm(count: number, forms: [string, string, string]) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return forms[1];
  }
  return forms[2];
}

export function DisciplinesExplorer({
  t,
  disciplineNotice,
  clearLabel,
  allCourses,
}: DisciplinesExplorerProps) {
  const [level, setLevel] = useState<EducationLevel>("bachelor");
  const [course, setCourse] = useState<number>(1);
  const [query, setQuery] = useState("");
  const [searchAll, setSearchAll] = useState(true);


  const levelOptions: { value: EducationLevel; label: string }[] = [
    { value: "bachelor", label: t.bachelor },
    { value: "master", label: t.master },
  ];

  const currentProgram = useMemo(
    () => disciplinesData.find((p) => p.level === level),
    [level]
  );

  const courseOptions = useMemo(() => {
    if (!currentProgram) return [];
    return currentProgram.courses.map((c) => c.course);
  }, [currentProgram]);

  const displayDisciplines = useMemo(() => {
    if (!currentProgram) return [];
    const q = query.toLowerCase().trim();
    return currentProgram.courses.flatMap((year) => {
      if (year.course !== course && !(q && searchAll)) return [];
      return year.subjects
        .filter((subject) => subject.toLowerCase().includes(q))
        .map((subject) => ({ subject, year: year.course }));
    });
  }, [currentProgram, course, query, searchAll]);

  const handleLevelChange = useCallback((newLevel: EducationLevel) => {
    setLevel(newLevel);
    setCourse(1);
    setSearchAll(true);
  }, []);

  const handleReset = useCallback(() => {
    setSearchAll(true);
    setQuery("");
  }, []);

  const hasActiveFilters = query.trim().length > 0;

  return (
    <div className="disciplines-explorer max-w-[1040px] mx-auto space-y-8">
      {disciplineNotice && (
        <div className="flex items-start gap-2.5 p-4 border-2 border-border/60 bg-muted/30 text-sm text-muted-foreground">
          <Languages className="h-4 w-4 shrink-0 text-bauhaus-ochre mt-0.5" />
          <p>{disciplineNotice}</p>
        </div>
      )}

      <div className="discipline-level-switch grid grid-cols-2 sm:flex sm:justify-center w-full sm:w-fit mx-auto gap-4">
        {levelOptions.map((opt) => {
          const isSelected = level === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => handleLevelChange(opt.value)}
              aria-pressed={isSelected}
              className="discipline-level-button inline-flex min-w-0 items-center justify-center gap-2.5 px-6 py-2 text-sm font-semibold tracking-wide text-center leading-tight border-2 min-h-12 rounded-md transition-colors"
            >
              {isSelected ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              )}
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-3">
        <span className="text-sm font-semibold tracking-wide text-muted-foreground">
          {t.course}:
        </span>
        <div className="discipline-course-switch flex justify-center gap-2">
          {courseOptions.map((c) => {
            const isSelected = course === c && !(hasActiveFilters && searchAll);
            return (
              <button
                key={c}
                aria-label={`${t.course} ${c}`}
                onClick={() => {
                  setCourse(c);
                  setSearchAll(!hasActiveFilters);
                }}
                aria-pressed={isSelected}
                className="min-w-0 px-6 py-2 text-sm font-semibold tracking-wide border-2 min-h-12 rounded-md transition-colors"
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-full mx-auto">
        <SearchField
          value={query}
          onChange={(value) => {
            setQuery(value);
            if (!value.trim()) setSearchAll(true);
          }}
          label={t.searchLabel}
          placeholder={t.searchPlaceholder}
          clearLabel={clearLabel}
        />
        <label className="inline-flex min-h-11 items-center gap-2 cursor-pointer text-sm select-none">
          <span className="relative inline-flex size-11 shrink-0 items-center justify-center -ml-2">
            <input
              type="checkbox"
              className="peer relative z-10 size-11 cursor-pointer opacity-0"
              checked={searchAll}
              onChange={(event) => setSearchAll(event.target.checked)}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none flex size-5 items-center justify-center rounded border-2 border-border bg-card text-primary-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]"
            >
              {searchAll && <Check className="size-3.5 stroke-[3]" />}
            </span>
          </span>
          {allCourses}
        </label>
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 items-center justify-between">
          <p role="status" className="text-sm text-muted-foreground">
            {displayDisciplines.length === 0
              ? t.nothingFound
              : `${t.foundCount}: ${displayDisciplines.length}`}
          </p>
          <button
            onClick={handleReset}
            className="min-h-11 text-xs font-bold uppercase tracking-wider text-bauhaus-ochre hover:text-bauhaus-ochre transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            {t.reset}
          </button>
        </div>
      )}

      {displayDisciplines.length === 0 && hasActiveFilters && (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-14 h-14 border-2 border-muted-foreground/20 mb-4">
            <Search className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-base font-medium text-muted-foreground">
            {t.nothingFound}
          </p>
          <p className="text-sm mt-1.5 text-muted-foreground">
            {t.tryChanging}
          </p>
        </div>
      )}

      {currentProgram && displayDisciplines.length > 0 && (
        <div className="space-y-4">
          <div className="discipline-program-heading flex min-w-0 items-start gap-2.5 pb-3 border-b border-border/40">
            <BookOpen
              className="h-5 w-5 text-bauhaus-ochre shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                {currentProgram.levelTitle}
              </h2>
              <p className="text-sm text-muted-foreground">
                {currentProgram.id} {currentProgram.title} &mdash;{" "}
                {currentProgram.profile}
              </p>
            </div>
          </div>
          {!hasActiveFilters && (
            <p className="text-sm font-medium tracking-wide text-muted-foreground">
              {course} {t.course} &middot; {displayDisciplines.length}{" "}
              {getCountedForm(displayDisciplines.length, t.subjectForms)}
            </p>
          )}
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayDisciplines.map(({ subject, year }, index) => (
              <li
                key={`${year}-${subject}-${index}`}
                className="flex min-w-0 flex-col justify-center gap-1 rounded-lg border border-border bg-card px-4 py-3.5 text-[15px] font-medium text-foreground leading-snug"
              >
                {hasActiveFilters && (
                  <span className="text-xs text-bauhaus-ochre">
                    {t.course} {year}
                  </span>
                )}
                <span className="break-words">{subject}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
