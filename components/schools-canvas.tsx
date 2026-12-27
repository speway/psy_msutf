"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import Link from "next/link";
import { local, mapTitle, schools } from "@/data/schools";

const edges = [
  [0, 1],
  [0, 2],
  [2, 3],
  [4, 3],
  [5, 3],
  [5, 7],
  [6, 7],
];
export function SchoolsCanvas({ lang }: { lang: string }) {
  const list = useMemo(() => schools(lang), [lang]);
  const t = local.bind(null, lang);
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{
    paint: (n: number) => void;
    reset: () => void;
    png: () => string;
  } | null>(null);
  const [selected, select] = useState(0);
  const [ready, setReady] = useState(false);
  const [notice, say] = useState("");
  const item = list[selected];
  const resetLabel = t("Сбросить схему", "Reset layout", "Chizmani tiklash");
  const downloadLabel = t(
    "Скачать карту (PNG)",
    "Download map (PNG)",
    "Xaritani yuklash (PNG)"
  );
  useEffect(() => {
    const el = host.current!;
    let disposed = false,
      cleanup = () => {};
    async function init() {
      const { default: K } = await import("konva");
      if (disposed) return;
      const stage = new K.Stage({ container: el, height: 400, width: 1 });
      const layer = new K.Layer();
      stage.add(layer);
      const paper = new K.Rect({ height: 400, listening: false });
      layer.add(paper);
      const lines = edges.map(
        () => new K.Line({ strokeWidth: 2, listening: false })
      );
      lines.forEach((line) => layer.add(line));
      let width = 1,
        w = 1,
        current = 0;
      const positions = list.map((_, i) => ({
        x: i % 2,
        y: Math.floor(i / 2) / 3,
      }));
      function connect() {
        edges.forEach(([a, b], i) =>
          lines[i].points([
            nodes[a].x(),
            nodes[a].y(),
            nodes[b].x(),
            nodes[b].y(),
          ])
        );
      }
      const nodes = list.map(({ name }, i) => {
        const node = new K.Group({
          draggable: true,
          dragBoundFunc: ({ x, y }) => ({
            x: Math.max(w / 2 + 4, Math.min(width - w / 2 - 4, x)),
            y: Math.max(44, Math.min(356, y)),
          }),
        });
        const rect = new K.Rect({
          height: 72,
          y: -36,
          cornerRadius: 10,
          strokeWidth: 1.5,
        });
        const label = new K.Text({
          text: name,
          fontFamily: "Arial",
          fontSize: 15,
          align: "center",
          verticalAlign: "middle",
          height: 72,
          y: -36,
          lineHeight: 1.2,
        });
        node.add(rect, label);
        node.on("click tap", () => {
          select(i);
          say("");
        });
        node.on("dragstart", () => node.moveToTop());
        node.on("dragmove", () => {
          positions[i] = {
            x: (node.x() - w / 2 - 4) / (width - w - 8),
            y: (node.y() - 44) / 312,
          };
          connect();
        });
        layer.add(node);
        return node;
      });
      function paint(n: number) {
        current = n;
        const css = getComputedStyle(el);
        const color = (key: string) => css.getPropertyValue("--" + key).trim();
        paper.fill(color("background"));
        lines.forEach((l, i) =>
          l
            .stroke(color(edges[i].includes(n) ? "primary" : "foreground"))
            .opacity(edges[i].includes(n) ? 1 : 0.45)
        );
        nodes.forEach((node, i) => {
          node.getChildren()[0].setAttrs({
            fill: color(i === n ? "primary" : "card"),
            stroke: color(i === n ? "primary" : "foreground"),
          });
          node.getChildren()[1].setAttrs({
            fill: color(i === n ? "primary-foreground" : "foreground"),
          });
        });
        layer.draw();
      }
      function layout() {
        width = Math.max(100, Math.floor(el.clientWidth));
        stage.width(width);
        paper.width(width);
        w = Math.min(236, Math.floor(width / 2) - 16);
        nodes.forEach((node, i) => {
          const { x, y } = positions[i];
          node.position({
            x: w / 2 + 4 + x * (width - w - 8),
            y: 44 + y * 312,
          });
          const [box, text] = node.getChildren();
          box.setAttrs({ width: w, x: -w / 2 });
          const narrow = w < 183;
          text.setAttrs({
            width: w - 8,
            x: 4 - w / 2,
            fontSize: w < 155 ? 14 : 15,
            text: narrow
              ? list[i].name
                  .replace("Культурно-и", "Культурно-\nи")
                  .replace("Гештальтп", "Гештальт-\nп")
                  .replace("Нейроп", "Нейро-\nп")
              : list[i].name,
          });
        });
        connect();
        paint(current);
      }
      const resize = new ResizeObserver(layout);
      resize.observe(el);
      const theme = new MutationObserver(() => paint(current));
      theme.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
      api.current = {
        paint,
        reset() {
          positions.forEach((p, i) => {
            p.x = i % 2;
            p.y = Math.floor(i / 2) / 3;
          });
          layout();
        },
        png: () => stage.toDataURL({ pixelRatio: 2 }),
      };
      layout();
      setReady(true);
      cleanup = () => {
        resize.disconnect();
        theme.disconnect();
        stage.destroy();
        api.current = null;
      };
    }
    void init().catch(() =>
      say(
        local(lang, "Схема недоступна", "Map unavailable", "Xarita mavjud emas")
      )
    );
    return () => {
      disposed = true;
      cleanup();
    };
  }, [list, lang]);
  useEffect(() => {
    api.current?.paint(selected);
  }, [selected, ready]);
  function download() {
    if (!api.current) return;
    const a = document.createElement("a");
    a.href = api.current.png();
    a.download = "schools-" + lang + ".png";
    a.click();
    say(
      t(
        "Карта подготовлена. Загрузка PNG началась.",
        "PNG download started.",
        "PNG yuklash boshlandi."
      )
    );
  }
  return (
    <section
      className="container study"
      id="schools"
      aria-labelledby="schools-title"
    >
      <h2 id="schools-title">{mapTitle(lang)}</h2>
      <p>
        {t(
          "Линии обозначают влияние и полемику между школами. Перетащите узлы или выберите школу в списке.",
          "Lines mark influence and debate between schools. Drag the nodes or select a school below.",
          "Chiziqlar maktablar o‘rtasidagi ta’sir va bahslarni bildiradi. Tugunlarni suring yoki maktabni tanlang."
        )}
      </p>
      <div className="study-tools">
        {list.map(({ name }, i) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={i === selected}
            onClick={() => {
              select(i);
              say("");
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="study-grid">
        <div ref={host} className="school-map" aria-hidden="true" />
        <div className="study-note" aria-live="polite" aria-atomic="true">
          <span>0{selected + 1} / 08</span>
          <h3>{item.name}</h3>
          <strong>{item.authors}</strong>
          <p>{item.concept}</p>
          <Link
            className="editorial-text-link"
            href={`/${lang}/glossary?term=${encodeURIComponent(item.term)}#terms`}
          >
            {t("Словарь", "Glossary", "Lug‘at")} ·{" "}
            <span lang="ru">{item.term}</span> ↗
          </Link>
        </div>
      </div>
      <div className="study-tools">
        <button
          aria-label={resetLabel}
          disabled={!ready}
          onClick={() => {
            api.current?.reset();
            say(t("Схема сброшена", "Layout reset", "Chizma tiklandi"));
          }}
        >
          {resetLabel}
        </button>
        <button disabled={!ready} aria-label={downloadLabel} onClick={download}>
          {downloadLabel}
        </button>
        <span role="status" aria-live="polite">
          {notice}
        </span>
      </div>
    </section>
  );
}
