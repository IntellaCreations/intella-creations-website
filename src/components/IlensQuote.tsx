"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CONTACT } from "@/lib/data";
import { prefersReducedMotion } from "@/lib/motion";
import { BUDGETS, DRONE_EXTRA, emailOk, EXTRAS, type Question, type Shoot, SHOOTS, SOURCES, telOk } from "@/lib/quote";
import s from "./IlensQuote.module.css";
import { QuoteIcon, QuoteSprite } from "./QuoteIcons";

// pill groups hold string[], quantities hold { area: count }, everything else is a string
type Answer = string | string[] | Record<string, string>;
type Answers = Record<string, Answer>;
type Row = [string, string];
type Result = { ref: string; rows: Row[]; link: string; name: string };

const isShort = (q: Question) => q.type === "text" || q.type === "number" || q.type === "select";
const clampQty = (v: string | number) => String(Math.min(99, Math.max(1, Math.trunc(Number(v)) || 1)));

/** Short fields pair up into rows, in their listed order; exactly three in one shoot share a row of three. */
function layout(questions: Question[]) {
  const perRow = questions.filter(isShort).length === 3 ? 3 : 2;
  const rows: Question[][] = [];
  let open = false;
  for (const q of questions) {
    if (isShort(q) && open && rows[rows.length - 1].length < perRow) rows[rows.length - 1].push(q);
    else rows.push([q]);
    open = isShort(q);
  }
  return rows;
}

const answered = (a: Answer | undefined) =>
  typeof a === "string" ? !!a.trim() : Array.isArray(a) ? a.length > 0 : !!a && Object.keys(a).length > 0;

const asText = (a: Answer) =>
  typeof a === "string"
    ? a.trim()
    : Array.isArray(a)
      ? a.join(", ")
      : Object.entries(a).map(([area, n]) => `${area} × ${clampQty(n)}`).join("\n");

/** A chat with the studio, with the whole request already typed in. The customer only has to press send. */
function whatsappLink(ref: string, rows: Row[]) {
  const lines = rows.map(([q, a]) => `*${q.slice(q.indexOf(": ") + 1).trim()}*${a.includes("\n") ? "\n" : " "}${a}`);
  return `${CONTACT.whatsapp}?text=${encodeURIComponent([`*iLens quote request ${ref}*`, "", ...lines].join("\n"))}`;
}

/** Navigating away keeps this page's state, so a half-filled brief survives. A finished one starts over. */
export function IlensQuote() {
  const [run, setRun] = useState(0);
  const finished = useRef(false);
  useLayoutEffect(
    () => () => {
      if (!finished.current) return;
      finished.current = false;
      setRun((r) => r + 1);
    },
    [],
  );
  return <QuoteFlow key={run} onFinish={() => (finished.current = true)} />;
}

function QuoteFlow({ onFinish }: { onFinish: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [shoot, setShoot] = useState<Shoot | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<"idle" | "invalid">("idle");
  const [result, setResult] = useState<Result | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // on every step change: back to the top, and move focus to the new step's heading
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    headRef.current?.focus({ preventScroll: true });
  }, [step]);

  const go = (n: 1 | 2 | 3) => {
    moved.current = true;
    setStep(n);
  };

  const set = (id: string, value: Answer) => {
    setAnswers((a) => ({ ...a, [id]: value }));
    setErrors((e) => {
      if (!e.has(id)) return e;
      const n = new Set(e);
      n.delete(id);
      return n;
    });
  };
  const text = (id: string) => (typeof answers[id] === "string" ? (answers[id] as string) : "");
  const list = (id: string) => (Array.isArray(answers[id]) ? (answers[id] as string[]) : []);

  // the property form asks about drones itself
  const extras = shoot?.id === "hotel" ? EXTRAS.filter((x) => x !== DRONE_EXTRA) : EXTRAS;
  const qid = (q: Question) => `${shoot!.id}-${q.id}`;

  function invalidFields() {
    const bad = new Set<string>();
    if (!text("name").trim()) bad.add("name");
    if (!emailOk(text("email").trim())) bad.add("email");
    if (!telOk(text("phone"))) bad.add("phone");
    shoot!.questions.forEach((q) => q.required && !answered(answers[qid(q)]) && bad.add(qid(q)));
    if (!text("budget")) bad.add("budget");
    if (!text("more").trim()) bad.add("more");
    return bad;
  }

  function collect(): Row[] {
    const rows: [string, Answer | undefined][] = [
      ["Shoot type", shoot!.name],
      ["Full name", answers.name],
      ["Email", answers.email],
      ["Phone", answers.phone],
      ["Business", answers.company],
      ...shoot!.questions.map((q): [string, Answer | undefined] => [`${shoot!.name}: ${q.label}`, answers[qid(q)]]),
      ["Preferred date", answers.date],
      ["Budget", answers.budget],
      ["Extras", list("extras").filter((x) => extras.includes(x))],
      ["Additional details", answers.more],
      ["Heard from", answers.source],
    ];
    return rows.flatMap(([q, a]): Row[] => (a !== undefined && answered(a) ? [[q, asText(a)]] : []));
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const website = String(new FormData(e.currentTarget).get("website") ?? ""); // honeypot
    const bad = invalidFields();
    setErrors(bad);
    if (bad.size) {
      setStatus("invalid");
      const first = [...formRef.current!.querySelectorAll<HTMLElement>("[data-field]")].find((f) => bad.has(f.dataset.field!));
      first?.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
      first?.querySelector<HTMLElement>("input,select,textarea")?.focus({ preventScroll: true });
      return;
    }
    const rows = collect();
    const name = text("name").trim();
    const ref = "IL-" + Date.now().toString(36).slice(-5).toUpperCase();
    const link = whatsappLink(ref, rows);
    // opened before anything async, or browsers block it as a pop-up; the last page has the same link as a button
    window.open(link, "_blank", "noopener");
    // the studio's email copy goes out in the background: WhatsApp is the main route, so a failure here must not stop the customer
    fetch("/api/quote", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref, name, email: text("email"), phone: text("phone"), shoot: shoot!.id, rows, website }),
    }).catch(() => {});
    setStatus("idle");
    setResult({ ref, rows, link, name: name.split(" ")[0] });
    onFinish();
    go(3);
  }

  const field = (id: string) => ({ className: `${s.f}${errors.has(id) ? ` ${s.err}` : ""}`, "data-field": id });
  const control = (id: string) => ({
    id: `q-${id}`,
    value: text(id),
    "aria-invalid": errors.has(id) || undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => set(id, e.target.value),
  });

  function renderQuestion(q: Question) {
    const id = qid(q);
    const label = <>{q.label}{q.required && <> <em>*</em></>}</>;
    const hint = q.hint && <span className={s.hint}>{q.hint}</span>;

    if (q.type === "seg") {
      return (
        <fieldset key={id} {...field(id)}>
          <legend>{label}</legend>
          {hint}
          <Pills
            name={id}
            options={q.options!}
            multi={q.multi}
            value={q.multi ? list(id) : [text(id)]}
            onChange={(v) => set(id, q.multi ? v : v[0])}
          />
          <span className={s.msg}>Please choose an option.</span>
        </fieldset>
      );
    }
    if (q.type === "areas") {
      return (
        <fieldset key={id} {...field(id)}>
          <legend>{label}</legend>
          {hint}
          <Areas options={q.options!} value={(answers[id] as Record<string, string>) ?? {}} onChange={(v) => set(id, v)} />
          <span className={s.msg}>Please tick at least one area.</span>
        </fieldset>
      );
    }
    return (
      <div key={id} {...field(id)}>
        <label htmlFor={`q-${id}`}>{label}</label>
        {q.type === "select" ? (
          <Select {...control(id)} options={q.options!} />
        ) : q.type === "textarea" ? (
          <textarea {...control(id)} placeholder={q.placeholder} maxLength={600} style={{ minHeight: 80 }} />
        ) : (
          <input
            {...control(id)}
            type={q.type}
            placeholder={q.placeholder}
            {...(q.type === "number" && { inputMode: "numeric" as const, min: 1 })}
          />
        )}
        {hint}
        <span className={s.msg}>{q.type === "select" ? "Please choose an option." : "Please fill this in."}</span>
      </div>
    );
  }

  return (
    <div className={s.root}>
      <QuoteSprite />
      <header className={s.hdr}>
        <div className={`${s.wrap} ${s["hdr-in"]}`}>
          <Link className={s.brand} href="/#ilens" aria-label="iLens by Intella Creations">
            <img src="/assets/ilens-white.webp" alt="iLens" />
            <span className={s.x}></span>
            <small>Photography arm of<br />Intella Creations</small>
          </Link>
          <Link className={s.back} href="/#ilens">
            <QuoteIcon id="i-arr" flip />Back to site
          </Link>
        </div>
      </header>

      <main className={s.wrap}>
        {step !== 3 && (
          <section className={s.intro}>
            <span className={s.mono}>iLens · Photography quote</span>
            <h1>Get a <span>quote</span></h1>
            <p>Tell us about your shoot and we will send you a custom quote, usually within one working day.</p>
            <div className={s.stepper} role="group" aria-label="Progress">
              <div className={`${s.st} ${step === 1 ? s.on : s.done}`} aria-current={step === 1 ? "step" : undefined}>
                <i>1</i>Choose your shoot
              </div>
              <div className={s["st-line"]} style={{ "--p": step > 1 ? 1 : 0 } as React.CSSProperties}></div>
              <div className={`${s.st}${step === 2 ? ` ${s.on}` : ""}`} aria-current={step === 2 ? "step" : undefined}>
                <i>2</i>Your details
              </div>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className={s.step} aria-labelledby="s1h">
            <div className={s["step-h"]}>
              <h2 id="s1h" ref={headRef} tabIndex={-1}>What would you like photographed?</h2>
              <span className={s.mono}>Pick one</span>
            </div>
            <div className={s.cats} role="group" aria-labelledby="s1h">
              {SHOOTS.map((c) => (
                <button key={c.id} className={s.cat} type="button" aria-pressed={shoot?.id === c.id} onClick={() => setShoot(c)}>
                  <span className={s.ic}><QuoteIcon id={c.icon} /></span>
                  <b>{c.name}</b>
                  <span className={s.d}>{c.line}</span>
                  <span className={s.eg}>{c.examples}</span>
                  <span className={s.tick} aria-hidden="true"><QuoteIcon id="i-check" /></span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 2 && shoot && (
          <section className={s.step} aria-labelledby="s2h">
            <div className={s["step-h"]}>
              <h2 id="s2h" ref={headRef} tabIndex={-1}>Tell us about the shoot</h2>
              <span className={s.mono}><em style={{ color: "var(--sky)", fontStyle: "normal" }}>*</em> Required</span>
            </div>
            <form ref={formRef} onSubmit={submit} noValidate>
              <div className={s["form-grid"]}>
                <div className={s["form-main"]}>
                  {status === "invalid" && errors.size > 0 && (
                    <div className={s["err-sum"]} role="alert">Please fill in the highlighted fields.</div>
                  )}

                  <div className={s.panel}>
                    <PanelHead icon="i-user" kicker="About you" title="Contact information" />
                    <div {...field("name")}>
                      <label htmlFor="q-name">Full name <em>*</em></label>
                      <input {...control("name")} autoComplete="name" placeholder="Nimal Perera" />
                      <span className={s.msg}>Please enter your name.</span>
                    </div>
                    <div className={s.row}>
                      <div {...field("email")}>
                        <label htmlFor="q-email">Email address <em>*</em></label>
                        <input {...control("email")} type="email" autoComplete="email" placeholder="you@company.lk" />
                        <span className={s.msg}>Please enter a valid email address.</span>
                      </div>
                      <div {...field("phone")}>
                        <label htmlFor="q-phone">Phone or WhatsApp <em>*</em></label>
                        <input {...control("phone")} type="tel" autoComplete="tel" placeholder="+94 77 123 4567" />
                        <span className={s.msg}>Please enter a phone number we can reach you on.</span>
                      </div>
                    </div>
                    <div {...field("company")}>
                      <label htmlFor="q-company">Business or brand name</label>
                      <input {...control("company")} autoComplete="organization" placeholder="Optional" />
                    </div>
                  </div>

                  <div className={s.panel}>
                    <PanelHead icon={shoot.icon} kicker="Shoot details" title={shoot.name} />
                    {layout(shoot.questions).map((row) =>
                      row.length === 1 ? (
                        renderQuestion(row[0])
                      ) : (
                        <div key={row[0].id} className={`${s.row}${row.length === 3 ? ` ${s.three}` : ""}`}>
                          {row.map(renderQuestion)}
                        </div>
                      ),
                    )}
                  </div>

                  <div className={s.panel}>
                    <PanelHead icon="i-cal" kicker="Planning" title="Date, budget and extras" />
                    <div className={s.row}>
                      <div {...field("date")}>
                        <label htmlFor="q-date">Preferred shoot date</label>
                        <input {...control("date")} type="date" />
                        <span className={s.hint}>Leave empty if you are flexible.</span>
                      </div>
                      <div {...field("budget")}>
                        <label htmlFor="q-budget">Budget range <em>*</em></label>
                        <Select {...control("budget")} empty="Choose a range" options={BUDGETS} />
                        <span className={s.msg}>Please choose a budget range, or &quot;Not sure yet&quot;.</span>
                      </div>
                    </div>
                    <fieldset {...field("extras")}>
                      <legend>Do you also need</legend>
                      <Pills name="extras" multi options={extras} value={list("extras")} onChange={(v) => set("extras", v)} />
                    </fieldset>
                    <div {...field("more")}>
                      <label htmlFor="q-more">Anything else we should know? <em>*</em></label>
                      <textarea
                        {...control("more")}
                        maxLength={1500}
                        placeholder="What is the shoot for, where will the photos be used, any reference images or deadlines..."
                      />
                      <span className={s.msg}>Please add a short description of what you need.</span>
                    </div>
                    <div {...field("source")}>
                      <label htmlFor="q-source">How did you hear about us?</label>
                      <Select {...control("source")} options={SOURCES} />
                    </div>
                  </div>

                  {/* honeypot: hidden from people, bots fill it in */}
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr" aria-hidden="true" />

                  <div className={s.actions}>
                    <button className={`${s.btn} ${s["btn-g"]}`} type="button" onClick={() => go(1)}>
                      <QuoteIcon id="i-arr" flip />Back
                    </button>
                    <button className={`${s.btn} ${s["btn-p"]}`} type="submit">
                      Send on WhatsApp <QuoteIcon id="i-arr" className={s.arr} />
                    </button>
                  </div>
                </div>

                <aside className={s.aside}>
                  <div className={s.sum}>
                    <span className={s.mono}>Your shoot</span>
                    <h3>{shoot.name}</h3>
                    <ul>
                      <li><i><QuoteIcon id={shoot.icon} /></i>{shoot.name}</li>
                    </ul>
                    <button className={s.edit} type="button" onClick={() => go(1)}>Change selection</button>
                  </div>
                  <div className={s.next}>
                    <span className={s.mono}>What happens next</span>
                    <ol>
                      <li><span><b>We review your brief</b> and may call or WhatsApp you with a few questions.</span></li>
                      <li><span><b>You get a custom quote</b> by email, usually within one working day.</span></li>
                      <li><span><b>We lock in a date</b> and plan the shoot with you.</span></li>
                    </ol>
                  </div>
                </aside>
              </div>
            </form>
          </section>
        )}

        {step === 3 && result && (
          <section className={s.fin}>
            <span className={s["done-badge"]}><QuoteIcon id="i-check" /></span>
            <h2 ref={headRef} tabIndex={-1}>Almost done, <span>{result.name}</span>.</h2>
            <p>
              WhatsApp should have opened with your quote request written out. <b style={{ color: "var(--paper)" }}>Press send there</b>{" "}
              and it reaches the iLens team. We usually reply within one working day.
            </p>
            <div className={s["done-actions"]}>
              <a className={`${s.btn} ${s["btn-p"]}`} href={result.link} target="_blank" rel="noopener">
                Open WhatsApp again <QuoteIcon id="i-arr" className={s.arr} />
              </a>
              <Link className={`${s.btn} ${s["btn-g"]}`} href="/">Back to Intella Creations</Link>
            </div>
            <span className={s.ref}>Reference {result.ref}</span>
            <dl className={s.recap}>
              {result.rows.map(([q, a]) => (
                <div key={q}>
                  <dt>{q}</dt>
                  <dd>{a}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </main>

      {step === 1 && (
        <div className={s.bar}>
          <div className={`${s.wrap} ${s["bar-in"]}`}>
            <div className={s["bar-info"]} aria-live="polite">
              <b>{shoot ? shoot.name : "Nothing selected yet"}</b>
              <span>{shoot ? "Selected. Continue to add your details." : "Choose one type of shoot"}</span>
            </div>
            <button className={`${s.btn} ${s["btn-p"]}`} type="button" disabled={!shoot} onClick={() => go(2)}>
              Continue <QuoteIcon id="i-arr" className={s.arr} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PanelHead({ icon, kicker, title }: { icon: React.ComponentProps<typeof QuoteIcon>["id"]; kicker: string; title: string }) {
  return (
    <div className={s["panel-h"]}>
      <span className={s.ic}><QuoteIcon id={icon} /></span>
      <div>
        <small>{kicker}</small>
        <h3>{title}</h3>
      </div>
    </div>
  );
}

function Select({ options, empty = "Choose one", ...rest }: { options: string[]; empty?: string } & React.ComponentProps<"select">) {
  return (
    <select {...rest}>
      <option value="">{empty}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

type PillsProps = { name: string; options: string[]; multi?: boolean; value: string[]; onChange: (v: string[]) => void };

function Pills({ name, options, multi, value, onChange }: PillsProps) {
  return (
    <div className={s.seg}>
      {options.map((o) => (
        <label key={o}>
          <input
            type={multi ? "checkbox" : "radio"}
            name={name}
            checked={value.includes(o)}
            onChange={(e) => onChange(!multi ? [o] : e.target.checked ? [...value, o] : value.filter((x) => x !== o))}
          />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );
}

type AreasProps = { options: string[]; value: Record<string, string>; onChange: (v: Record<string, string>) => void };

function Areas({ options, value, onChange }: AreasProps) {
  const setQty = (area: string, n: string) => onChange({ ...value, [area]: n });
  const toggle = (area: string, on: boolean) => {
    // rebuilt from `options` so the summary keeps the listed order
    onChange(Object.fromEntries(options.flatMap((o) => (o === area ? (on ? [[o, "1"]] : []) : o in value ? [[o, value[o]]] : []))));
  };
  return (
    <div className={s.areas}>
      {options.map((o) => {
        const on = o in value;
        const n = value[o] ?? "1";
        return (
          <div key={o} className={`${s.area}${on ? ` ${s.on}` : ""}`}>
            <label className={s["area-pick"]}>
              <input type="checkbox" checked={on} onChange={(e) => toggle(o, e.target.checked)} />
              <span className={s.box} aria-hidden="true"><QuoteIcon id="i-check" /></span>
              {o}
            </label>
            {on && (
              <div className={s.qty}>
                <span>Qty</span>
                <button type="button" aria-label={`Fewer ${o}`} onClick={() => setQty(o, clampQty(Number(n) - 1))}>−</button>
                <input
                  type="number"
                  value={n}
                  min={1}
                  max={99}
                  inputMode="numeric"
                  aria-label={`Number of ${o}`}
                  onChange={(e) => setQty(o, e.target.value)}
                  onBlur={() => setQty(o, clampQty(n))}
                />
                <button type="button" aria-label={`More ${o}`} onClick={() => setQty(o, clampQty(Number(n) + 1))}>+</button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
