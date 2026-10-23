"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/* The logo's 16 facets, drawn on canvas. They assemble on load, lean toward the cursor
   and drift apart into separate shards as you scroll. Threads of light join neighbouring facets,
   with small sparks travelling along them: the "weaving". */

type Pt = [number, number];

const P: Record<string, Pt> = {
  A: [90, 3], B: [155, 13], C: [208, 45], D: [60, 57], E: [5, 57], F: [5, 115], G: [120, 117], T: [125, 60],
  S: [170, 132], J: [208, 140], O: [150, 170], K: [180, 213], L: [95, 225], M: [40, 195], N: [42, 135],
};
const FACETS: [string, string][] = [
  ["ADT", "#1C4E9C"], ["ABT", "#A8BBD1"], ["TBC", "#1DA9EB"], ["TCS", "#45B8EF"], ["DTG", "#0B1F5C"], ["TSG", "#1A3F8A"],
  ["EDG", "#1DA9EB"], ["EGF", "#3DB4EE"], ["FGN", "#2BA3E3"], ["NGL", "#0A1A52"], ["MNL", "#A8BBD1"], ["GSO", "#0D2466"],
  ["SJO", "#1C4E9C"], ["GOL", "#081848"], ["OKL", "#0B1F5C"], ["OJK", "#071440"],
];
const CX = 107, CY = 114;

function build() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tris = FACETS.map(([k, col]) => {
    const pts = [...k].map((c): Pt => [P[c][0] - CX, P[c][1] - CY]);
    const c: Pt = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
    const len = Math.hypot(c[0], c[1]) || 1;
    return {
      pts, c, col,
      z: rnd() * 2 - 1,
      dir: [c[0] / len + (rnd() - 0.5) * 0.8, c[1] / len + (rnd() - 0.5) * 0.8] as Pt,
      spin: (rnd() - 0.5) * 2.4,
      ph: rnd() * 6.28,
      light: rnd(),
    };
  });
  // threads: each facet linked to its 2 nearest neighbours
  const links: [number, number, number][] = [];
  tris.forEach((a, i) => {
    tris
      .map((b, j) => [j, Math.hypot(a.c[0] - b.c[0], a.c[1] - b.c[1])] as const)
      .filter(([j]) => j !== i)
      .sort((x, y) => x[1] - y[1])
      .slice(0, 2)
      .forEach(([j]) => {
        if (!links.some((l) => l[0] === j && l[1] === i)) links.push([i, j, rnd()]);
      });
  });
  // distant floating shards
  const cols = ["#1DA9EB", "#1C4E9C", "#A8BBD1", "#6FCBF5"];
  const dust = Array.from({ length: 26 }, () => ({
    x: rnd() * 2 - 1, y: rnd() * 2 - 1, s: 3 + rnd() * 9, r: rnd() * 6.28, v: (rnd() - 0.5) * 0.4, z: rnd(),
    col: cols[Math.floor(rnd() * 4)],
  }));
  return { tris, links, dust };
}

export function Crystal() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const hero = cv.closest<HTMLElement>(".hero")!;
    const reduce = prefersReducedMotion();
    const { tris, links, dust } = build();

    let W = 0, H = 0, dpr = 1, mx = 0, my = 0, tmx = 0, tmy = 0, visible = true, raf = 0;
    const t0 = performance.now();
    const ease = (k: number) => 1 - Math.pow(1 - k, 3);

    function place(t: (typeof tris)[number], s: number, time: number) {
      const intro = reduce ? 0 : 1 - ease(Math.min(1, (time - t0 - 150) / 1500));
      const shatter = Math.max(intro, s);
      const breath = reduce ? 0 : Math.sin(time / 1400 + t.ph) * 1.6;
      const off = shatter * 150 + breath;
      const par = 16 * t.z;
      const dx = t.dir[0] * off + mx * par, dy = t.dir[1] * off + my * par;
      const a = t.spin * shatter + (reduce ? 0 : Math.sin(time / 2600 + t.ph) * 0.02);
      const ca = Math.cos(a), sa = Math.sin(a);
      const pts = t.pts.map(([x, y]): Pt => {
        const lx = x - t.c[0], ly = y - t.c[1];
        return [t.c[0] + lx * ca - ly * sa + dx, t.c[1] + lx * sa + ly * ca + dy];
      });
      return { pts, c: [t.c[0] + dx, t.c[1] + dy] as Pt, alpha: 1 - shatter * 0.55 };
    }

    function draw(time: number) {
      const sc = Math.min(W, H) / 330;
      const s = reduce ? 0 : Math.min(1, Math.max(0, scrollY / Math.max(1, hero.offsetHeight * 0.9)));
      mx += (tmx - mx) * 0.06;
      my += (tmy - my) * 0.06;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // glow behind
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.5);
      g.addColorStop(0, "rgba(29,169,235,.22)");
      g.addColorStop(0.5, "rgba(28,78,156,.10)");
      g.addColorStop(1, "rgba(4,10,31,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // dust
      dust.forEach((d) => {
        const x = W / 2 + d.x * W * 0.48 + mx * 30 * d.z;
        const y = H / 2 + d.y * H * 0.48 + my * 30 * d.z + Math.sin(time / 3000 + d.r) * 6;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(d.r + (time / 9000) * d.v * 10);
        ctx.globalAlpha = 0.18 + d.z * 0.3;
        ctx.fillStyle = d.col;
        ctx.beginPath();
        ctx.moveTo(0, -d.s);
        ctx.lineTo(d.s * 0.9, d.s * 0.7);
        ctx.lineTo(-d.s * 0.9, d.s * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
      ctx.save();
      ctx.translate(W / 2 + mx * 10, H / 2 + my * 10);
      ctx.scale(sc, sc);
      ctx.rotate(mx * 0.08 * (1 - s));
      const placed = tris.map((t) => place(t, s, time));
      // facets
      placed.forEach((p, i) => {
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = tris[i].col;
        ctx.beginPath();
        ctx.moveTo(...p.pts[0]);
        ctx.lineTo(...p.pts[1]);
        ctx.lineTo(...p.pts[2]);
        ctx.closePath();
        ctx.fill();
        // light sweep on edges
        const sh = 0.5 + 0.5 * Math.sin(time / 900 + tris[i].light * 6.28 + mx * 2);
        ctx.globalAlpha = p.alpha * (0.1 + sh * 0.22);
        ctx.strokeStyle = "#CDEFFF";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      });
      // threads (woven links): stronger when the crystal is apart
      ctx.globalAlpha = 1;
      links.forEach(([i, j, ph]) => {
        const a = placed[i].c, b = placed[j].c;
        const mxp = (a[0] + b[0]) / 2 + (a[1] - b[1]) * 0.18, myp = (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.18;
        ctx.strokeStyle = `rgba(111,203,245,${0.16 + s * 0.45})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.quadraticCurveTo(mxp, myp, ...b);
        ctx.stroke();
        if (!reduce) {
          const k = (time / 2600 + ph) % 1, u = 1 - k;
          const x = u * u * a[0] + 2 * u * k * mxp + k * k * b[0], y = u * u * a[1] + 2 * u * k * myp + k * k * b[1];
          ctx.fillStyle = "rgba(220,245,255,.95)";
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, 6.28);
          ctx.fill();
          ctx.fillStyle = "rgba(111,203,245,.25)";
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, 6.28);
          ctx.fill();
        }
      });
      // knots at each centroid
      placed.forEach((p) => {
        ctx.fillStyle = `rgba(242,247,253,${0.25 + s * 0.5})`;
        ctx.beginPath();
        ctx.arc(...p.c, 1.3, 0, 6.28);
        ctx.fill();
      });
      ctx.restore();
    }

    const frame = (time: number) => {
      if (!visible || reduce) return;
      draw(time);
      raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = W * dpr;
      cv.height = H * dpr;
      if (reduce) draw(performance.now() + 5000);
    };
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      tmx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 1.2)));
      tmy = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 1.2)));
    };
    const io = new IntersectionObserver((es) => {
      const was = visible;
      visible = es[0].isIntersecting;
      if (visible && !was && !reduce) raf = requestAnimationFrame(frame);
    });

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", onMove, { passive: true });
    io.observe(cv);
    if (reduce) draw(performance.now() + 5000);
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas id="crystal" ref={ref} role="img" aria-label="The Intella crystal, made of blue facets joined by threads of light" />;
}
