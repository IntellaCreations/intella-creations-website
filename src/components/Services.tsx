"use client";

import Link from "next/link";
import { SOCIALS } from "@/lib/data";
import { hasFinePointer, prefersReducedMotion } from "@/lib/motion";
import { Arrow, Icon } from "./Icons";
import { useSite } from "./SiteProvider";

type Pillar = {
  name: string;
  tag: string;
  service: string; // the brief chip a click pre-selects
  lead: string;
  facets: [string, string][]; // [colour, clip-path]
  items: React.ReactNode[];
};

const PILLARS: Pillar[] = [
  {
    name: "Create",
    tag: "For attention",
    service: "Photography",
    lead: "Photos, films and content that make people stop scrolling.",
    facets: [["var(--sky)", "polygon(50% 0,100% 100%,0 100%)"], ["var(--royal)", "polygon(50% 0,100% 100%,50% 70%)"]],
    items: [
      <span key="p">Photography <span className="by">by iLens</span></span>,
      "Videography",
      "Content Creation",
      "AI Content Creation",
      "Graphic Design & Video Editing",
    ],
  },
  {
    name: "Grow",
    tag: "For reach",
    service: "Social Media Marketing",
    lead: "Campaigns and creators that turn attention into customers.",
    facets: [["var(--ice)", "polygon(0 0,100% 50%,0 100%)"], ["var(--sky)", "polygon(0 0,100% 50%,40% 50%)"]],
    items: ["Social Media Marketing", "Influencer Marketing", "Campaign planning & ads", "Monthly content calendars"],
  },
  {
    name: "Build",
    tag: "For business",
    service: "Web Development",
    lead: "Websites, software and systems that keep your business running.",
    facets: [["var(--mist)", "polygon(50% 0,100% 50%,50% 100%,0 50%)"], ["var(--royal)", "polygon(50% 0,100% 50%,50% 50%)"]],
    items: ["Web Development", "Software Development", "CRM / POS Systems"],
  },
];

const tilt = (e: React.PointerEvent<HTMLAnchorElement>) => {
  if (!hasFinePointer() || prefersReducedMotion()) return;
  const p = e.currentTarget, r = p.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  p.style.setProperty("--ry", (x - 0.5) * 8 + "deg");
  p.style.setProperty("--rx", (0.5 - y) * 8 + "deg");
  p.style.setProperty("--mx", x * 100 + "%");
  p.style.setProperty("--my", y * 100 + "%");
};
const untilt = (e: React.PointerEvent<HTMLAnchorElement>) => {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
};

export function Services() {
  const { pickService } = useSite();
  return (
    <section className="sec" id="services" aria-labelledby="svc-h" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">What we do</span>
          <h2 id="svc-h" className="rv">Three crafts, one team</h2>
          <p>
            Most brands need more than one thing done well. We group our services into three parts, so you can start with one
            and add the rest when you are ready.
          </p>
        </div>
        <div className="pillars">
          {PILLARS.map((p) => (
            <a
              key={p.name}
              className="pillar rv"
              href="#contact"
              onClick={() => pickService(p.service)}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <span className="tag">{p.tag}</span>
              <div className="facet" aria-hidden="true">
                {p.facets.map(([c, clip], i) => (
                  <i key={i} style={{ "--c": c, "--clip": clip } as React.CSSProperties} />
                ))}
              </div>
              <h3>{p.name}</h3>
              <p>{p.lead}</p>
              <ul>
                {p.items.map((it, i) => (
                  <li key={i}>
                    {it} <Arrow className="" />
                  </li>
                ))}
              </ul>
            </a>
          ))}
        </div>

        <div className="ilens" id="ilens">
          <div className="vf rv" aria-hidden="true">
            <span className="corner tl"></span>
            <span className="corner tr"></span>
            <span className="corner bl"></span>
            <span className="corner br"></span>
            <span className="rec">REC</span>
            <span className="focus"></span>
            <img src="/assets/ilens-white.webp" alt="" />
            <div className="readout">
              <span>f/<b>2.8</b></span>
              <span><b>1/250</b>s</span>
              <span>ISO <b>100</b></span>
              <span><b>RAW</b></span>
            </div>
          </div>
          <div className="ilens-copy">
            <span className="eyebrow">Our photography arm</span>
            <h2 className="rv">
              Photography by <span>iLens</span>
            </h2>
            <p>
              iLens is the photography arm of Intella Creations. Every Intella photo shoot is planned and shot by the iLens team,
              then handed to our designers and editors, so your photos, posts and ads all look like one brand.
            </p>
            <div className="hero-cta">
              <Link className="btn btn-primary mag" href="/ilens-quote">
                Get a quote <Arrow />
              </Link>
              <a className="btn btn-ghost mag" href="#contact" onClick={() => pickService("Photography (iLens)")}>
                Ask a question
              </a>
            </div>
            <div className="follow">
              <span>Follow iLens</span>
              <div className="socials">
                <a className="soc" href={SOCIALS.ilensInstagram} target="_blank" rel="noopener"><Icon id="ic-ig" />@ilensbyintella</a>
                <a className="soc" href={SOCIALS.ilensFacebook} target="_blank" rel="noopener"><Icon id="ic-fb" />iLens on Facebook</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
