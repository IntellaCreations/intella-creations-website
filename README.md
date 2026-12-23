# Intella Creations website

The studio site for Intella Creations: a single page built from the "night studio" design (Create · Grow · Build).

Built with Next.js 16 (App Router) and plain CSS. No UI framework.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Contact form

Briefs are posted to `src/app/api/brief/route.ts`. Copy `.env.example` to `.env.local` and set `RESEND_API_KEY` to email each brief
to `BRIEF_TO_EMAIL`. Without a key, briefs are only printed in the server console.

## iLens photo quote

`/ilens-quote` is a two-step quote form. Submitting opens WhatsApp to the studio's number (`CONTACT.whatsapp` in
`src/lib/data.ts`) with the request already typed; the customer presses send. A copy is also posted to `src/app/api/quote/route.ts`
and emailed with the same settings as the contact form. Shoot types and their questions are in `src/lib/quote.ts`.

## Job system

`/jobs` is the team's private job tracker and payroll, linked from "Team login" in the footer. Admins see everything; employees see
only their own jobs and payslips, which the server enforces (`src/lib/jobs/`).

1. Copy `jobs-accounts.example.json` to `jobs-accounts.local.json` and fill in the first accounts. Git ignores this file: never commit passwords.
2. Run `npm run jobs:setup`. It creates the tables and accounts, and is safe to run again.

Without `DATABASE_URL` this uses a local database in `.data` (stop `npm run dev` before running the setup). For the live site, put the
hosted Postgres address in `.env.local`, run the setup once, and set the same `DATABASE_URL` on the hosting.

## Where things are

| What | Where |
| --- | --- |
| Clients, portfolio pieces, services, process steps, contact details | `src/lib/data.ts` |
| Design tokens and all styles | `src/app/globals.css` |
| Page sections | `src/components/` |
| Logos, work images, film | `public/assets/` |

To add a portfolio piece: put `name.webp` and a smaller `name-sm.webp` in `public/assets/work/`, then add a row to `WORK`.
To add a client: put white and colour `.webp` logos in `public/assets/clients/white|color/`, then add a row to `CLIENTS`.
