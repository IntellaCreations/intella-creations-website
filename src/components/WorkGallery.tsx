"use client";

import { useEffect, useRef, useState } from "react";
import { WORK } from "@/lib/data";
import { prefersReducedMotion } from "@/lib/motion";
import { useSite } from "./SiteProvider";

/* On wide screens the section pins under the header and vertical scroll drives the track sideways.
   At 900px and below the CSS turns the track into a native swipe carousel and this effect stands down. */
export function WorkGallery() {
  const { openWork } = useSite();
  const sec = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const s = sec.current!, pn = pin.current!, tr = track.current!;
    const wide = matchMedia("(min-width: 901px)");
    let dist = 0;

    const measure = () => {
      if (!wide.matches || prefersReducedMotion()) {
        s.style.height = "";
        tr.style.transform = "";
        dist = 0;
        return;
      }
      dist = Math.max(0, tr.scrollWidth - tr.clientWidth);
      s.style.height = pn.offsetHeight + dist + "px";
      onScroll();
    };
    const onScroll = () => {
      if (!dist) {
        // narrow screens: progress follows the native horizontal scroll
        const max = tr.scrollWidth - tr.clientWidth;
        setP(max > 0 ? tr.scrollLeft / max : 0);
        return;
      }
      const top = parseFloat(getComputedStyle(pn).top) || 0;
      const k = Math.min(1, Math.max(0, (top - s.getBoundingClientRect().top) / dist));
      tr.style.transform = `translateX(${-k * dist}px)`;
      setP(k);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    addEventListener("resize", measure);
    addEventListener("scroll", onScroll, { passive: true });
    tr.addEventListener("scroll", onScroll, { passive: true });
    wide.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("scroll", onScroll);
      tr.removeEventListener("scroll", onScroll);
      wide.removeEventListener("change", measure);
    };
  }, []);

  const n = WORK.length;
  const at = Math.min(n, Math.round(p * (n - 1)) + 1);

  return (
    <section className="work" id="gallery" ref={sec} aria-labelledby="work-h">
      <div className="work-pin" ref={pin}>
        <div className="wrap work-head">
          <div className="sec-head" style={{ marginBottom: 0 }}>
            <span className="eyebrow">Selected work</span>
            <h2 id="work-h">Made for real brands</h2>
          </div>
          <div className="work-progress" aria-hidden="true">
            <span>{String(at).padStart(2, "0")}</span>
            <span className="bar"><i style={{ "--p": p } as React.CSSProperties} /></span>
            <span>{String(n).padStart(2, "0")}</span>
          </div>
        </div>
        <div className="track" ref={track}>
          {WORK.map((w, i) => (
            <button
              key={w.file}
              type="button"
              className="card"
              data-cursor="View"
              style={{ "--ar": w.aspect } as React.CSSProperties}
              onClick={() => openWork(i)}
              aria-label={`View ${w.title} for ${w.client}`}
            >
              <img src={`/assets/work/${w.file}-sm.webp`} alt="" loading={i < 4 ? "eager" : "lazy"} decoding="async" />
              <span className="cap">
                <b>{w.title}</b>
                <span>{w.client} · {w.services}</span>
              </span>
            </button>
          ))}
          <a className="card more" href="#contact">
            <b>Your brand next</b>
            <span>Tell us what you are launching and we will plan the shoot.</span>
            <span className="circ">
              <svg viewBox="0 0 24 24"><use href="#arr" /></svg>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
