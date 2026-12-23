import { useEffect, useRef, useState } from "react";
import { type Job, PRIORITIES, type Status } from "@/lib/jobs/types";
import type { App } from "./JobsApp";
import { c, day, Due, formData, PriorityPill, rs, StatusPill } from "./shared";

const TABS: [string, string, (s: Status) => boolean][] = [
  ["active", "Active", (s) => s === "open" || s === "in_progress"],
  ["review", "Awaiting approval", (s) => s === "close_requested"],
  ["closed", "Closed", (s) => s === "closed"],
  ["all", "All", () => true],
];

export function Jobs({ app, notice }: { app: App; notice: React.ReactNode }) {
  const { admin, name, overdue, state } = app;
  const [tab, setTab] = useState("active");
  const [search, setSearch] = useState("");
  const [person, setPerson] = useState(0);
  const [adding, setAdding] = useState(false);

  const inTab = TABS.find((t) => t[0] === tab)![2];
  const shown = state.jobs
    .filter((j) => inTab(j.status) && (!person || j.assignedTo === person))
    .filter((j) => `${j.title} ${j.client} ${j.project}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (a.due ?? "9").localeCompare(b.due ?? "9"));
  const employees = state.team.filter((t) => t.role === "employee");

  return (
    <>
      <div className={c("head")}>
        <h1>{admin ? "Jobs" : "My jobs"}</h1>
        {admin && <button onClick={() => setAdding(true)}>+ New job</button>}
      </div>
      {notice}
      <div className={c("tabs")}>
        {TABS.map(([key, label, match]) => {
          const n = state.jobs.filter((j) => match(j.status)).length;
          return (
            <button key={key} className={c(`tab ${tab === key ? "on" : ""}`)} aria-pressed={tab === key} onClick={() => setTab(key)}>
              {label} <span className={c(`count ${key === "review" && n ? "hot" : ""}`)}>{n}</span>
            </button>
          );
        })}
      </div>
      <div className={c("filters")}>
        <input type="search" aria-label="Search jobs" placeholder="Search title, client, project…" value={search} onChange={(e) => setSearch(e.target.value)} />
        {admin && (
          <select aria-label="Employee" value={person} onChange={(e) => setPerson(Number(e.target.value))}>
            <option value={0}>All employees</option>
            {employees.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}
      </div>

      {/* phones get cards, wider screens a table */}
      <div className={c("jcards")}>
        {shown.map((j) => (
          <a key={j.id} className={c("jcard card")} href={`#job/${j.id}`}>
            <span className={c("jtop")}><StatusPill status={j.status} /><PriorityPill priority={j.priority} /></span>
            <span className={c("strong")}>{j.title}</span>
            <span className={c("muted small")}>{[j.client, admin && name(j.assignedTo)].filter(Boolean).join(" · ")}</span>
            <span className={c("small muted")}>Due <Due due={j.due} overdue={overdue(j)} /></span>
          </a>
        ))}
        {!shown.length && <p className={c("muted")}>No jobs here.</p>}
      </div>
      <div className={c("card tw jtable")}>
        <table>
          <thead>
            <tr><th>#</th><th>Job</th><th>Client</th>{admin && <th>Assigned to</th>}<th>Priority</th><th>Due</th><th>Status</th></tr>
          </thead>
          <tbody>
            {shown.map((j) => (
              <tr key={j.id}>
                <td className={c("muted")}>{j.id}</td>
                <td><a href={`#job/${j.id}`} className={c("strong")}>{j.title}</a><div className={c("muted small")}>{j.project}</div></td>
                <td>{j.client}</td>
                {admin && <td>{name(j.assignedTo)}</td>}
                <td><PriorityPill priority={j.priority} /></td>
                <td><Due due={j.due} overdue={overdue(j)} /></td>
                <td><StatusPill status={j.status} /></td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={7} className={c("muted none")}>No jobs here.</td></tr>}
          </tbody>
        </table>
      </div>
      {adding && <NewJob app={app} onClose={() => { setAdding(false); }} onDone={() => { setAdding(false); setTab("active"); }} />}
    </>
  );
}

function NewJob({ app, onClose, onDone }: { app: App; onClose: () => void; onDone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => ref.current?.showModal(), []);
  const people = app.state.team.filter((t) => t.role === "employee" && t.active);
  return (
    <dialog ref={ref} className={c("modal card")} aria-labelledby="nj" onClose={onClose}>
      <form
        onSubmit={async (e) => {
          const input = formData(e);
          setBusy(true);
          const r = await app.call("createJob", input);
          setBusy(false);
          if (!r.ok) return;
          app.toast(`Job sent to ${app.name(Number(input.assignedTo))}`);
          onDone();
        }}
      >
        <h2 id="nj">New job</h2>
        <label>Title<input name="title" required maxLength={200} /></label>
        <div className={c("grid2")}>
          <label>Client<input name="client" maxLength={200} /></label>
          <label>Project<input name="project" maxLength={200} /></label>
          <label>
            Assign to
            <select name="assignedTo" required defaultValue="">
              <option value="" disabled>Choose someone</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label>
            Priority
            <select name="priority" defaultValue="normal">{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>
          </label>
          <label>Start date<input type="date" name="start" defaultValue={app.state.today} /></label>
          <label>Deadline<input type="date" name="due" required /></label>
        </div>
        <label>Details / brief<textarea name="description" rows={4} maxLength={10000} /></label>
        <label>Links (one per line)<textarea name="links" rows={2} maxLength={5000} /></label>
        <div className={c("row end")}>
          <button type="button" className={c("ghost")} onClick={onClose}>Cancel</button>
          <button disabled={busy}>Create job</button>
        </div>
      </form>
    </dialog>
  );
}

// only web addresses become links; anything else stays plain text
const href = (line: string) => (/^https?:\/\//i.test(line) ? line : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(line) ? `https://${line}` : null);

export function JobPage({ app, id }: { app: App; id: number }) {
  const { admin, name, overdue, state } = app;
  const j = state.jobs.find((x) => x.id === id);
  if (!j) return <><Back /><p className={c("card")}>This job can&apos;t be found, or it isn&apos;t yours.</p></>;
  const comments = state.comments.filter((x) => x.jobId === id);
  return (
    <>
      <Back />
      <div className={c("head")}>
        <h1>#{j.id} · {j.title}</h1>
        <StatusPill status={j.status} />
      </div>
      <div className={c("detail")}>
        <div>
          <div className={c("card")}>
            <dl className={c("meta")}>
              <div><dt>Client</dt><dd>{j.client || "—"}</dd></div>
              <div><dt>Project</dt><dd>{j.project || "—"}</dd></div>
              <div><dt>Assigned to</dt><dd>{name(j.assignedTo)}</dd></div>
              <div><dt>Priority</dt><dd><PriorityPill priority={j.priority} /></dd></div>
              <div><dt>Start</dt><dd>{day(j.start)}</dd></div>
              <div><dt>Deadline</dt><dd><Due due={j.due} overdue={overdue(j)} /></dd></div>
              {j.status === "closed" && (
                <>
                  <div><dt>Approved</dt><dd>{day(j.approved)}</dd></div>
                  <div><dt>Rate</dt><dd className={c("strong")}>{rs(j.rate)}</dd></div>
                </>
              )}
            </dl>
            <h3>Brief</h3>
            <p className={c("pre")}>{j.description || <span className={c("muted")}>No details added.</span>}</p>
            {j.links && (
              <>
                <h3>Links</h3>
                {j.links.split("\n").map((l) => l.trim()).filter(Boolean).map((l, i) => (
                  <p key={i} className={c("wrap")}>{href(l) ? <a href={href(l)!} target="_blank" rel="noopener noreferrer">{l}</a> : l}</p>
                ))}
              </>
            )}
            {j.note && <><h3>Completion note</h3><p className={c("pre")}>{j.note}</p></>}
          </div>
          <JobActions key={j.status} app={app} job={j} />
        </div>
        <div className={c("card")}>
          <h3>Comments</h3>
          {comments.map((x) => (
            <div key={x.id} className={c(`comment ${x.author === state.me ? "me" : ""}`)}>
              <div className={c("small muted")}>{name(x.author)} · {new Date(x.at).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}</div>
              <div className={c("pre")}>{x.body}</div>
            </div>
          ))}
          {!comments.length && <p className={c("muted small")}>No comments yet.</p>}
          <form
            onSubmit={async (e) => {
              const form = e.currentTarget;
              if ((await app.call("comment", { ...formData(e), job: j.id })).ok) form.reset();
            }}
          >
            <textarea name="body" aria-label="Comment" rows={3} required maxLength={5000} placeholder="Write a comment…" />
            <button className={c("gap")}>Post</button>
          </form>
        </div>
      </div>
      {admin ? null : <p className={c("muted small")}>Questions about this job? Post a comment and the admins will be notified.</p>}
    </>
  );
}

const Back = () => <a href="#jobs" className={c("muted")}>← Back to jobs</a>;

/** What this person can do next with the job, given its status. */
function JobActions({ app, job: j }: { app: App; job: Job }) {
  const { admin, call, toast, name, state } = app;
  const mine = j.assignedTo === state.me;
  const [rate, setRate] = useState(j.rate === null ? "" : String(j.rate));
  const [sendingBack, setSendingBack] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async (type: string, input: Record<string, unknown> = {}, done?: string) => {
    setBusy(true);
    const r = await call(type, { ...input, job: j.id });
    setBusy(false);
    if (r.ok && done) toast(done);
  };
  const approve = () => run("approve", { rate }, `Job closed · ${rs(Number(rate))} added to ${name(j.assignedTo)}'s payslip`);
  const rateField = (
    <label>Rate for this job (Rs)<input type="number" min={0} step="any" inputMode="decimal" placeholder="e.g. 8000" value={rate} onChange={(e) => setRate(e.target.value)} /></label>
  );

  if (!admin) {
    if (!mine) return null;
    if (j.status === "open") return <div className={c("card")}><button disabled={busy} onClick={() => run("start", {}, "Marked as in progress")}>Start working on this</button></div>;
    if (j.status === "in_progress")
      return (
        <form className={c("card")} onSubmit={(e) => run("requestClose", formData(e), "Close request sent")}>
          <h3>Finished? Request to close</h3>
          <textarea name="note" aria-label="Completion note" rows={3} maxLength={5000} placeholder="What did you deliver? Add final file links here." />
          <button className={c("gap")} disabled={busy}>Send close request</button>
        </form>
      );
    if (j.status === "close_requested") return <div className={c("card notice")}>Close request sent. Waiting for approval.</div>;
    return null;
  }

  if (j.status === "close_requested")
    return (
      <div className={c("card notice")}>
        <h3>{name(j.assignedTo)} asked to close this job</h3>
        <div className={c("row")}>
          {rateField}
          <button disabled={busy} onClick={approve}>Approve &amp; close</button>
          <button className={c("ghost")} aria-expanded={sendingBack} onClick={() => setSendingBack(!sendingBack)}>Send back</button>
        </div>
        {sendingBack && (
          <form className={c("row gap")} onSubmit={(e) => run("sendBack", formData(e), `Sent back to ${name(j.assignedTo)}`)}>
            <label>Why are you sending it back?<input name="why" required maxLength={2000} autoFocus /></label>
            <button disabled={busy}>Send back</button>
          </form>
        )}
      </div>
    );
  if (j.status === "closed")
    return (
      <div className={c("card row")}>
        {rateField}
        <button className={c("ghost")} disabled={busy} onClick={() => run("setRate", { rate }, "Rate updated")}>Update rate</button>
        <button className={c("ghost")} disabled={busy} onClick={() => run("reopen", {}, "Job reopened")}>Reopen (removes it from payslip)</button>
      </div>
    );
  return (
    <div className={c("card row")}>
      {rateField}
      <button disabled={busy} onClick={approve}>Close job now</button>
      {j.status === "cancelled" ? (
        <button className={c("ghost")} disabled={busy} onClick={() => run("reopen", {}, "Job reopened")}>Reopen</button>
      ) : (
        <button className={c("ghost")} disabled={busy} onClick={() => run("cancel", {}, "Job cancelled")}>Cancel job</button>
      )}
    </div>
  );
}
