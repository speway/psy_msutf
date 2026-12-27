"use client";
import { useEffect, useRef, useState } from "react";
import { local } from "@/data/schools";

export function PerceptionLab({ lang }: { lang: string }) {
  const t = local.bind(null, lang);
  const modes = [
    t("Группировка", "Grouping", "Guruhlash"),
    t("Ритм Лиссажу", "Lissajous rhythm", "Lissaju ritmi"),
    t("Фигура и фон", "Figure and ground", "Shakl va fon"),
  ];
  const notes = [
    t(
      "Следите за расстояниями между точками. Когда строки начинают казаться столбцами?",
      "Watch the spacing. When do rows begin to look like columns?",
      "Nuqtalar oralig‘iga qarang. Qatorlar qachon ustun bo‘lib ko‘rinadi?"
    ),
    t(
      "Два колебания с разными частотами образуют кривую. Проследите, как меняются её петли.",
      "Two oscillations at different frequencies trace a curve. Watch how its loops change.",
      "Turli chastotali ikki tebranish egri chiziq hosil qiladi. Halqalar qanday o‘zgarishini kuzating."
    ),
    t(
      "Переведите взгляд с вазы в центре на два профиля по краям. Какая область кажется фоном?",
      "Shift your gaze from the central vase to the two profiles. Which area recedes?",
      "Markazdagi vazadan ikki chetdagi yuzlarga qarang. Qaysi qism fon bo‘lib ko‘rinadi?"
    ),
  ];
  const [mode, setMode] = useState(0),
    [playing, play] = useState(false),
    [value, setValue] = useState(60);
  const host = useRef<HTMLDivElement>(null),
    phase = useRef(0);
  const playLabel = playing
    ? t("Пауза", "Pause", "Pauza")
    : t("Запустить", "Play", "Boshlash");
  const label = t("Ритм", "Rhythm", "Ritm");
  const rhythm = useRef(value);
  const refresh = useRef<(() => void) | null>(null);
  useEffect(() => {
    rhythm.current = value;
    refresh.current?.();
  }, [value]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      play(!media.matches);
    }
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const el = host.current!;
    let dead = false,
      cleanup = () => {};
    async function init() {
      const { default: Two } = await import("two.js");
      if (dead) return;
      const two = new Two({ width: 600, height: 320 }).appendTo(el);
      el.querySelector("svg")?.setAttribute("viewBox", "0 0 600 320");
      const dots =
        mode === 2
          ? []
          : Array.from({ length: mode === 0 ? 96 : 240 }, () =>
              two.makeCircle(0, 0, mode === 0 ? 7 : 3).noStroke()
            );
      const side = [
        [96, 0],
        [92, 40],
        [78, 68],
        [80, 86],
        [54, 121],
        [73, 126],
        [66, 142],
        [77, 147],
        [68, 155],
        [77, 164],
        [75, 187],
        [112, 202],
        [119, 225],
        [65, 278],
        [124, 300],
        [124, 320],
      ];
      const vase =
        mode === 2
          ? two
              .makePath(
                ...[
                  ...side.flatMap(([x, y]) => [300 - x, y]),
                  ...side
                    .slice()
                    .reverse()
                    .flatMap(([x, y]) => [300 + x, y]),
                ]
              )
              .noStroke()
          : null;
      function tint() {
        const css = getComputedStyle(el);
        dots.forEach(
          (d, i) =>
            (d.fill = css
              .getPropertyValue(
                i === 0 && mode === 1 ? "--accent" : "--primary"
              )
              .trim())
        );
        if (vase) vase.fill = css.getPropertyValue("--background").trim();
        two.update();
      }
      let frame = 0,
        last = performance.now();
      function draw(now: number) {
        if (playing)
          phase.current +=
            Math.min(50, now - last) * (0.0002 + rhythm.current * 0.00001);
        last = now;
        const p = phase.current + (rhythm.current * Math.PI) / 50;
        dots.forEach((dot, i) => {
          if (mode === 0) {
            const gap = 12 * Math.sin(p);
            dot.position.set(
              300 + ((i % 12) - 5.5) * (36 + gap),
              160 + (Math.floor(i / 12) - 3.5) * (36 - gap / 2)
            );
          } else {
            const a = (i * Math.PI) / 120;
            dot.position.set(
              300 + 245 * Math.sin(3 * a + p),
              160 + 130 * Math.sin(2 * a)
            );
          }
        });
        if (vase) {
          vase.scale = new Two.Vector(1 + 0.22 * Math.sin(p), 1);
        }
        two.update();
        if (playing) frame = requestAnimationFrame(draw);
      }
      const theme = new MutationObserver(tint);
      theme.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
      refresh.current = () => {
        if (!playing) draw(performance.now());
      };
      cleanup = () => {
        refresh.current = null;
        theme.disconnect();
        cancelAnimationFrame(frame);
        two.dispose();
      };
      tint();
      draw(last);
    }
    void init();
    return () => {
      dead = true;
      cleanup();
    };
  }, [mode, playing]);
  return (
    <section className="container study" aria-labelledby="lab-title">
      <p className="editorial-eyebrow">
        {t(
          "Экспериментальная виньетка",
          "Experimental vignette",
          "Tajriba lavhasi"
        )}
      </p>
      <h2 id="lab-title">
        {t(
          "Восприятие и гештальт",
          "Perception and Gestalt",
          "Idrok va geshtalt"
        )}
      </h2>
      <div className="study-tools">
        {modes.map((name, i) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={mode === i}
            onClick={() => setMode(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="study-grid">
        <div
          ref={host}
          aria-hidden="true"
          className={mode === 2 ? "lab-scene inverse" : "lab-scene"}
        />
        <div className="study-note">
          <h3>{modes[mode]}</h3>
          <p aria-live="polite">{notes[mode]}</p>
          <label>
            {label} · {value}
            <input
              aria-label={label}
              type="range"
              value={value}
              onChange={(e) => setValue(+e.target.value)}
            />
          </label>
          <div className="study-tools">
            <button aria-label={playLabel} onClick={() => play(!playing)}>
              {playLabel}
            </button>
            <span className="sr-only" aria-live="polite">
              {playing
                ? t("Схема движется", "Playing", "Harakatda")
                : t("Остановлено", "Paused", "To‘xtatildi")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
