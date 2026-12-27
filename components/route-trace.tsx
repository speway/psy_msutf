"use client";
import { useEffect, useRef } from "react";
import { sectorSeal } from "@/lib/sector-lottie";

export function Readiness({ percent }: { percent: number }) {
  const target = useRef<HTMLSpanElement>(null);
  const previous = useRef(percent);
  useEffect(() => {
    const el = target.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let dead = false,
      frame = 0;
    function finish() {
      dead = true;
      cancelAnimationFrame(frame);
      previous.current = percent;
      el.textContent = percent + "%";
    }
    async function start() {
      if (media.matches || previous.current === percent) return finish();
      const { default: Ola } = await import("ola");
      if (dead) return;
      const counter = Ola({ value: previous.current }, 460);
      counter.set({ value: percent });
      const start = performance.now();
      function tick() {
        if (performance.now() - start > 500) return finish();
        previous.current = counter.value;
        el.textContent = Math.round(counter.value) + "%";
        frame = requestAnimationFrame(tick);
      }
      tick();
    }
    media.addEventListener("change", finish);
    void start().catch(finish);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      media.removeEventListener("change", finish);
    };
  }, [percent]);
  return (
    <span
      ref={target}
      aria-hidden="true"
      className="font-bold tabular-nums text-xl text-accent"
    />
  );
}

export function Seal() {
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const el = host.current!;
    let dead = false,
      cleanup = () => {};
    function stop() {
      dead = true;
      cleanup();
    }
    async function run() {
      if (media.matches) return;
      const { default: lottie } = await import("lottie-web");
      if (dead) return;
      const animation = lottie.loadAnimation({
        container: el,
        renderer: "svg",
        loop: false,
        autoplay: true,
        animationData: structuredClone(sectorSeal),
      });
      cleanup = () => animation.destroy();
    }
    media.addEventListener("change", stop);
    void run();
    return () => {
      media.removeEventListener("change", stop);
      stop();
    };
  }, []);
  return <span ref={host} aria-hidden="true" className="sector-seal" />;
}
