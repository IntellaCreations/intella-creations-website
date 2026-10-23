"use client";

import { useEffect, useRef, useState } from "react";
import { CONTACT, SOCIALS } from "@/lib/data";
import { hasFinePointer } from "@/lib/motion";
import { Arrow, Brand, Icon } from "./Icons";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [menu, setMenu] = useState(false);
  const mmRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 10);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        setMega(false);
      }
    };
    const onDocClick = (e: MouseEvent) => {
      if (!mmRef.current?.contains(e.target as Node)) setMega(false);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("keydown", onKey);
    document.addEventListener("click", onDocClick);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("keydown", onKey);
      document.removeEventListener("click", onDocClick);
    };
  }, []);

  // the mobile menu animates off a body class, as in the design
  useEffect(() => {
    document.body.classList.toggle("menu-open", menu);
  }, [menu]);

  const hoverOpen = () => {
    if (!hasFinePointer()) return;
    clearTimeout(closeTimer.current);
    setMega(true);
  };
  const hoverClose = () => {
    if (!hasFinePointer()) return;
    closeTimer.current = setTimeout(() => setMega(false), 180);
  };
  const closeMenu = () => setMenu(false);
  const closeMega = () => setMega(false);

  return (
    <>
      <header className={`hdr${scrolled ? " scrolled" : ""}`} id="top">
        <div className="wrap hdr-in">
          <Brand />
          <nav className="nav" aria-label="Main">
            <div className={`mm${mega ? " open" : ""}`} ref={mmRef} onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
              <button
                type="button"
                aria-expanded={mega}
                aria-controls="mega"
                onClick={() => setMega(hasFinePointer() ? true : !mega)}
              >
                Services{" "}
                <svg viewBox="0 0 12 12">
                  <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </button>
              <div className="mega" id="mega" onClick={(e) => (e.target as Element).closest("a") && closeMega()}>
                <div className="mega-col" style={{ "--c": "var(--sky)" } as React.CSSProperties}>
                  <h4><i></i>Create</h4>
                  <p>Photos, films and content people stop for.</p>
                  <a href="#ilens">Photography <span className="by">by iLens</span></a>
                  <a href="#services">Videography</a>
                  <a href="#services">Content Creation</a>
                  <a href="#services">AI Content Creation</a>
                  <a href="#services">Graphic Design &amp; Video Editing</a>
                </div>
                <div className="mega-col" style={{ "--c": "var(--ice)" } as React.CSSProperties}>
                  <h4><i></i>Grow</h4>
                  <p>Campaigns that turn attention into customers.</p>
                  <a href="#services">Social Media Marketing</a>
                  <a href="#services">Influencer Marketing</a>
                </div>
                <div className="mega-col" style={{ "--c": "var(--mist)" } as React.CSSProperties}>
                  <h4><i></i>Build</h4>
                  <p>Websites, software and systems that run your business.</p>
                  <a href="#services">Web Development</a>
                  <a href="#services">Software Development</a>
                  <a href="#services">CRM / POS Systems</a>
                </div>
              </div>
            </div>
            <a href="#work">Work</a>
            <a href="#process">About</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="btn btn-primary mag" href="#contact">
            Start a project <Arrow />
          </a>
          <button
            className="burger"
            type="button"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            aria-controls="mnav"
            onClick={() => setMenu(!menu)}
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      <nav className="mnav" id="mnav" aria-label="Mobile" onClick={(e) => (e.target as Element).closest("a[href^='#']") && closeMenu()}>
        <a href="#services">Services</a>
        <div className="msub">
          <a href="#ilens">iLens Photography</a>
          <a href="#services">Videography</a>
          <a href="#services">Social Media</a>
          <a href="#services">AI Content</a>
          <a href="#services">Web &amp; Software</a>
          <a href="#services">CRM / POS</a>
        </div>
        <a href="#work">Work</a>
        <a href="#process">About</a>
        <a href="#contact">Contact</a>
        <div className="mfoot">
          <span>{CONTACT.phone}</span>
          <span>{CONTACT.email}</span>
          <div className="socials" style={{ marginTop: 10 }}>
            <a className="soc icon" href={SOCIALS.instagram} target="_blank" rel="noopener" aria-label="Instagram"><Icon id="ic-ig" /></a>
            <a className="soc icon" href={SOCIALS.facebook} target="_blank" rel="noopener" aria-label="Facebook"><Icon id="ic-fb" /></a>
            <a className="soc icon" href={SOCIALS.tiktok} target="_blank" rel="noopener" aria-label="TikTok"><Icon id="ic-tt" /></a>
          </div>
        </div>
      </nav>
    </>
  );
}
