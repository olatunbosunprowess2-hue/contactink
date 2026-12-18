# ContactInk

**One person. Separate lives.**

ContactInk is a global identity-separation product: keep your social life,
work life, creator life and other parts of your life in separate contact
profiles — each with its own details, visibility and controls — instead of
giving everyone the same number and the same page.

Unlike a link-in-bio page (one public page for followers), ContactInk is
about *who can reach which version of you*: share a work profile with
clients, a social profile with friends, a creator profile with your
audience, and change or switch off any of them without touching the others.

## Features

- **Multiple identity profiles** — work, personal, creator and more, each
  with its own slug, theme and contact blocks
- **QR / link sharing** — share one profile at a time, no app needed to view
- **Privacy controls** — approval-required profiles ("Velvet Rope"),
  business hours, and Panic Mode to hide everything instantly
- **Content blocks** — phone, email, WhatsApp, socials, links, files, payment
- **Saved directory** — keep contacts you scan, with notes and tags
- **Card studio** — design a shareable digital card for each identity

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4, Framer Motion, Lucide icons
- Supabase (Postgres + Auth + Row Level Security) — see `supabase/schema.sql`
- QR generation (`qrcode.react`), card export (`html-to-image`)

## Getting started

```bash
npm install
cp .env.example .env.local   # add your Supabase URL + anon key
npm run dev
```

Open http://localhost:3000.

Supabase setup: create a project, run `supabase/schema.sql` in the SQL
editor, and put `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
in `.env.local`. Row Level Security is enabled on every table; public access
is limited to active, public profiles and their visible blocks. User records
(including emails) are never publicly readable.

## Screenshots

<!-- TODO: add screenshots — landing, dashboard, profile editor, public profile, card studio -->
_Screenshots coming soon._

## Status

Portfolio / in-development project by Kehinde Olatunbosun
(Prowess AI Studio). Product direction and plan: see `NEW_PLAN.md`.

Known limits in this pass: parts of the app state still use local storage
while the Supabase data layer is completed, and some privacy controls are
UI-level until enforced server-side. Security policies in the schema are
written to fail closed (private by default).
