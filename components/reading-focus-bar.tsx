"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";

export function ReadingFocusBar() {
  const [progress, setProgress] = useState(0);
  const [preset, setPreset] = useState(15 * 60);
  const [left, setLeft] = useState(15 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement;
      const total = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(left / 60)).padStart(2, "0");
  const secs = String(left % 60).padStart(2, "0");

  return (
    <>
      <div
        className="reading-progress-rail"
        role="progressbar"
        aria-label="Прогресс чтения статьи"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="focus-timer-bar" aria-label="Таймер спокойного чтения">
        <span className="focus-timer-label">
          <Timer size={16} aria-hidden="true" />
          Фокус-чтение · <strong>{mins}:{secs}</strong>
        </span>
        <div className="focus-timer-controls">
          {[15, 25].map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={preset === m * 60}
              onClick={() => {
                setRunning(false);
                setPreset(m * 60);
                setLeft(m * 60);
              }}
            >
              {m} мин
            </button>
          ))}
          <button
            type="button"
            className="focus-timer-primary"
            onClick={() => setRunning((v) => !v)}
          >
            {running ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            {running ? "Пауза" : "Старт"}
          </button>
          <button
            type="button"
            aria-label="Сбросить таймер чтения"
            onClick={() => {
              setRunning(false);
              setLeft(preset);
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
