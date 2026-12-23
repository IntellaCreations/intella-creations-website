import { db, type Query } from "./db";
import { checkPassword, hashPassword, temporaryPassword } from "./password";
import { isPushEndpoint, type Push } from "./push";
import { endOtherSessions, type User } from "./session";
import { MIN_PASSWORD, PRIORITIES, type Status } from "./types";

/** A problem the person can fix; its message is shown to them. */
export class UserError extends Error {
  constructor(message: string, readonly status = 422) {
    super(message);
  }
}

type Input = Record<string, unknown>;
type Ctx = { user: User; q: Query; notify: (userId: number, title: string, body: string, jobId: number) => Promise<void> };
type JobRow = { id: number; title: string; assigned_to: number; status: Status };

/* ---------- reading input ---------- */
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const need = (v: unknown, max: number, what: string) => {
  const s = str(v, max);
  if (!s) throw new UserError(`Please enter ${what}.`);
  return s;
};
const id = (v: unknown) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 2147483647) throw new UserError("Not found.", 404);
  return n;
};
const date = (v: unknown) => {
  const s = str(v, 10);
  if (!s) return null;
  if (!/^\d{4}-\d\d-\d\d$/.test(s) || new Date(`${s}T00:00Z`).toJSON()?.slice(0, 10) !== s) throw new UserError("Please enter a valid date.");
  return s;
};
const money = (v: unknown, what: string, min = 0) => {
  const n = typeof v === "string" && !v.trim() ? NaN : Number(v);
  if (v == null || !Number.isFinite(n) || n < min || n > 1e9) throw new UserError(`Please enter ${what}.`);
  return Math.round(n * 100) / 100;
};
const password = (v: unknown) => {
  if (typeof v !== "string" || v.length < MIN_PASSWORD || v.length > 200) throw new UserError(`Use at least ${MIN_PASSWORD} characters for the password.`);
  return v;
};
const rs = (n: number) => `Rs ${n.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* ---------- shared steps ---------- */

/** Locks and returns a job the user may touch. Someone else's job looks the same as one that does not exist. */
async function getJob({ user, q }: Ctx, v: unknown) {
  const [job] = await q<JobRow>("select id, title, assigned_to, status from intella_jobs.jobs where id = $1 for update", [id(v)]);
  if (!job || (user.role !== "admin" && job.assigned_to !== user.id)) throw new UserError("Not found.", 404);
  return job;
}
function expect(job: JobRow, ...allowed: Status[]) {
  if (!allowed.includes(job.status)) throw new UserError("This job has changed since you opened it. Please check it and try again.", 409);
}
async function notifyAdmins(c: Ctx, title: string, body: string, jobId: number) {
  const admins = await c.q<{ id: number }>("select id from intella_jobs.users where role = 'admin' and active order by id");
  for (const a of admins) await c.notify(a.id, title, body, jobId);
}
const say = ({ q, user }: Ctx, jobId: number, body: string) =>
  q("insert into intella_jobs.comments (job_id, author, body) values ($1, $2, $3)", [jobId, user.id, body]);

async function getMember({ q }: Ctx, v: unknown) {
  const [m] = await q<User & { active: boolean }>("select id, name, role, active from intella_jobs.users where id = $1", [id(v)]);
  if (!m) throw new UserError("Not found.", 404);
  return m;
}
const signOut = ({ q }: Ctx, userId: number) => q("delete from intella_jobs.sessions where user_id = $1", [userId]);

/* ---------- actions ---------- */
type Action = (c: Ctx, input: Input) => Promise<unknown>;

/** Anyone signed in. Jobs are limited to the person's own by getJob. */
const everyone: Record<string, Action> = {
  async start(c, i) {
    const job = await getJob(c, i.job);
    if (job.assigned_to !== c.user.id) throw new UserError("Only the person doing the job can start it.", 403);
    expect(job, "open");
    await c.q("update intella_jobs.jobs set status = 'in_progress' where id = $1", [job.id]);
  },
  async requestClose(c, i) {
    const job = await getJob(c, i.job);
    if (job.assigned_to !== c.user.id) throw new UserError("Only the person doing the job can ask to close it.", 403);
    expect(job, "in_progress");
    await c.q("update intella_jobs.jobs set status = 'close_requested', note = $2 where id = $1", [job.id, str(i.note, 5000) || "Done."]);
    await notifyAdmins(c, `Close request: ${job.title}`, `${c.user.name} finished job #${job.id} and is waiting for approval.`, job.id);
  },
  async comment(c, i) {
    const job = await getJob(c, i.job);
    const body = need(i.body, 5000, "a comment");
    await say(c, job.id, body);
    const title = `${c.user.name} commented on ${job.title}`;
    if (c.user.id === job.assigned_to) await notifyAdmins(c, title, body.slice(0, 140), job.id);
    else await c.notify(job.assigned_to, title, body.slice(0, 140), job.id);
  },
  async readNote({ q, user }, i) {
    await q("update intella_jobs.notifications set read = true where user_id = $1 and id = $2", [user.id, id(i.id)]);
  },
  async readAllNotes({ q, user }) {
    await q("update intella_jobs.notifications set read = true where user_id = $1 and not read", [user.id]);
  },
  async changePassword({ q, user }, i) {
    const next = password(i.next);
    const [row] = await q<{ password_hash: string }>("select password_hash from intella_jobs.users where id = $1", [user.id]);
    if (!(await checkPassword(typeof i.current === "string" ? i.current.slice(0, 200) : "", row.password_hash))) throw new UserError("Your current password is not right.");
    await q("update intella_jobs.users set password_hash = $2 where id = $1", [user.id, await hashPassword(next)]);
  },
  async pushOn({ q, user }, i) {
    const endpoint = str(i.endpoint, 2000), p256dh = str(i.p256dh, 200), auth = str(i.auth, 100);
    if (!isPushEndpoint(endpoint) || !p256dh || !auth) throw new UserError("This browser's notifications are not supported.");
    await q(
      `insert into intella_jobs.push_subscriptions values ($1, $2, $3, $4)
       on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth`,
      [endpoint, user.id, p256dh, auth],
    );
  },
  async pushOff({ q, user }, i) {
    await q("delete from intella_jobs.push_subscriptions where endpoint = $1 and user_id = $2", [str(i.endpoint, 2000), user.id]);
  },
};

const adminOnly: Record<string, Action> = {
  async createJob(c, i) {
    const title = need(i.title, 200, "a title");
    const due = date(i.due);
    if (!due) throw new UserError("Please choose a deadline.");
    const priority = PRIORITIES.find((p) => p === i.priority) ?? "normal";
    const to = await getMember(c, i.assignedTo);
    if (!to.active || to.role !== "employee") throw new UserError("Please choose an active employee.");
    const client = str(i.client, 200);
    const [job] = await c.q<{ id: number }>(
      `insert into intella_jobs.jobs (title, client, project, priority, assigned_to, start_date, due_date, description, links, created_by)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) returning id`,
      [title, client, str(i.project, 200), priority, to.id, date(i.start), due, str(i.description, 10000), str(i.links, 5000), c.user.id],
    );
    await c.notify(to.id, `New job: ${title}`, [`Due ${due}`, `${priority} priority`, client].filter(Boolean).join(" · "), job.id);
    return { job: job.id };
  },
  async approve(c, i) {
    const rate = money(i.rate, "a rate first");
    const job = await getJob(c, i.job);
    expect(job, "open", "in_progress", "close_requested", "cancelled");
    await c.q(
      "update intella_jobs.jobs set status = 'closed', rate = $2, approved_on = (now() at time zone 'Asia/Colombo')::date where id = $1",
      [job.id, rate],
    );
    await c.notify(job.assigned_to, `Approved: ${job.title}`, `Closed with a rate of ${rs(rate)}. It will be on this month's payslip.`, job.id);
  },
  async sendBack(c, i) {
    const job = await getJob(c, i.job);
    expect(job, "close_requested");
    const why = str(i.why, 2000) || "Changes needed.";
    await c.q("update intella_jobs.jobs set status = 'in_progress' where id = $1", [job.id]);
    await say(c, job.id, `Sent back: ${why}`);
    await c.notify(job.assigned_to, `Sent back: ${job.title}`, why.slice(0, 140), job.id);
  },
  async cancel(c, i) {
    const job = await getJob(c, i.job);
    expect(job, "open", "in_progress");
    await c.q("update intella_jobs.jobs set status = 'cancelled' where id = $1", [job.id]);
    await c.notify(job.assigned_to, `Cancelled: ${job.title}`, "This job was cancelled. No action needed.", job.id);
  },
  async reopen(c, i) {
    const job = await getJob(c, i.job);
    expect(job, "closed", "cancelled");
    await c.q("update intella_jobs.jobs set status = 'in_progress', approved_on = null where id = $1", [job.id]);
    await say(c, job.id, "Job reopened");
    await c.notify(job.assigned_to, `Reopened: ${job.title}`, "This job was reopened.", job.id);
  },
  async setRate(c, i) {
    const rate = money(i.rate, "a rate");
    const job = await getJob(c, i.job);
    expect(job, "closed");
    await c.q("update intella_jobs.jobs set rate = $2 where id = $1", [job.id, rate]);
  },
  async addAdjustment(c, i) {
    const month = str(i.month, 7);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new UserError("Please choose a month.");
    const kind = i.kind === "deduction" ? "deduction" : "bonus";
    const m = await getMember(c, i.user);
    await c.q("insert into intella_jobs.adjustments (user_id, month, kind, label, amount, created_by) values ($1, $2, $3, $4, $5, $6)", [
      m.id, month, kind, need(i.label, 200, "a description"), money(i.amount, "an amount above zero", 0.01), c.user.id,
    ]);
  },
  async removeAdjustment({ q }, i) {
    await q("delete from intella_jobs.adjustments where id = $1", [id(i.id)]);
  },
  async addMember({ q }, i) {
    const name = need(i.name, 120, "a name");
    const email = str(i.email, 200).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new UserError("Please enter a valid email address.");
    const username = email.split("@")[0];
    const hash = await hashPassword(password(i.password));
    const [row] = await q(
      `insert into intella_jobs.users (name, username, email, role, designation, phone, password_hash)
       values ($1, $2, $3, $4, $5, $6, $7) on conflict do nothing returning id`,
      [name, username, email, i.role === "admin" ? "admin" : "employee", str(i.designation, 120), str(i.phone, 40), hash],
    );
    if (!row) throw new UserError(`Someone already signs in as ${username}. Please use a different email.`);
    return { username };
  },
  async resetPassword(c, i) {
    const m = await getMember(c, i.user);
    if (m.id === c.user.id) throw new UserError("Change your own password on your profile page.");
    const temporary = temporaryPassword();
    await c.q("update intella_jobs.users set password_hash = $2 where id = $1", [m.id, await hashPassword(temporary)]);
    await signOut(c, m.id);
    return { temporary };
  },
  // an admin can never change their own role or status, so at least one admin always remains
  async setRole(c, i) {
    const m = await getMember(c, i.user);
    if (m.id === c.user.id) throw new UserError("You can't change your own role.");
    await c.q("update intella_jobs.users set role = $2 where id = $1", [m.id, i.role === "admin" ? "admin" : "employee"]);
  },
  async setActive(c, i) {
    const m = await getMember(c, i.user);
    if (m.id === c.user.id) throw new UserError("You can't deactivate yourself.");
    await c.q("update intella_jobs.users set active = $2 where id = $1", [m.id, i.active === true]);
    if (i.active !== true) {
      await signOut(c, m.id);
      await c.q("delete from intella_jobs.push_subscriptions where user_id = $1", [m.id]);
    }
  },
};

/** Runs one action in a transaction. The phone notifications it caused are returned, to be sent once it has committed. */
export async function runAction(user: User, type: string, input: Input) {
  const action = Object.hasOwn(everyone, type) ? everyone[type] : Object.hasOwn(adminOnly, type) ? adminOnly[type] : null;
  if (!action) throw new UserError("Unknown action.", 400);
  if (action === adminOnly[type] && user.role !== "admin") throw new UserError("Only admins can do that.", 403);
  const pushes: Push[] = [];
  const result = await (await db()).tx((q) =>
    action(
      {
        user,
        q,
        notify: async (userId, title, body, jobId) => {
          if (userId === user.id) return;
          await q("insert into intella_jobs.notifications (user_id, title, body, job_id) values ($1, $2, $3, $4)", [userId, title, body, jobId]);
          pushes.push({ userId, title, body, jobId });
        },
      },
      input,
    ),
  );
  if (type === "changePassword") await endOtherSessions(user.id);
  return { result: result ?? null, pushes };
}

/* ---------- signing in ---------- */
export async function signIn(input: Input, ip: string) {
  const login = str(input.login, 200).toLowerCase();
  const pw = typeof input.password === "string" ? input.password.slice(0, 200) : "";
  const { query } = await db();
  await query("delete from intella_jobs.login_failures where at < now() - interval '15 minutes'");
  const [tries] = await query<{ here: number; total: number }>(
    "select count(*) filter (where ip = $2)::int as here, count(*)::int as total from intella_jobs.login_failures where login = $1",
    [login, ip],
  );
  if (tries.here >= 8 || tries.total >= 40) throw new UserError("Too many wrong tries. Please wait 15 minutes and try again.", 429);

  const [user] = await query<User & { active: boolean; password_hash: string }>(
    "select id, name, role, active, password_hash from intella_jobs.users where username = $1 or email = $1 limit 1",
    [login],
  );
  if (!(await checkPassword(pw, user?.password_hash))) {
    await query("insert into intella_jobs.login_failures (login, ip) values ($1, $2)", [login, ip]);
    throw new UserError("Wrong username or password.", 401);
  }
  if (!user.active) throw new UserError("This account has been deactivated.", 403);
  await query("delete from intella_jobs.login_failures where login = $1 and ip = $2", [login, ip]);
  return user;
}
