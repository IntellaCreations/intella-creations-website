"use client";

import { useRef, useState } from "react";
import { CONTACT, SERVICES, SOCIALS } from "@/lib/data";
import { Arrow, Icon } from "./Icons";
import { useSite } from "./SiteProvider";

function CopyRow({ label, value, href }: { label: string; value: string; href: string }) {
  const [state, setState] = useState("Copy");
  const dd = useRef<HTMLElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("Copied");
    } catch {
      const r = document.createRange();
      r.selectNodeContents(dd.current!);
      const s = getSelection()!;
      s.removeAllRanges();
      s.addRange(r);
      setState("Selected");
    }
    setTimeout(() => setState("Copy"), 1800);
  };
  return (
    <div className="direct-row">
      <dt>{label}</dt>
      <dd ref={dd}>
        <a href={href} style={{ color: "inherit", textDecoration: "none" }}>{value}</a>
      </dd>
      <button className="copy" type="button" onClick={copy}>{state}</button>
    </div>
  );
}

type Status = "idle" | "sending" | "done" | "invalid" | "failed";

export function Contact() {
  const { picked, toggleService, clearServices } = useSite();
  const [status, setStatus] = useState<Status>("idle");
  const [who, setWho] = useState("friend");
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim();
    const contact = String(fd.get("contact") ?? "").trim();
    if (!name || !contact) {
      setStatus("invalid");
      (name ? contactRef : nameRef).current?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          services: [...picked],
          message: String(fd.get("message") ?? ""),
          website: String(fd.get("website") ?? ""), // honeypot
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setWho(name.split(" ")[0]);
      setStatus("done");
    } catch {
      setStatus("failed");
    }
  }

  function reset() {
    formRef.current?.reset();
    clearServices();
    setStatus("idle");
  }

  const tel = `tel:+94${CONTACT.phone.replace(/\D/g, "").slice(1)}`;

  return (
    <section id="contact" aria-labelledby="cta-h">
      <div className="wrap">
        <div className="cta">
          <div className="cta-left">
            <span className="eyebrow" style={{ color: "var(--paper)" }}>Start a project</span>
            <h2 id="cta-h">
              Let&apos;s weave something <em>brilliant.</em>
            </h2>
            <p>Tell us what you need. We reply within one working day with clear next steps and a rough price.</p>
            <dl className="direct">
              <CopyRow label="Call" value={CONTACT.phone} href={tel} />
              <CopyRow label="Email" value={CONTACT.email} href={`mailto:${CONTACT.email}`} />
              <div className="direct-row">
                <dt>WhatsApp</dt>
                <dd>
                  <a href={CONTACT.whatsapp} target="_blank" rel="noopener" style={{ color: "inherit" }}>Chat with us on WhatsApp</a>
                </dd>
              </div>
            </dl>
            <div className="follow">
              <span>Follow Intella Creations</span>
              <div className="socials">
                <a className="soc" href={SOCIALS.instagram} target="_blank" rel="noopener"><Icon id="ic-ig" />Instagram</a>
                <a className="soc" href={SOCIALS.facebook} target="_blank" rel="noopener"><Icon id="ic-fb" />Facebook</a>
                <a className="soc" href={SOCIALS.tiktok} target="_blank" rel="noopener"><Icon id="ic-tt" />TikTok</a>
              </div>
            </div>
          </div>

          <form className="form" ref={formRef} onSubmit={submit} noValidate>
            <div hidden={status === "done"} style={{ display: "grid", gap: 16 }}>
              <h3>Quick project brief</h3>
              <div className="field">
                <label htmlFor="f-name">Your name</label>
                <input id="f-name" ref={nameRef} name="name" autoComplete="name" required placeholder="Nimal Perera" />
              </div>
              <div className="field">
                <label htmlFor="f-mail">Email or phone</label>
                <input id="f-mail" ref={contactRef} name="contact" autoComplete="email" required placeholder="you@company.lk" />
              </div>
              <fieldset className="field">
                <legend>What do you need?</legend>
                <div className="chips">
                  {SERVICES.map((s, i) => (
                    <label key={s}>
                      <input type="checkbox" id={`svc-${i}`} checked={picked.has(s)} onChange={() => toggleService(s)} />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="field">
                <label htmlFor="f-msg">Tell us a little more</label>
                <textarea id="f-msg" name="message" placeholder="We are opening a new branch in Kandy and need a launch campaign..." />
              </div>
              {/* honeypot: hidden from people, bots fill it in */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr" aria-hidden="true" />
              {status === "invalid" && (
                <p className="err">Please add your name and an email or phone number so we can reply.</p>
              )}
              {status === "failed" && (
                <p className="err">
                  Your brief could not be sent. Please try again, or message us on{" "}
                  <a href={CONTACT.whatsapp} target="_blank" rel="noopener">WhatsApp</a>.
                </p>
              )}
              <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send brief"} <Arrow />
              </button>
            </div>
            {status === "done" && (
              <div className="form-done" role="status">
                <b>Thanks, {who}.</b>
                <p>Your brief is with us. We will reply within one working day with next steps and a rough price.</p>
                <button className="btn btn-ghost" type="button" onClick={reset}>Write another brief</button>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
