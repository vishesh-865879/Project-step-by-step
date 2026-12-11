# Project Step By Step: Landing page prototype

React + Vite + Tailwind + React Router + Lucide. Installable PWA (manifest + service worker, active in production build).

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build && npm run preview

## Customise
- Colours and fonts: `tailwind.config.js`, Google Fonts link in `index.html`
- Photos: add files to `public/images/` and set paths in `src/images.js`
- Copy and numbers: `src/pages/Landing.jsx` (all sample content)
- Forms: `src/components/Sheet.jsx` (TODO: connect to a Supabase Edge Function)

## Deploy (Cloudflare Pages)
Build command `npm run build`, output directory `dist`. `public/_redirects` handles SPA routing.

---
# Backend setup (Supabase) and Admin dashboard

Admin lives at `/admin`. Roles: **admin** (everything) and **editor** (posts and media only).

1. **Create a Supabase project** (free). Copy `.env.example` to `.env` and fill in the project URL and the *publishable* (anon) key. Never use the service-role key in the frontend.
2. **Run `supabase/schema.sql`** in the SQL Editor. It creates tables, Row Level Security policies and storage buckets.
3. **Create your admin login:** Authentication > Users > Add user (tick auto-confirm). Copy the user's UUID and run:
   `insert into profiles (id, full_name, role) values ('PASTE-UUID', 'Your Name', 'admin');`
   Then turn **off** public sign-ups in Authentication settings. Even if left on, a user with no `profiles` row has no access.
4. **Deploy the form function** and set Gmail notifications (needs Supabase CLI):
   ```
   npx supabase login
   npx supabase link --project-ref YOUR-PROJECT-REF
   npx supabase functions deploy submit-form --no-verify-jwt
   npx supabase secrets set RESEND_API_KEY=re_xxx NOTIFY_EMAIL=you@gmail.com IP_SALT=any-long-random-text
   ```
   Create a free Resend account **with the same Gmail address** as NOTIFY_EMAIL. Until you verify your own domain in Resend, the default sender can only deliver to that address. To use a custom sender later, set `FROM_EMAIL`.
5. `npm install && npm run dev`, then open `/admin/login`.

## Free-tier limits to remember
- Resend free: 3,000 emails/month and 100/day. If the cap is hit, emails pause but submissions are still saved and visible in the dashboard.
- Supabase free projects pause after about a week of inactivity, and have no automatic backups: use **Export CSV** in the dashboard regularly.
- Image uploads are capped at 5 MB each to protect the storage quota.
- Public form abuse protection: hidden honeypot field, server-side validation, and 5 submissions per hour per visitor.
