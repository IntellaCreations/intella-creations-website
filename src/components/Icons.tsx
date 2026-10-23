// One inline SVG sprite for the whole page; everything else references it with <use href="#id" />.
export function IconSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <symbol id="mark" viewBox="0 0 214 230">
          <polygon points="90,3 60,57 125,60" fill="#1C4E9C" />
          <polygon points="90,3 155,13 125,60" fill="#A8BBD1" />
          <polygon points="125,60 155,13 208,45" fill="#1DA9EB" />
          <polygon points="125,60 208,45 170,132" fill="#45B8EF" />
          <polygon points="60,57 125,60 120,117" fill="#0B1F5C" />
          <polygon points="125,60 170,132 120,117" fill="#1A3F8A" />
          <polygon points="5,57 60,57 120,117" fill="#1DA9EB" />
          <polygon points="5,57 120,117 5,115" fill="#3DB4EE" />
          <polygon points="5,115 120,117 42,135" fill="#2BA3E3" />
          <polygon points="42,135 120,117 95,225" fill="#0A1A52" />
          <polygon points="40,195 42,135 95,225" fill="#A8BBD1" />
          <polygon points="120,117 170,132 150,170" fill="#0D2466" />
          <polygon points="170,132 208,140 150,170" fill="#1C4E9C" />
          <polygon points="120,117 150,170 95,225" fill="#081848" />
          <polygon points="150,170 180,213 95,225" fill="#0B1F5C" />
          <polygon points="150,170 208,140 180,213" fill="#071440" />
        </symbol>
        <symbol id="ic-fb" viewBox="0 0 24 24">
          <path fill="currentColor" d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
        </symbol>
        <symbol id="ic-ig" viewBox="0 0 24 24">
          <g fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
            <circle cx="12" cy="12" r="4" />
          </g>
          <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
        </symbol>
        <symbol id="ic-tt" viewBox="0 0 24 24">
          <path fill="currentColor" d="M16.6 3c.3 2.2 1.6 3.7 3.9 3.9v3.1c-1.4.1-2.7-.3-3.9-1v6c0 3.6-2.6 5.9-5.8 5.9-3.1 0-5.6-2.4-5.6-5.6 0-3.6 3.2-6.1 6.8-5.5v3.2c-1.6-.4-3.5.5-3.5 2.3 0 1.4 1 2.4 2.4 2.4 1.5 0 2.5-1 2.5-2.8V3h3.2z" />
        </symbol>
        <symbol id="arr" viewBox="0 0 24 24">
          <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
      </defs>
    </svg>
  );
}

export const Arrow = ({ className = "arr" }: { className?: string }) => (
  <svg className={className}>
    <use href="#arr" />
  </svg>
);

export const Icon = ({ id }: { id: "ic-fb" | "ic-ig" | "ic-tt" }) => (
  <svg>
    <use href={`#${id}`} />
  </svg>
);

export const Brand = () => (
  <a className="brand" href="#top" aria-label="Intella Creations home">
    <svg>
      <use href="#mark" />
    </svg>
    <span className="brand-name">
      <b>Intella</b>
      <span>Creations</span>
    </span>
  </a>
);
