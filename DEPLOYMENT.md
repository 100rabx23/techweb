# Deployment & Environment Documentation

## 1. Environment Variables

Configure all variables below in your hosting provider (Vercel Project Settings, AWS Parameter Store / ECS Task Definition, or `.env.production`):

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_COMPANY_NAME` | No | Brand name displayed across site & metadata | `SerabTech` |
| `NEXT_PUBLIC_SITE_URL` | **Yes (Prod)** | Canonical HTTPS origin for Open Graph, `sitemap.xml`, and `robots.txt` | `https://serabtech.in` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No | Public contact email | `info@serabtech.in` |
| `NEXT_PUBLIC_CONTACT_PHONE` | Optional | Public phone number (omitted when blank) | `""` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional | Digits-only WhatsApp number for `wa.me` links (omitted when blank) | `""` |
| `DATABASE_URL` | **Yes (Prod)** | Standard PostgreSQL connection URI (`node-postgres`). Leave blank only for local embedded PGlite dev. | `postgresql://user:pass@host:5432/serabtech_db?sslmode=require` |
| `PGLITE_DATA_DIR` | No | Local disk directory when `DATABASE_URL` is blank | `./data/pglite` |
| `AUTH_SECRET` | **Yes (Prod)** | 32+ byte cryptographic secret for signing Admin JWT cookies (`openssl rand -base64 32`) | `(secret)` |
| `ADMIN_SEED_EMAIL` | Recommended | Initial admin email created when database is empty | `admin@serabtech.in` |
| `ADMIN_SEED_PASSWORD` | Recommended | Strong initial admin password (**rotate immediately after first login**) | `(strong-password)` |
| `ADMIN_SEED_NAME` | No | Display name for seeded admin | `Platform Administrator` |
| `SMTP_HOST` | Optional | Outbound SMTP hostname (AWS SES, Resend, Postmark, SendGrid) | `smtp.resend.com` |
| `SMTP_PORT` | Optional | Outbound SMTP port (`587` or `465`) | `587` |
| `SMTP_SECURE` | Optional | `"true"` for implicit TLS (`465`), `"false"` for STARTTLS (`587`) | `false` |
| `SMTP_USER` | Optional | SMTP username | `resend` |
| `SMTP_PASS` | Optional | SMTP password / API key | `(secret)` |
| `SMTP_FROM` | Optional | Sender address header | `SerabTech <no-reply@serabtech.in>` |
| `ENQUIRY_NOTIFY_EMAIL` | Optional | Inbox receiving new contact/quote/internship/career alerts | `info@serabtech.in` |

---

## 2. Database Setup (PostgreSQL)

The application uses `drizzle-orm` with a unified PostgreSQL schema (`src/db/schema.ts`):
- `admin_users`
- `services`
- `projects`
- `case_studies`
- `blog_posts`
- `enquiries`

On startup, `getDb()` automatically runs idempotent `CREATE TABLE IF NOT EXISTS` statements and seeds initial services, demo projects, case studies, blog posts, and the initial admin user if tables are empty.

To pre-initialize a remote PostgreSQL instance manually from CI or locally:
```bash
DATABASE_URL="postgresql://..." npm run db:seed
```

---

## 3. Hosting on GitHub + Hostinger Domain (`serabtech.in`)

> **Important:** Because this application uses Next.js App Router API routes (`/api/*`), Admin authentication (`/admin`), and PostgreSQL, it requires a **Node.js runtime** and cannot run on static-only hosting (such as GitHub Pages or Hostinger Shared PHP hosting).

### Step A: Push Code to GitHub
1. Create a new repository on [GitHub](https://github.com/new) (e.g., `serabtech-web`). Do **not** initialize it with a README/license.
2. Link your local repository and push:
   ```bash
   git remote add origin https://github.com/<your-username>/serabtech-web.git
   git push -u origin main
   ```
   Every push to `main` automatically runs tests, lint, and `next build` via `.github/workflows/ci.yml`.

### Step B: Choose Your Hosting Runtime

#### Option 1: Cloudflare Workers (Free Tier) + Hostinger Domain (`serabtech.in`) + Zoho Mail
This repository is pre-configured with `@opennextjs/cloudflare` ([`wrangler.jsonc`](./wrangler.jsonc) and [`open-next.config.ts`](./open-next.config.ts)).
1. Provision a free PostgreSQL database (e.g., **Neon** or **Supabase**) and copy `DATABASE_URL`.
2. In **Cloudflare Dashboard → Websites**, add `serabtech.in` (Free plan) and verify all **Zoho Mail** records (`MX` `mx.zoho.in` / `mx2.zoho.in` / `mx3.zoho.in`, `TXT` SPF/DKIM/Zoho verification) are imported and set to **DNS Only (grey cloud)**.
3. In **Hostinger → Domains → `serabtech.in` → DNS / Nameservers**, switch nameservers to the **2 Cloudflare nameservers**.
4. In **Cloudflare → Workers & Pages → Create → Import a repository**, select `100rabx23/techweb` (`main`):
   - **Build command:** `npm run build:cf`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
   - **Environment Variables:** add `NEXT_PUBLIC_SITE_URL=https://serabtech.in`, `NEXT_PUBLIC_CONTACT_EMAIL=info@serabtech.in`, `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, and Zoho Mail SMTP (`SMTP_HOST=smtp.zoho.in`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=info@serabtech.in`, `SMTP_PASS`, `SMTP_FROM=SerabTech <info@serabtech.in>`, `ENQUIRY_NOTIFY_EMAIL=info@serabtech.in`).
5. Under the Worker's **Settings → Domains & Routes**, add `serabtech.in` and `www.serabtech.in`.

#### Option 2: Vercel + Hostinger Domain `serabtech.in`
1. Provision a managed PostgreSQL database (e.g., **Neon**, **Supabase**, or **Vercel Postgres**).
2. Import your GitHub repository into [Vercel](https://vercel.com/new).
3. Add the required Environment Variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SITE_URL=https://serabtech.in`
   - `DATABASE_URL=postgresql://...`
   - `AUTH_SECRET=<32+ char random secret>`
   - `ADMIN_SEED_EMAIL=admin@serabtech.in`
   - `ADMIN_SEED_PASSWORD=<strong-password>`
   - Optional `SMTP_*` and `ENQUIRY_NOTIFY_EMAIL`
4. Deploy and verify `https://<your-vercel-app>.vercel.app/api/health` returns `{ "ok": true, "database": "PostgreSQL (node-postgres)" }`.
5. In **Vercel -> Project Settings -> Domains**, add `serabtech.in` and `www.serabtech.in`.
6. In **Hostinger -> Domains -> `serabtech.in` -> DNS / Nameservers**, remove conflicting `A`/`AAAA`/`CNAME` records for `@` and `www`, then add the records shown by Vercel (typically):
   - **A** record: Name `@` -> Value `76.76.21.21`
   - **CNAME** record: Name `www` -> Value `cname.vercel-dns.com`
   Vercel automatically issues and renews SSL certificates once DNS propagates.

#### Option 2: Hostinger VPS (Self-Hosted Node.js + PostgreSQL)
If you have a **Hostinger VPS** (Ubuntu/Debian with Node.js 20+ and PostgreSQL):
1. Point `serabtech.in` (`@` and `www`) `A` records in Hostinger DNS to your VPS IPv4 address.
2. Clone the GitHub repository on the VPS, create `.env.production` with the variables in Section 1, and run:
   ```bash
   npm ci
   npm run build
   NODE_ENV=production npm run start
   ```
3. Run under a process manager (e.g., `pm2`) behind an HTTPS reverse proxy (Nginx or Caddy) with `X-Forwarded-For` headers enabled for per-IP rate limiting on `/api/enquiries` and `/api/auth/login`.
