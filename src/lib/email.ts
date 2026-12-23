import { CONTACT } from "./data";

/* Emails from the site's forms go to BRIEF_TO_EMAIL through Resend (https://resend.com).
   Without RESEND_API_KEY (local development) nothing is sent: the message is only printed to the server console. */

export const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

type Mail = { tag: string; subject: string; html: string; replyTo?: string; log: unknown };

export async function sendToStudio({ tag, subject, html, replyTo, log }: Mail): Promise<"sent" | "logged" | "failed"> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[${tag}]`, log);
    return "logged";
  }
  const to = process.env.BRIEF_TO_EMAIL ?? CONTACT.email;
  const from = process.env.BRIEF_FROM_EMAIL ?? "Intella website <onboarding@resend.dev>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, reply_to: replyTo, subject, html }),
    });
    if (res.ok) return "sent";
    console.error(`[${tag}] Resend failed`, res.status, await res.text());
  } catch (e) {
    console.error(`[${tag}] Resend failed`, e);
  }
  return "failed";
}
