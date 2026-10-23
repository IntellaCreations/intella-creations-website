"use client";

import { useEffect, useRef, useState } from "react";
import { STEPS } from "@/lib/data";
import { prefersReducedMotion } from "@/lib/motion";

export function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const [p, setP] = useState(0);

  // the connecting line fills, and each diamond lights up, as the steps scroll through the viewport
  useEffect(() => {
    const el = ref.current!;
    const reduce = prefersReducedMotion();
    const onScroll = () => {
      const r = el.getBoundingClientRect(), vh = innerHeight;
      setP(reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.3))));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="sec" id="process" aria-labelledby="proc-h">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">How we work</span>
          <h2 id="proc-h" className="rv">From first call to growth</h2>
          <p>
            Six steps, the same for a single photo shoot or a full POS system. You always know which step we are on and what
            comes next.
          </p>
        </div>
        <ol className="steps" ref={ref} style={{ listStyle: "none", margin: 0, "--p": p } as React.CSSProperties}>
          {STEPS.map(([title, text], i) => (
            <li key={title} className={`step${p >= i / STEPS.length + 0.02 ? " on" : ""}`}>
              <small>Step {i + 1}</small>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
