"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimateOnScroll } from "@/components/animate-on-scroll";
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
                  <span className="timeline-year">{entry.year}</span>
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
