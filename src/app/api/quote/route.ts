import { clip, esc, sendToStudio } from "@/lib/email";
import { emailOk, SHOOTS, telOk } from "@/lib/quote";

/* Email copy of the photography quote requests from /ilens-quote, which reach the studio through WhatsApp. The page sends its answers as ordered [question, answer] rows,
   and the email lists them in the same layout as the summary the customer sees. */

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // honeypot filled in: pretend it worked so the bot moves on
  if (clip(body.website, 200)) return Response.json({ ok: true });

  const ref = clip(body.ref, 20);
  const name = clip(body.name, 120);
  const email = clip(body.email, 160);
  const phone = clip(body.phone, 60);
  const shoot = SHOOTS.find((s) => s.id === body.shoot);
  const rows = (Array.isArray(body.rows) ? body.rows : [])
    .slice(0, 40)
    .filter(Array.isArray)
    .map((r) => [clip(r[0], 200), clip(r[1], 4000)])
    .filter(([q, a]) => q && a);
  if (!/^IL-[A-Z0-9]{5}$/.test(ref) || !name || !emailOk(email) || !telOk(phone) || !shoot || !rows.length) {
    return Response.json({ error: "Missing or invalid details" }, { status: 422 });
  }

  const cell = "padding:9px 12px;border-bottom:1px solid #dde5ef;text-align:left;vertical-align:top";
  const result = await sendToStudio({
    tag: "quote",
    subject: `iLens quote request ${ref} from ${name}`,
    replyTo: email,
    log: { ref, rows },
    html: `
    <h2>iLens quote request ${ref}</h2>
    <table style="border-collapse:collapse">${rows
      .map(([q, a]) => `<tr><th style="${cell}">${esc(q)}</th><td style="${cell}">${esc(a).replace(/\n/g, "<br>")}</td></tr>`)
      .join("")}</table>`,
  });
  if (result === "failed") return Response.json({ error: "Could not send" }, { status: 502 });
  return Response.json({ ok: true });
}
