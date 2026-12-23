"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Job, Member, State } from "@/lib/jobs/types";
import { Bell } from "./Bell";
import { JobPage, Jobs } from "./Jobs";
import { Payroll, Payslip } from "./Payroll";
import { Profile, Team } from "./People";
import { PushCard, turnPushOff } from "./Push";
import { c, LOGO } from "./shared";

export type Reply = { ok: boolean; error?: string; result?: unknown };
export type Call = (type: string, input?: Record<string, unknown>) => Promise<Reply>;
export type App = {
  state: State;
  call: Call; // runs an action; a problem is shown as a toast and also returned
  toast: (text: string) => void;
  admin: boolean;
  me: Member;
  name: (id: number) => string;
  overdue: (j: Job) => boolean;
};

const onHash = (cb: () => void) => {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
};

// only one JobsApp is ever on the page
let toastTimer: ReturnType<typeof setTimeout> | undefined;
let busy = 0; // actions waiting for an answer
let version = 0; // goes up with every answer, so a slower background refresh can't overwrite a newer state

/** The job system. Pages live in the address after the #, so back, refresh and links from notifications work. */
export function JobsApp() {
  const [state, setState] = useState<State | null | undefined>(undefined); // undefined = loading, null = signed out
  const [loadError, setLoadError] = useState("");
  const [toastText, setToastText] = useState("");
  const hash = useSyncExternalStore(onHash, () => location.hash, () => "");
  const [view, a, b] = hash.slice(1).split("/");

  const toast = useCallback((text: string) => {
    clearTimeout(toastTimer);
    setToastText(text);
    toastTimer = setTimeout(() => setToastText(""), 3500);
  }, []);

  const refresh = useCallback(async () => {
    if (busy) return;
    const v = version;
    try {
      const res = await fetch("/api/jobs", { cache: "no-store" });
      const data = await res.json();
      if (v !== version) return; // an action finished meanwhile and its answer is newer
      if (res.ok) setState(data.state);
      setLoadError(res.ok ? "" : data.error);
    } catch {
      setLoadError("Can't reach the server. Check your connection.");
    }
  }, []);

  const call = useCallback<Call>(
    async (type, input = {}) => {
      busy++;
      try {
        const res = await fetch("/api/jobs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...input, type }),
        });
        const data = await res.json();
        version++;
        if ("state" in data) setState(data.state);
        if (res.ok) return { ok: true, result: data.result };
        if (type !== "signIn") toast(data.error);
        return { ok: false, error: data.error };
      } catch {
        const error = "Can't reach the server. Check your connection.";
        if (type !== "signIn") toast(error);
        return { ok: false, error };
      } finally {
        busy--;
      }
    },
    [toast],
  );

  // keep up with other people's changes: every 30 seconds while on screen, and when coming back to the tab
  useEffect(() => {
    const tick = () => document.visibilityState === "visible" && refresh();
    tick();
    const timer = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [refresh]);

  // braces matter: newer browsers return a promise from scrollTo, which React would take for a cleanup function
  useEffect(() => {
    scrollTo({ top: 0, behavior: "instant" });
  }, [hash]);

  const app = useMemo<App | null>(() => {
    if (!state) return null;
    return {
      state,
      call,
      toast,
      admin: state.role === "admin",
      me: state.team.find((t) => t.id === state.me)!,
      name: (id) => state.team.find((t) => t.id === id)?.name ?? "Unknown",
      overdue: (j) => !!j.due && j.due < state.today && j.status !== "closed" && j.status !== "cancelled",
    };
  }, [state, call, toast]);

  let page: React.ReactNode;
  if (!app) {
    page =
      state === undefined ? (
        <div className={c("login")}>
          <p className={c("muted")} role="status">{loadError || "Loading…"}</p>
        </div>
      ) : (
        <SignIn call={call} />
      );
  } else {
    page = (
      <>
        <Header app={app} current={view === "job" ? "jobs" : view === "slip" ? "payroll" : view || "jobs"} />
        <main className={c("container")}>
          {view === "job" ? (
            <JobPage key={a} app={app} id={Number(a)} />
          ) : view === "team" && app.admin ? (
            <Team app={app} />
          ) : view === "payroll" ? (
            <Payroll app={app} month={a} />
          ) : view === "slip" ? (
            <Payslip app={app} userId={Number(a)} month={b} />
          ) : view === "profile" ? (
            <Profile app={app} />
          ) : (
            <Jobs app={app} notice={<PushCard app={app} />} />
          )}
        </main>
      </>
    );
  }

  return (
    <div className={c("root")}>
      {page}
      <div role="status">{toastText && <div className={c("toast")}>{toastText}</div>}</div>
    </div>
  );
}

function Header({ app, current }: { app: App; current: string }) {
  const links = app.admin
    ? [["jobs", "Jobs"], ["team", "Team"], ["payroll", "Payroll"], ["profile", "My profile"]]
    : [["jobs", "My jobs"], ["payroll", "My payslips"], ["profile", "My profile"]];
  const signOut = async () => {
    await turnPushOff(app.call).catch(() => {}); // or the next person on this device would get these notifications
    if ((await app.call("signOut")).ok) location.hash = "";
  };
  return (
    <header className={c("nav")}>
      <a className={c("brand")} href="#jobs">
        <img className={c("logo")} src={LOGO} alt="Intella Creations" />
        <span>Jobs</span>
      </a>
      <nav aria-label="Main">
        {links.map(([v, label]) => (
          <a key={v} href={`#${v}`} className={c(current === v ? "active" : "")} aria-current={current === v ? "page" : undefined}>{label}</a>
        ))}
      </nav>
      <div className={c("who")}>
        <span className={c("wn")}>{app.me.name} · {app.admin ? "Admin" : "Employee"}</span>
        <Bell app={app} />
        <button className={c("ghost sm")} onClick={signOut}>Sign out</button>
      </div>
    </header>
  );
}

function SignIn({ call }: { call: Call }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await call("signIn", Object.fromEntries(new FormData(e.currentTarget)));
    setBusy(false);
    if (!r.ok) setError(r.error ?? "Something went wrong. Please try again.");
  };
  return (
    <main className={c("login")}>
      <div className={c("card")}>
        <h1 className={c("llogo")}>
          <img className={c("logo")} src={LOGO} alt="Intella Creations" />
          <span>Jobs</span>
        </h1>
        <p className={c("muted")}>Sign in with the account Intella gave you.</p>
        <form onSubmit={submit}>
          <label>Username or email<input name="login" autoComplete="username" autoCapitalize="none" spellCheck={false} required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          <p className={c("error")} role="alert">{error}</p>
          <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <p className={c("small backlink")}><Link href="/">← Back to the Intella website</Link></p>
      </div>
    </main>
  );
}
