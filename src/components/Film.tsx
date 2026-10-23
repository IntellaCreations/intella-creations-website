"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { Arrow } from "./Icons";
import { useSite } from "./SiteProvider";

export function Film() {
  const { openFilm, openWork } = useSite();
  const loop = useRef<HTMLVideoElement>(null);

  // the muted loop only plays while it is on screen
  useEffect(() => {
    const v = loop.current!;
    if (prefersReducedMotion()) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <section className="sec film" id="work" aria-labelledby="film-h">
      <div className="wrap film-grid">
        <div
          className="phone rv"
          data-cursor="Play"
          role="button"
          tabIndex={0}
          aria-label="Play the Ayu by Tara film with sound"
          onClick={openFilm}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openFilm();
            }
          }}
        >
          <video ref={loop} src="/assets/video/ayu-loop.mp4" poster="/assets/video/ayu-poster.jpg" muted loop playsInline preload="metadata" />
          <span className="chip">Reel · 0:50</span>
          <span className="play">
            <svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z" /></svg>
          </span>
        </div>
        <div className="film-copy">
          <span className="eyebrow">Featured film</span>
          <h2 id="film-h" className="rv">
            Ayu by Tara, <span>after dark.</span>
          </h2>
          <p>
            A night walk through a boutique stay in Mirissa: lantern-lit gardens, the pool after sunset and the villa at its
            calmest. We shot, graded and edited it as a vertical reel for Instagram and Facebook.
          </p>
          <dl className="meta">
            <div><dt>Client</dt><dd>Ayu by Tara, Mirissa</dd></div>
            <div><dt>Services</dt><dd>Videography, Editing</dd></div>
            <div><dt>Format</dt><dd>9:16 Reel</dd></div>
          </dl>
          <div className="film-stills">
            <button type="button" onClick={() => openWork(1)} aria-label="View Ayu by Tara social post">
              <img src="/assets/work/ayu-unhurried-mornings-sm.webp" alt="" loading="lazy" />
            </button>
            <button type="button" onClick={() => openWork(12)} aria-label="View Ayu by Tara guest review post">
              <img src="/assets/work/ayu-guest-review-sm.webp" alt="" loading="lazy" />
            </button>
          </div>
          <div>
            <button className="btn btn-ghost mag" type="button" onClick={openFilm}>
              Watch with sound <Arrow />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
