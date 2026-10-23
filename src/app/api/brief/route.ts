import { SERVICES } from "@/lib/data";

/* Project briefs from the contact form.
   With RESEND_API_KEY set, each brief is emailed to BRIEF_TO_EMAIL through Resend (https://resend.com).
   Without it (local development), briefs are only printed to the server console. */

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // honeypot filled in: pretend it worked so the bot moves on
  if (clip(body.website, 200)) return Response.json({ ok: true });

  const name = clip(body.name, 120);
  const contact = clip(body.contact, 160);
  const message = clip(body.message, 4000);
  const services = Array.isArray(body.services) ? body.services.filter((s): s is string => SERVICES.includes(s)) : [];
  if (!name || !contact) return Response.json({ error: "Name and contact are required" }, { status: 422 });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log("[brief]", { name, contact, services, message });
    return Response.json({ ok: true });
  }

  const to = process.env.BRIEF_TO_EMAIL ?? "intellacreations@gmail.com";
  const from = process.env.BRIEF_FROM_EMAIL ?? "Intella website <onboarding@resend.dev>";
  const replyTo = contact.includes("@") ? contact : undefined;
  const html = `
    <h2>New project brief</h2>
    <p><b>Name:</b> ${esc(name)}<br><b>Contact:</b> ${esc(contact)}</p>
    <p><b>Needs:</b> ${services.length ? services.map(esc).join(", ") : "Not specified"}</p>
    <p><b>Message:</b><br>${esc(message || "(none)").replace(/\n/g, "<br>")}</p>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, reply_to: replyTo, subject: `Project brief from ${name}`, html }),
  });
  if (!res.ok) {
    console.error("[brief] Resend failed", res.status, await res.text());
    return Response.json({ error: "Could not send" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
