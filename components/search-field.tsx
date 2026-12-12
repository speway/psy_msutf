"use client";

import { Search, X } from "lucide-react";
import { useRef } from "react";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  clearLabel: string;
  id?: string;
}

export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  clearLabel,
  id,
}: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);

  function clear() {
    onChange("");
    input.current?.focus();
  }

  return (
    <div className="search-field relative">
      <Search
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        size={18}
        aria-hidden="true"
      />
      <input
        ref={input}
        id={id}
        type="text"
        inputMode="search"
        value={value}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.nativeEvent.isComposing) clear();
        }}
        placeholder={placeholder}
        className={`w-full min-h-12 pl-11 py-3 border bg-card text-base text-foreground placeholder:text-muted-foreground ${value ? "pr-12" : "pr-3"}`}
      />
      {value && (
        <button
          type="button"
          onClick={clear}
          aria-label={clearLabel}
          className="absolute right-0.5 top-1/2 -translate-y-1/2 grid size-11 place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
