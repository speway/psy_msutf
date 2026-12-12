"use client";

import { useState, useSyncExternalStore } from "react";

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("preferencechange", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("preferencechange", refresh);
  };
}

export function usePreference(key: string, initial: string) {
  // Keep controls usable even when the browser denies persistent storage.
  const [temporary, setTemporary] = useState<string>();
  const stored = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) ?? initial;
      } catch {
        return initial;
      }
    },
    () => initial
  );

  function save(value: string) {
    try {
      localStorage.setItem(key, value);
      setTemporary(undefined);
      window.dispatchEvent(new Event("preferencechange"));
    } catch {
      setTemporary(value);
    }
  }

  return [temporary ?? stored, save] as const;
}
