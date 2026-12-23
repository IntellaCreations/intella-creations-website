import { useEffect, useRef, useState } from "react";
import type { App } from "./JobsApp";
import { c } from "./shared";

const ago = (at: number, now: number) => {
  const m = Math.max(0, Math.round((now - at) / 60000));
  return m < 1 ? "now" : m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`;
};

export function Bell({ app }: { app: App }) {
  const [openedAt, setOpenedAt] = useState(0); // 0 = closed
  const box = useRef<HTMLDivElement>(null);
  const { notes } = app.state;
  const unread = notes.filter((n) => !n.read).length;

  useEffect(() => {
    if (!openedAt) return;
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpenedAt(0);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpenedAt(0);
    document.addEventListener("click", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("click", away);
      document.removeEventListener("keydown", esc);
    };
  }, [openedAt]);

  return (
    <div className={c("bell")} ref={box}>
      <button
        className={c("ghost bbtn")}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={!!openedAt}
        onClick={() => setOpenedAt(openedAt ? 0 : Date.now())}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        {unread > 0 && <span className={c("dot")}>{unread > 9 ? "9+" : unread}</span>}
      </button>
      {openedAt > 0 && (
        <div className={c("bpanel card")}>
          <div className={c("bhead")}>
            <b>Notifications</b>
            {unread > 0 && <button className={c("ghost sm")} onClick={() => app.call("readAllNotes")}>Mark all read</button>}
          </div>
          {notes.map((n) => (
            <button
              key={n.id}
              className={c(`note ${n.read ? "" : "unread"}`)}
              onClick={() => {
                setOpenedAt(0);
                if (n.jobId) location.hash = `job/${n.jobId}`;
                if (!n.read) app.call("readNote", { id: n.id });
              }}
            >
              <span className={c("nt")}>{n.title}</span>
              <span className={c("nb")}>{n.body}</span>
              <span className={c("ntime")}>{ago(n.at, openedAt)}</span>
            </button>
          ))}
          {!notes.length && <p className={c("muted small none")}>Nothing yet.</p>}
        </div>
      )}
    </div>
  );
}
