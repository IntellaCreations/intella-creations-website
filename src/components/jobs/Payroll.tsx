import { Fragment, useState } from "react";
import { CONTACT } from "@/lib/data";
import type { State } from "@/lib/jobs/types";
import type { App } from "./JobsApp";
import { c, day, formData, LOGO, monthName, rs } from "./shared";

const isMonth = (m: string | undefined): m is string => /^\d{4}-(0[1-9]|1[0-2])$/.test(m ?? "");
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

/** One person's pay for a month: jobs approved in it, plus bonuses, minus deductions. */
function payFor(state: State, userId: number, month: string) {
  const jobs = state.jobs.filter((j) => j.assignedTo === userId && j.status === "closed" && j.approved?.startsWith(month)).sort((a, b) => a.id - b.id);
  const mine = state.adjustments.filter((x) => x.userId === userId && x.month === month);
  const bonuses = mine.filter((x) => x.kind === "bonus"), deductions = mine.filter((x) => x.kind === "deduction");
  const earned = sum(jobs.map((j) => j.rate ?? 0)), bonus = sum(bonuses.map((x) => x.amount)), deducted = sum(deductions.map((x) => x.amount));
  return { jobs, bonuses, deductions, earned, bonus, deducted, net: earned + bonus - deducted };
}

export function Payroll({ app, month: asked }: { app: App; month?: string }) {
  const { admin, state, call } = app;
  const thisMonth = state.today.slice(0, 7);
  const month = isMonth(asked) ? asked : thisMonth;
  const [open, setOpen] = useState(0);
  const months = [...new Set([thisMonth, month, ...state.jobs.flatMap((j) => (j.approved ? [j.approved.slice(0, 7)] : [])), ...state.adjustments.map((x) => x.month)])]
    .sort()
    .reverse();
  // active employees, plus anyone else who has pay this month (someone who left, or became an admin)
  const rows = state.team
    .filter((p) => admin || p.id === state.me)
    .map((p) => ({ p, pay: payFor(state, p.id, month) }))
    .filter(({ p, pay }) => !admin || (p.role === "employee" && p.active) || pay.jobs.length || pay.bonuses.length || pay.deductions.length);

  return (
    <>
      <div className={c("head")}>
        <h1>{admin ? "Payroll" : "My payslips"}</h1>
        <select className={c("auto")} aria-label="Month" value={month} onChange={(e) => (location.hash = `payroll/${e.target.value}`)}>
          {months.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
        </select>
      </div>
      <p className={c("muted sub")}>Jobs approved and closed during {monthName(month)}. Reopening a job removes it from the payslip.</p>
      <div className={c("card tw")}>
        <table className={c("stack")}>
          <thead><tr><th>Employee</th><th>Jobs done</th><th>Task earnings</th><th>Bonuses</th><th>Deductions</th><th>Net pay</th><th></th></tr></thead>
          <tbody>
            {rows.map(({ p, pay }) => (
              <Fragment key={p.id}>
                <tr>
                  <td data-l="Employee" className={c("strong")}>{p.name}</td>
                  <td data-l="Jobs done">{pay.jobs.length}</td>
                  <td data-l="Task earnings">{rs(pay.earned)}</td>
                  <td data-l="Bonuses">{rs(pay.bonus)}</td>
                  <td data-l="Deductions">{rs(pay.deducted)}</td>
                  <td data-l="Net pay" className={c("strong")}>{rs(pay.net)}</td>
                  <td className={c("btns")}>
                    <button className={c("ghost sm")} aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? 0 : p.id)}>{open === p.id ? "Hide" : "Details"}</button>
                    <a className={c("button sm")} href={`#slip/${p.id}/${month}`}>Payslip</a>
                  </td>
                </tr>
                {open === p.id && (
                  <tr className={c("exp")}>
                    <td colSpan={7}>
                      <div className={c("grid2")}>
                        <div>
                          <h4>Completed jobs</h4>
                          {pay.jobs.map((j) => <div key={j.id} className={c("line")}><a href={`#job/${j.id}`}>#{j.id} {j.title}</a><span>{rs(j.rate)}</span></div>)}
                          {!pay.jobs.length && <p className={c("muted small")}>None this month.</p>}
                        </div>
                        <div>
                          <h4>Bonuses &amp; deductions</h4>
                          {[...pay.bonuses, ...pay.deductions].map((x) => (
                            <div key={x.id} className={c("line")}>
                              <span>{x.kind === "bonus" ? "+" : "−"} {x.label}</span>
                              <span>
                                {rs(x.amount)}
                                {admin && <button className={c("ghost sm")} aria-label={`Remove ${x.label}`} onClick={() => confirm(`Remove "${x.label}"?`) && call("removeAdjustment", { id: x.id })}>✕</button>}
                              </span>
                            </div>
                          ))}
                          {!pay.bonuses.length && !pay.deductions.length && <p className={c("muted small")}>None.</p>}
                          {admin && (
                            <form
                              className={c("row gap")}
                              onSubmit={async (e) => {
                                const form = e.currentTarget;
                                if ((await call("addAdjustment", { ...formData(e), user: p.id, month })).ok) form.reset();
                              }}
                            >
                              <label>Type<select name="kind"><option value="bonus">Bonus / allowance</option><option value="deduction">Deduction / advance</option></select></label>
                              <label>Description<input name="label" required maxLength={200} /></label>
                              <label>Amount (Rs)<input name="amount" type="number" min="0.01" step="any" inputMode="decimal" required /></label>
                              <button>Add</button>
                            </form>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
          {admin && (
            <tfoot><tr><td colSpan={5} className={c("strong")}>Total payroll</td><td className={c("strong")}>{rs(sum(rows.map((r) => r.pay.net)))}</td><td></td></tr></tfoot>
          )}
        </table>
      </div>
    </>
  );
}

export function Payslip({ app, userId, month }: { app: App; userId: number; month?: string }) {
  const { state, admin } = app;
  const p = state.team.find((t) => t.id === userId && (admin || t.id === state.me));
  if (!p || !isMonth(month)) return <p className={c("card")}>This payslip can&apos;t be found.</p>;
  const pay = payFor(state, p.id, month);
  return (
    <>
      <div className={c("head noprint")}>
        <a href={`#payroll/${month}`} className={c("muted")}>← Back to {admin ? "payroll" : "my payslips"}</a>
        <button onClick={() => print()}>Print / Save as PDF</button>
      </div>
      <div className={c("slipwrap")}>
        <div className={c("slip")}>
          <header>
            <div>
              <img className={c("slogo")} src={LOGO} alt="Intella Creations" />
              <div className={c("small")}>Sri Lanka</div>
              <div className={c("small")}>{CONTACT.phone} · {CONTACT.email}</div>
            </div>
            <div className={c("right")}><h2>PAYSLIP</h2><div>{monthName(month)}</div></div>
          </header>
          <dl className={c("meta")}>
            <div><dt>Employee</dt><dd>{p.name}</dd></div>
            <div><dt>Designation</dt><dd>{p.designation || "—"}</dd></div>
            <div><dt>Pay period</dt><dd>{monthName(month)}</dd></div>
            <div><dt>Issued</dt><dd>{day(state.today)}</dd></div>
          </dl>
          <div className={c("scroll")}>
            <table>
              <thead><tr><th>#</th><th>Completed job</th><th>Client</th><th>Approved</th><th className={c("num")}>Amount</th></tr></thead>
              <tbody>
                {pay.jobs.map((j) => (
                  <tr key={j.id}><td>{j.id}</td><td>{j.title}</td><td>{j.client}</td><td>{day(j.approved)}</td><td className={c("num")}>{rs(j.rate)}</td></tr>
                ))}
                {!pay.jobs.length && <tr><td colSpan={5}>No completed jobs this month.</td></tr>}
                <tr className={c("sub")}><td colSpan={4}>Task earnings ({pay.jobs.length} {pay.jobs.length === 1 ? "job" : "jobs"})</td><td className={c("num")}>{rs(pay.earned)}</td></tr>
              </tbody>
            </table>
            {pay.bonuses.length + pay.deductions.length > 0 && (
              <table>
                <thead><tr><th>Adjustments</th><th className={c("num")}>Amount</th></tr></thead>
                <tbody>
                  {pay.bonuses.map((x) => <tr key={x.id}><td>+ {x.label}</td><td className={c("num")}>{rs(x.amount)}</td></tr>)}
                  {pay.deductions.map((x) => <tr key={x.id}><td>− {x.label}</td><td className={c("num")}>({rs(x.amount)})</td></tr>)}
                </tbody>
              </table>
            )}
          </div>
          <div className={c("net")}><span>NET PAY</span><span>{rs(pay.net)}</span></div>
          <div className={c("sign")}><div>Authorised signature</div><div>Employee signature</div></div>
        </div>
      </div>
    </>
  );
}
