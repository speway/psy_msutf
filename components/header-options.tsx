"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function HeaderOptions({
  label,
  trigger,
  compact,
  children,
}: {
  label: string;
  trigger: ReactNode;
  compact?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen(false);
    button.current?.focus();
  }

  if (compact) {
    return (
      <div role="group" aria-label={label} className="mobile-options">
        {children}
      </div>
    );
  }

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) close();
      }}
    >
      <button
        type="button"
        ref={button}
        className="dropdown-trigger"
        onClick={() => setOpen(!open)}
        aria-label={label}
        aria-expanded={open}
      >
        {trigger}
        <ChevronDown
          size={16}
          className={open ? "rotate-180" : ""}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          role="group"
          aria-label={label}
          onClick={close}
          className="dropdown-panel absolute right-0 top-full mt-1 z-50 w-52"
        >
          {children}
        </div>
      )}
    </div>
  );
}
