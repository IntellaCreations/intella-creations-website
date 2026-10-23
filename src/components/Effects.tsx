"use client";

import { useEffect } from "react";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/** Page-wide motion: scroll reveals (.rv), magnetic buttons (.mag) and the cursor ring. */
export function Effects() {
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const fine = hasFinePointer();
    const off: (() => void)[] = [];

    // reveal: only elements that start below the fold animate in, so nothing above it flickers
    if (!reduce) {
      const io = new IntersectionObserver((es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }),
      );
      document.querySelectorAll<HTMLElement>(".rv").forEach((el) => {
        if (el.getBoundingClientRect().top > innerHeight) io.observe(el);
      });
      off.push(() => io.disconnect());
    }

    if (fine && !reduce) {
      document.querySelectorAll<HTMLElement>(".mag").forEach((b) => {
        const move = (e: PointerEvent) => {
          const r = b.getBoundingClientRect();
          b.style.setProperty("--bx", ((e.clientX - r.left) / r.width - 0.5) * 14 + "px");
          b.style.setProperty("--by", ((e.clientY - r.top) / r.height - 0.5) * 12 + "px");
        };
        const leave = () => {
          b.style.setProperty("--bx", "0px");
          b.style.setProperty("--by", "0px");
        };
        b.addEventListener("pointermove", move);
        b.addEventListener("pointerleave", leave);
        off.push(() => {
          b.removeEventListener("pointermove", move);
          b.removeEventListener("pointerleave", leave);
        });
      });

      const c = document.getElementById("cursor")!;
      const cl = document.getElementById("cursor-l")!;
      let x = -100, y = -100, cx = x, cy = y, raf = 0;
      const move = (e: PointerEvent) => {
        x = e.clientX;
        y = e.clientY;
        c.classList.add("on");
        const t = (e.target as Element).closest<HTMLElement>("[data-cursor]");
        c.classList.toggle("big", !!t);
        if (t) cl.textContent = t.dataset.cursor ?? "";
      };
      const leave = () => c.classList.remove("on");
      const loop = () => {
        cx += (x - cx) * 0.2;
        cy += (y - cy) * 0.2;
        c.style.transform = `translate(${cx}px,${cy}px)`;
        raf = requestAnimationFrame(loop);
      };
      addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerleave", leave);
      loop();
      off.push(() => {
        removeEventListener("pointermove", move);
        document.removeEventListener("pointerleave", leave);
        cancelAnimationFrame(raf);
      });
    }

    return () => off.forEach((f) => f());
  }, []);

  return (
    <div className="cursor" id="cursor" aria-hidden="true">
      <span id="cursor-l">View</span>
    </div>
  );
}
