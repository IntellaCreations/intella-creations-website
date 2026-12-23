/* Creates the job system's tables and the accounts listed in jobs-accounts.local.json.
   Safe to run again: existing accounts, and passwords people have changed, are left alone.
   Uses DATABASE_URL (from .env.local) or, without it, the local database in .data. Stop `npm run dev` first in that case. */
import { existsSync, readFileSync } from "node:fs";
import { db } from "../src/lib/jobs/db.ts";
import { hashPassword } from "../src/lib/jobs/password.ts";

const FILE = "jobs-accounts.local.json";
const { exec, query, close } = await db();
await exec(readFileSync(new URL("./jobs-schema.sql", import.meta.url), "utf8"));
console.log(`Tables ready in ${process.env.DATABASE_URL ? "the DATABASE_URL database" : "the local .data database"}.`);

if (!existsSync(FILE)) console.log(`No ${FILE}, so no accounts were added. See jobs-accounts.example.json.`);
else
  for (const a of JSON.parse(readFileSync(FILE, "utf8"))) {
    const [added] = await query(
      `insert into intella_jobs.users (name, username, email, role, designation, password_hash)
       values ($1, $2, $3, $4, $5, $6) on conflict do nothing returning id`,
      [a.name, a.username.toLowerCase(), a.email.toLowerCase(), a.role, a.designation ?? "", await hashPassword(a.password)],
    );
    console.log(`${added ? "added  " : "exists "} ${a.username} (${a.role})`);
  }
await close();
