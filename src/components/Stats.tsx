"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const STATS = [
  [75, "Projects delivered"],
  [50, "Clients served"],
  [10, "Services in one studio"],
  [2, "Years weaving brands"],
] as const;

function Count({ to, run }: { to: number; run: boolean }) {
  const [v, setV] = useState(to);
  useEffect(() => {
    if (!run) return;
    const t0 = performance.now();
    let raf = 0;
    const f = (t: number) => {
      const k = Math.min(1, (t - t0) / 1400);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return (
    <b>
      {v}
      <em>+</em>
    </b>
  );
}

export function Stats() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);

  // count up once, and only when the band scrolls in from below the fold
  useEffect(() => {
    const el = ref.current!;
    if (prefersReducedMotion() || el.getBoundingClientRect().top <= innerHeight) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setRun(true);
      io.disconnect();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="sec" aria-label="Intella in numbers" style={{ paddingBottom: 0 }}>
      <div className="wrap">
        <div className="stats rv" ref={ref}>
          {STATS.map(([n, label]) => (
            <div className="stat" key={label}>
              <Count to={n} run={run} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
