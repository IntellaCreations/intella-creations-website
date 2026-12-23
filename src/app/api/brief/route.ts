import { SERVICES } from "@/lib/data";
import { clip, esc, sendToStudio } from "@/lib/email";

/* Project briefs from the contact form. */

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

  const result = await sendToStudio({
    tag: "brief",
    subject: `Project brief from ${name}`,
    replyTo: contact.includes("@") ? contact : undefined,
    log: { name, contact, services, message },
    html: `
    <h2>New project brief</h2>
    <p><b>Name:</b> ${esc(name)}<br><b>Contact:</b> ${esc(contact)}</p>
    <p><b>Needs:</b> ${services.length ? services.map(esc).join(", ") : "Not specified"}</p>
    <p><b>Message:</b><br>${esc(message || "(none)").replace(/\n/g, "<br>")}</p>`,
  });
  if (result === "failed") return Response.json({ error: "Could not send" }, { status: 502 });
  return Response.json({ ok: true });
}
