"use client";

import { useEffect, useRef } from "react";
import { WORK } from "@/lib/data";
import { useSite } from "./SiteProvider";

export function Lightbox() {
  const { viewer, openWork, closeViewer } = useSite();
  const dlg = useRef<HTMLDialogElement>(null);
  const swipeX = useRef(0);
  const n = WORK.length;

  useEffect(() => {
    const d = dlg.current!;
    if (viewer && !d.open) d.showModal();
    if (!viewer && d.open) d.close();
  }, [viewer]);

  const isImg = viewer?.mode === "img";
  const cur = isImg ? (viewer.index + n) % n : 0;
  const go = (step: number) => isImg && openWork((cur + step + n) % n);
  const w = WORK[cur];

  return (
    <dialog
      className="lb"
      ref={dlg}
      aria-label="Work viewer"
      onClose={closeViewer}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onClick={(e) => {
        const t = e.target as HTMLElement;
        if (t === dlg.current || t.classList.contains("lb-in") || t.classList.contains("lb-stage")) closeViewer();
      }}
    >
      {viewer && (
        <div className="lb-in">
          <div className="lb-top">
            <div>
              <b>{isImg ? w.title : "Ayu by Tara, after dark"}</b>
              <span>{isImg ? `${w.client} · ${w.services}` : "Ayu by Tara · Videography, Editing"}</span>
            </div>
            <button className="iconbtn" type="button" aria-label="Close" onClick={closeViewer}>
              <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </div>
          <div
            className="lb-stage"
            onTouchStart={(e) => (swipeX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - swipeX.current;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            }}
          >
            {isImg ? (
              <img key={w.file} src={`/assets/work/${w.file}.webp`} alt={`${w.title} for ${w.client}`} />
            ) : (
              <video src="/assets/video/ayu-full.mp4" poster="/assets/video/ayu-poster.jpg" controls playsInline autoPlay />
            )}
          </div>
          <div className="lb-nav" hidden={!isImg}>
            <button className="iconbtn" type="button" aria-label="Previous" onClick={() => go(-1)}>
              <svg viewBox="0 0 24 24" style={{ rotate: "180deg" }}><use href="#arr" /></svg>
            </button>
            <span>{cur + 1} / {n}</span>
            <button className="iconbtn" type="button" aria-label="Next" onClick={() => go(1)}>
              <svg viewBox="0 0 24 24"><use href="#arr" /></svg>
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
