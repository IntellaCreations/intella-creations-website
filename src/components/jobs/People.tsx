import { useEffect, useRef, useState } from "react";
import { type Member, MIN_PASSWORD } from "@/lib/jobs/types";
import type { App } from "./JobsApp";
import { PushCard } from "./Push";
import { c, formData, RolePill, rs } from "./shared";

export function Profile({ app }: { app: App }) {
  const { me, admin, state } = app;
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const jobs = state.jobs.filter((j) => j.assignedTo === me.id);
  const closed = jobs.filter((j) => j.status === "closed");
  return (
    <>
      <h1>My profile</h1>
      <div className={c("detail")}>
        <div>
          <div className={c("card")}>
            <div className={c("phead")}>
              <span className={c("av")} aria-hidden="true">{me.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
              <div><h2>{me.name}</h2><RolePill admin={admin} /></div>
            </div>
            <dl className={c("meta")}>
              <div><dt>Designation</dt><dd>{me.designation || "—"}</dd></div>
              <div><dt>Username</dt><dd>{me.username}</dd></div>
              <div><dt>Email</dt><dd className={c("wrap")}>{me.email}</dd></div>
              <div><dt>Phone</dt><dd>{me.phone || "—"}</dd></div>
            </dl>
            {!admin && <p className={c("muted small")}>To change your details, ask an admin.</p>}
          </div>
          {!admin && (
            <div className={c("card")}>
              <h3>My work</h3>
              <dl className={c("meta")}>
                <div><dt>Active jobs</dt><dd className={c("strong")}>{jobs.filter((j) => j.status === "open" || j.status === "in_progress").length}</dd></div>
                <div><dt>Awaiting approval</dt><dd className={c("strong")}>{jobs.filter((j) => j.status === "close_requested").length}</dd></div>
                <div><dt>Jobs completed</dt><dd className={c("strong")}>{closed.length}</dd></div>
                <div><dt>Total earned</dt><dd className={c("strong")}>{rs(closed.reduce((s, j) => s + (j.rate ?? 0), 0))}</dd></div>
              </dl>
            </div>
          )}
        </div>
        <div>
          <PushCard app={app} always />
          <form
            className={c("card")}
            onSubmit={async (e) => {
              const form = e.currentTarget;
              const { current, next, again } = formData(e);
              if (next !== again) return setMsg({ ok: false, text: "The two new passwords don't match." });
              const r = await app.call("changePassword", { current, next });
              setMsg(r.ok ? { ok: true, text: "✓ Password changed. Use the new one from now on." } : { ok: false, text: r.error ?? "" });
              if (!r.ok) return;
              form.reset();
              app.toast("Password changed");
            }}
          >
            <h3>Change password</h3>
            <input type="text" name="username" autoComplete="username" defaultValue={me.username} hidden />
            <label>Current password (the one you signed in with)<input type="password" name="current" autoComplete="current-password" required /></label>
            <label>New password<input type="password" name="next" autoComplete="new-password" minLength={MIN_PASSWORD} required /></label>
            <label>Repeat new password<input type="password" name="again" autoComplete="new-password" minLength={MIN_PASSWORD} required /></label>
            <p className={c(msg ? (msg.ok ? "success" : "error") : "muted small")} role="status">{msg?.text ?? `At least ${MIN_PASSWORD} characters.`}</p>
            <button>Update password</button>
          </form>
        </div>
      </div>
    </>
  );
}

export function Team({ app }: { app: App }) {
  const { state, call, toast } = app;
  const admins = state.team.filter((t) => t.role === "admin").length;
  const [reset, setReset] = useState<{ name: string; temporary: string } | null>(null);

  const resetPassword = async (p: Member) => {
    if (!confirm(`Reset ${p.name}'s password? Their current one stops working and they are signed out.`)) return;
    const r = await call("resetPassword", { user: p.id });
    if (r.ok) setReset({ name: p.name, temporary: (r.result as { temporary: string }).temporary });
  };
  const setRole = async (p: Member) => {
    const role = p.role === "admin" ? "employee" : "admin";
    if (!confirm(role === "admin" ? `Make ${p.name} an admin? They will see every job and everyone's pay.` : `Make ${p.name} an employee?`)) return;
    if ((await call("setRole", { user: p.id, role })).ok) toast(`${p.name} is now ${role === "admin" ? "an admin" : "an employee"}`);
  };
  const setActive = async (p: Member) => {
    if (p.active && !confirm(`Deactivate ${p.name}? They won't be able to sign in. Their jobs and pay history are kept.`)) return;
    if ((await call("setActive", { user: p.id, active: !p.active })).ok) toast(`${p.name} ${p.active ? "deactivated" : "reactivated"}`);
  };

  return (
    <>
      <h1>Team</h1>
      <p className={c("muted sub")}>
        {admins} admins · {state.team.length - admins} employees. Admins have full access; employees see only their own jobs and payslips.
      </p>
      <div className={c("detail")}>
        <div className={c("card tw")}>
          <table className={c("stack")}>
            <thead><tr><th>Name</th><th>Role</th><th>Designation</th><th>Login</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {state.team.map((p) => (
                <tr key={p.id} className={c(p.active ? "" : "off")}>
                  <td data-l="Name" className={c("strong")}>{p.name}{p.id === state.me && <span className={c("muted small")}> (you)</span>}</td>
                  <td data-l="Role"><RolePill admin={p.role === "admin"} /></td>
                  <td data-l="Designation">{p.designation || "—"}</td>
                  <td data-l="Login">{p.username}<div className={c("muted small wrap")}>{p.email}</div></td>
                  <td data-l="Status">{p.active ? "Active" : "Inactive"}</td>
                  <td className={c("btns")}>
                    {p.id !== state.me && (
                      <>
                        <button className={c("ghost sm")} onClick={() => resetPassword(p)}>Reset password</button>
                        <button className={c("ghost sm")} onClick={() => setRole(p)}>{p.role === "admin" ? "Make employee" : "Make admin"}</button>
                        <button className={c("ghost sm")} onClick={() => setActive(p)}>{p.active ? "Deactivate" : "Reactivate"}</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form
          className={c("card")}
          onSubmit={async (e) => {
            const form = e.currentTarget;
            const input = formData(e);
            const r = await call("addMember", input);
            if (!r.ok) return;
            form.reset();
            toast(`Account created. ${input.name} signs in as ${(r.result as { username: string }).username}`);
          }}
        >
          <h3>Add team member</h3>
          <label>Full name<input name="name" required maxLength={120} autoComplete="off" /></label>
          <label>
            Role
            <select name="role">
              <option value="employee">Employee: own jobs and payslips only</option>
              <option value="admin">Admin: full access</option>
            </select>
          </label>
          <label>Designation<input name="designation" maxLength={120} placeholder="e.g. Graphic Designer" /></label>
          <label>Phone<input name="phone" type="tel" maxLength={40} autoComplete="off" /></label>
          <label>Email (the part before @ is their username)<input type="email" name="email" required maxLength={200} autoComplete="off" /></label>
          <label>Starting password<input name="password" minLength={MIN_PASSWORD} required autoComplete="off" /></label>
          <button>Create account</button>
        </form>
      </div>
      {reset && <ResetDone {...reset} onClose={() => setReset(null)} />}
    </>
  );
}

function ResetDone({ name, temporary, onClose }: { name: string; temporary: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog ref={ref} className={c("modal card narrow")} aria-labelledby="rd" onClose={onClose}>
      <h2 id="rd">New password for {name}</h2>
      <p className={c("secret")}>{temporary}</p>
      <p className={c("muted")}>Give this to {name}. It won&apos;t be shown again. They can change it on their profile page.</p>
      <div className={c("row end")}><button onClick={onClose}>Done</button></div>
    </dialog>
  );
}
