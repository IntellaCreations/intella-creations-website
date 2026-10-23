"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { SERVICES } from "@/lib/data";

export type Viewer = { mode: "img"; index: number } | { mode: "vid" } | null;

type Site = {
  picked: Set<string>;
  toggleService: (s: string) => void;
  pickService: (s: string) => void;
  clearServices: () => void;
  viewer: Viewer;
  openWork: (index: number) => void;
  openFilm: () => void;
  closeViewer: () => void;
};

const Ctx = createContext<Site | null>(null);

export function useSite() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSite must be used inside <SiteProvider>");
  return s;
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [viewer, setViewer] = useState<Viewer>(null);

  const toggleService = useCallback((s: string) => {
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(s)) n.delete(s);
      else n.add(s);
      return n;
    });
  }, []);

  // pre-select a brief chip from anywhere on the page; matches on the first word ("Photography" -> "Photography (iLens)")
  const pickService = useCallback((s: string) => {
    const match = SERVICES.find((x) => x === s) ?? SERVICES.find((x) => x.startsWith(s.split(" ")[0]));
    if (match) setPicked((p) => new Set(p).add(match));
  }, []);

  const value = useMemo<Site>(
    () => ({
      picked,
      toggleService,
      pickService,
      clearServices: () => setPicked(new Set()),
      viewer,
      openWork: (index) => setViewer({ mode: "img", index }),
      openFilm: () => setViewer({ mode: "vid" }),
      closeViewer: () => setViewer(null),
    }),
    [picked, toggleService, pickService, viewer],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
