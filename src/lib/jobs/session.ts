import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
import type { Role } from "./types";

const COOKIE = "intella_jobs";
const DAYS = 30;
const sha = (token: string) => createHash("sha256").update(token).digest("hex");

export type User = { id: number; name: string; role: Role };

/** Role and active are read on every request, so a role change or deactivation applies at once. */
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [user] = await (await db()).query<User>(
    `select u.id, u.name, u.role from intella_jobs.sessions s join intella_jobs.users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now() and u.active`,
    [sha(token)],
  );
  return user ?? null;
}

// the browser holds a random token and the database only its hash
export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const { query } = await db();
  await query("delete from intella_jobs.sessions where expires_at < now()");
  await query(`insert into intella_jobs.sessions values ($1, $2, now() + interval '${DAYS} days')`, [sha(token), userId]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await db()).query("delete from intella_jobs.sessions where token_hash = $1", [sha(token)]);
  jar.delete(COOKIE);
}

/** After a password change: signs the user out everywhere except this browser. */
export async function endOtherSessions(userId: number) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await (await db()).query("delete from intella_jobs.sessions where user_id = $1 and token_hash <> $2", [userId, sha(token)]);
}
