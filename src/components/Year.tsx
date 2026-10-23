"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

// the prerendered HTML carries the build year; the browser swaps in the current one, so it never goes stale
export function Year({ fallback }: { fallback: number }) {
  const year = useSyncExternalStore(noop, () => new Date().getFullYear(), () => fallback);
  return <>{year}</>;
}
