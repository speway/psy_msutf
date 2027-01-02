"use client";

import { DrawMark } from "@/components/draw-mark";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimateOnScroll } from "@/components/animate-on-scroll";
import { CurrentYear } from "@/components/current-year";
import type { AcademicTimelineEntry } from "@/data";

interface InteractiveTimelineProps {
  entries: AcademicTimelineEntry[];
}

export function InteractiveTimeline({ entries }: InteractiveTimelineProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <AnimateOnScroll
      as="section"
      className="container mx-auto px-4 py-6 md:py-12"
    >
      <ol className="timeline-list" lang="ru">
        {entries.map((entry, index) => {
          const open = openIndex === index;
          const panel = `timeline-entry-${index}`;
          return (
            <li key={panel}>
              <h2>
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : index)}
                  aria-expanded={open}
                  aria-controls={panel}
                >
                  <span className="timeline-year relative">
                    <DrawMark
                      className="absolute top-full left-0 w-9 h-2"
                      viewBox="0 0 36 8"
                    >
                      <path d="M0 4H35" />
                    </DrawMark>
                    {entry.isCurrent ? <CurrentYear /> : entry.year}
                  </span>
                  <span>{entry.title}</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
              </h2>
              <p id={panel} hidden={!open}>
                {entry.description}
              </p>
            </li>
          );
        })}
      </ol>
    </AnimateOnScroll>
  );
}
