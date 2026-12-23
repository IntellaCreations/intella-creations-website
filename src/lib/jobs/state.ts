import { db } from "./db";
import { pushKey } from "./push";
import type { User } from "./session";
import type { Adjustment, Comment, Job, Member, Note, State } from "./types";

/** Everything the signed-in person may see. Admins see all; employees only their own jobs, comments, pay and details. */
export async function loadState(user: User): Promise<State> {
  const { query } = await db();
  const who = [user.role === "admin", user.id];
  const [team, jobs, comments, adjustments, notes, [{ today }]] = await Promise.all([
    query<Member>("select id, name, role, active, username, email, designation, phone from intella_jobs.users order by role, id"),
    query<Job>(
      `select id, title, client, project, priority, assigned_to as "assignedTo", status, start_date::text as start, due_date::text as due,
         case when status = 'closed' then rate::float8 end as rate, approved_on::text as approved, description, links, note
       from intella_jobs.jobs where $1 or assigned_to = $2 order by id desc`,
      who,
    ),
    query<Comment>(
      `select c.id, c.job_id as "jobId", c.author, c.body, (extract(epoch from c.at) * 1000)::float8 as at
       from intella_jobs.comments c join intella_jobs.jobs j on j.id = c.job_id where $1 or j.assigned_to = $2 order by c.id`,
      who,
    ),
    query<Adjustment>(
      `select id, user_id as "userId", month, kind, label, amount::float8 as amount
       from intella_jobs.adjustments where $1 or user_id = $2 order by id`,
      who,
    ),
    query<Note>(
      `select id, title, body, job_id as "jobId", read, (extract(epoch from at) * 1000)::float8 as at
       from intella_jobs.notifications where user_id = $1 order by id desc limit 50`,
      [user.id],
    ),
    query<{ today: string }>("select (now() at time zone 'Asia/Colombo')::date::text as today"),
  ]);
  return {
    me: user.id,
    role: user.role,
    today,
    team: user.role === "admin" ? team : team.map((m) => (m.id === user.id ? m : { id: m.id, name: m.name, role: m.role, active: m.active })),
    jobs,
    comments,
    adjustments,
    notes,
    pushKey: pushKey(),
  };
}
