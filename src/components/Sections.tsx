import Link from "next/link";
import { CLIENTS, CONTACT, SOCIALS, TICKER, type Client } from "@/lib/data";
import { Crystal } from "./Crystal";
import { Arrow, Brand, Icon } from "./Icons";
import { Year } from "./Year";

export function Hero() {
  const faces = [
    ["#fff", "indra-traders"],
    ["#142407", "adigar-s-manor"],
    ["#fff", "80-club"],
    ["#221e1e", "batiq"],
  ];
  return (
    <section className="hero" aria-labelledby="h1">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">Weaving Digital Vision</span>
          <h1 id="h1">
            {["Create", "Grow", "Build"].map((w) => (
              <span className="w" key={w}>
                <span>
                  {w}
                  <span className="dot">.</span>
                </span>
              </span>
            ))}
          </h1>
          <p className="hero-lead">
            Intella Creations is a creative and technology studio in Sri Lanka. Photography through our iLens arm, film, social
            media, AI content, websites and business software, made by one team that knows your brand.
          </p>
          <div className="hero-cta">
            <a className="btn btn-primary mag" href="#contact">
              Start a project <Arrow />
            </a>
            <a className="btn btn-ghost mag" href="#work">
              See our work
            </a>
          </div>
          <div className="hero-proof">
            <div className="faces" aria-hidden="true">
              {faces.map(([bg, slug]) => (
                <span key={slug} style={{ backgroundColor: bg, backgroundImage: `url(/assets/clients/color/${slug}.webp)` }} />
              ))}
            </div>
            <p>
              Trusted by <b>50+ brands</b>, from car dealers to boutique hotels.
            </p>
          </div>
        </div>
        <div className="crystal-box">
          <Crystal />
          <div className="badge b1">
            <b>75+</b>
            <span>
              projects<small>delivered</small>
            </span>
          </div>
          <div className="badge b2">
            <b>10+</b>
            <span>
              services<small>under one roof</small>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {[...TICKER, ...TICKER].map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>
    </div>
  );
}

function LogoTile({ c, dupe }: { c: Client; dupe: boolean }) {
  return (
    <figure
      className="logo-tile"
      tabIndex={dupe ? -1 : 0}
      style={{ "--t": c.tint } as React.CSSProperties}
      aria-label={dupe ? undefined : c.name}
      aria-hidden={dupe || undefined}
    >
      <img className="w" src={`/assets/clients/white/${c.slug}.webp`} alt={c.name} decoding="async" />
      <div className="c" aria-hidden="true">
        <img src={`/assets/clients/color/${c.slug}.webp`} alt="" loading="lazy" decoding="async" />
      </div>
    </figure>
  );
}

export function Clients() {
  const half = Math.ceil(CLIENTS.length / 2);
  const rows = [CLIENTS.slice(0, half), CLIENTS.slice(half)];
  return (
    <section className="sec clients" aria-labelledby="clients-h">
      <div className="wrap sec-head">
        <span className="eyebrow">Clients</span>
        <h2 id="clients-h" className="rv">
          Brands we&apos;ve worked with
        </h2>
        <p>Hover over a logo to see it in its own colors.</p>
      </div>
      {rows.map((row, r) => (
        <div className={`marquee${r ? " rev" : ""}`} key={r}>
          {/* each row is rendered twice so the loop is seamless; the copy is hidden from assistive tech */}
          <div className="mq-track">
            {[...row, ...row].map((c, i) => (
              <LogoTile key={i} c={c} dupe={i >= row.length} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <Brand />
            <p className="ftr-tag">Weaving Digital Vision.</p>
            <div className="socials" style={{ marginTop: 22 }}>
              <a className="soc icon" href={SOCIALS.instagram} target="_blank" rel="noopener" aria-label="Intella Creations on Instagram"><Icon id="ic-ig" /></a>
              <a className="soc icon" href={SOCIALS.facebook} target="_blank" rel="noopener" aria-label="Intella Creations on Facebook"><Icon id="ic-fb" /></a>
              <a className="soc icon" href={SOCIALS.tiktok} target="_blank" rel="noopener" aria-label="Intella Creations on TikTok"><Icon id="ic-tt" /></a>
              <a className="soc" href={SOCIALS.ilensInstagram} target="_blank" rel="noopener"><Icon id="ic-ig" />iLens</a>
            </div>
          </div>
          <div>
            <h4>Create</h4>
            <ul>
              <li><a href="#ilens">Photography by iLens</a></li>
              <li><Link href="/ilens-quote">iLens photo quote</Link></li>
              <li><a href="#services">Videography</a></li>
              <li><a href="#services">Content Creation</a></li>
              <li><a href="#services">AI Content</a></li>
              <li><a href="#services">Design &amp; Editing</a></li>
            </ul>
          </div>
          <div>
            <h4>Grow &amp; Build</h4>
            <ul>
              <li><a href="#services">Social Media</a></li>
              <li><a href="#services">Influencer Marketing</a></li>
              <li><a href="#services">Web Development</a></li>
              <li><a href="#services">Software</a></li>
              <li><a href="#services">CRM / POS</a></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href={`tel:+94${CONTACT.phone.replace(/\D/g, "").slice(1)}`}>{CONTACT.phone}</a></li>
              <li style={{ overflowWrap: "anywhere" }}><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
              <li><a href={CONTACT.whatsapp} target="_blank" rel="noopener">WhatsApp</a></li>
              <li>Sri Lanka</li>
            </ul>
          </div>
        </div>
        <div className="ftr-big" aria-hidden="true">Intella</div>
        <div className="ftr-bottom">
          <span>© <Year fallback={2026} /> Intella Creations. All rights reserved.</span>
          <Link className="team-login" href="/jobs">Team login</Link>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}

export function MobileBar() {
  return (
    <nav className="mbar" aria-label="Quick actions">
      <a href={CONTACT.whatsapp} target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.3-4.4A9 9 0 1 1 21 12z" />
        </svg>
        WhatsApp
      </a>
      <a className="go" href="#contact">Start a project</a>
    </nav>
  );
}
