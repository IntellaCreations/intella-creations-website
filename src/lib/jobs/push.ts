import { sendNotification } from "web-push";
import { CONTACT } from "../data";
import { db } from "./db";

/* Phone notifications. Off until VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY are set (npx web-push generate-vapid-keys). */

export type Push = { userId: number; title: string; body: string; jobId: number };

export const pushKey = () => (process.env.VAPID_PRIVATE_KEY && process.env.VAPID_PUBLIC_KEY) || null;

// the server posts to this address, so only real browser push services are accepted
const SERVICES = [/^fcm\.googleapis\.com$/, /\.push\.apple\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
export function isPushEndpoint(value: string) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.port && SERVICES.some((s) => s.test(u.hostname));
  } catch {
    return false;
  }
}

export async function sendPushes(pushes: Push[]) {
  const key = pushKey();
  if (!key || !pushes.length) return;
  const vapidDetails = { subject: `mailto:${CONTACT.email}`, publicKey: key, privateKey: process.env.VAPID_PRIVATE_KEY! };
  const { query } = await db();
  await Promise.all(
    pushes.map(async ({ userId, title, body, jobId }) => {
      const subs = await query<{ endpoint: string; p256dh: string; auth: string }>(
        "select endpoint, p256dh, auth from intella_jobs.push_subscriptions where user_id = $1",
        [userId],
      );
      await Promise.all(
        subs.map(async ({ endpoint, p256dh, auth }) => {
          try {
            await sendNotification({ endpoint, keys: { p256dh, auth } }, JSON.stringify({ title, body, jobId }), { vapidDetails, timeout: 8000 });
          } catch (e) {
            const code = (e as { statusCode?: number }).statusCode;
            // the browser dropped this subscription
            if (code === 404 || code === 410) await query("delete from intella_jobs.push_subscriptions where endpoint = $1", [endpoint]);
            else console.error("[jobs] push failed", code ?? e);
          }
        }),
      );
    }),
  );
}
