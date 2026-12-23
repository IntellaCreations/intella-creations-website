import { after } from "next/server";
import { runAction, signIn, UserError } from "@/lib/jobs/actions";
import { NoDatabase } from "@/lib/jobs/db";
import { sendPushes } from "@/lib/jobs/push";
import { currentUser, endSession, startSession } from "@/lib/jobs/session";
import { loadState } from "@/lib/jobs/state";

/* The job system's API. GET returns what the signed-in person may see. POST runs one action, { type, ...input },
   and returns the new state with it. */

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

function failure(e: unknown) {
  if (e instanceof UserError) return reply({ error: e.message }, e.status);
  // 42P01 / 3F000: tables or schema missing
  if (e instanceof NoDatabase || ["42P01", "3F000"].includes((e as { code?: string })?.code ?? "")) {
    console.error("[jobs] database not set up", e);
    return reply({ error: "The job system's database is not set up yet." }, 503);
  }
  console.error("[jobs]", e);
  return reply({ error: "Something went wrong. Please try again." }, 500);
}

export async function GET() {
  try {
    const user = await currentUser();
    return user ? reply({ state: await loadState(user) }) : reply({ state: null });
  } catch (e) {
    return failure(e);
  }
}

export async function POST(req: Request) {
  // other websites can't send JSON here without the browser asking first, which stops cross-site requests
  if (!req.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "Bad request" }, 415);
  try {
    const body: unknown = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || !("type" in body) || typeof body.type !== "string") return reply({ error: "Bad request" }, 400);
    const { type, ...input } = body as { type: string } & Record<string, unknown>;

    if (type === "signIn") {
      const user = await signIn(input, req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local");
      await startSession(user.id);
      return reply({ state: await loadState(user) });
    }
    if (type === "signOut") {
      await endSession();
      return reply({ state: null });
    }

    const user = await currentUser();
    if (!user) return reply({ error: "Please sign in again.", state: null }, 401);
    const { result, pushes } = await runAction(user, type, input);
    if (pushes.length) after(() => sendPushes(pushes));
    return reply({ state: await loadState(user), result });
  } catch (e) {
    return failure(e);
  }
}
