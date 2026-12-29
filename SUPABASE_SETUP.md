# Aurum Tap on harvis.dev + Supabase — setup guide

This site now builds as a **static website** (`out/` folder) for [harvis.dev](https://harvis.dev).
harvis.dev only serves static files, so the admin panel, forms, orders and payments use
**Supabase** as the backend:

| Feature | Where it runs now |
| --- | --- |
| Storefront pages (home, checkout, contact, affiliate, legal) | Static files in `out/`, hosted on harvis.dev |
| Admin sign-in | Supabase Auth (email + password) in the browser |
| Admin settings, pricing cards, offer banner, countdown | `public.site_settings` row (id = 1) in Supabase Postgres |
| Brand logo | Supabase Storage bucket `site-assets` (public) |
| Customer logos attached at checkout | Supabase Storage bucket `customer-logos` (private) |
| Checkout, Razorpay order + signature check, webhook | Supabase Edge Function `payments` |
| Affiliate applications | Database function `create_affiliate` → table `affiliates` |
| Bulk (B2B) leads | Database function `create_b2b_lead` → table `b2b_leads` |
| Orders | Table `orders` (written only by the `payments` function) |

Follow the steps in order. You need a free Supabase account and a harvis.dev account (optional for the first deploy).

---

## 1. Create the Supabase project

1. Go to <https://supabase.com/dashboard> → **New project**.
2. Name it (for example `aurum-tap`), choose a strong database password, pick the region closest to India
   (for example Mumbai / `ap-south-1`), and create it. Wait about a minute until it is ready.

## 2. Create the database tables, buckets and rules

1. In the Supabase dashboard open **SQL Editor** → **New query**.
2. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   It is safe to run again later.
3. This creates:
   - Tables: `site_settings`, `orders`, `affiliates`, `b2b_leads`
   - Row-level security policies:
     - everyone can read `site_settings` (needed by the storefront),
     - only signed-in admins can update `site_settings` and read orders / affiliates / leads,
     - visitors have **no** direct table access; forms go through two small validated database functions.
   - Storage buckets: `site-assets` (public read, admin write) and `customer-logos`
     (public upload during checkout, admin read only).
   - Realtime for `site_settings`, so open tabs refresh when you save in the admin panel.
   - The database functions `create_affiliate(...)` and `create_b2b_lead(...)`.
4. Optional check: **Database → Tables** should list the four tables, and **Storage → Buckets** should list
   `site-assets` and `customer-logos`.
   If your project blocks adding buckets from SQL, create the two buckets by hand in **Storage → New bucket**
   (`site-assets` = public, `customer-logos` = private) and run only section 6 of the SQL file again.

## 3. Create the admin user (and close public sign-ups)

1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter the owner's **email** and a strong **password**. Tick **Auto Confirm User** so the email is verified.
3. Go to **Authentication → Sign In / Providers** (wording varies by dashboard version) and turn **off**
   **Allow new users to sign up**. Any signed-in user can edit settings, so keep sign-ups disabled.
   Create more admin users here only if you want them.

You will sign in at `/admin` with this email and password.

## 4. Add the public Supabase values to the site

Open **Project Settings → API** (newer dashboards: **Project Settings → API Keys**) and copy:

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public key** (newer dashboards call it the **publishable key**) → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Create `.env.local` from `.env.example` and fill in:

```dotenv
NEXT_PUBLIC_SITE_URL=https://your-site.harvis.page
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

These `NEXT_PUBLIC_*` values are baked into the static files at **build time**, so run
`npm run build` again every time you change them. Never put the `service_role` key or Razorpay secrets here.

## 5. Deploy the payments Edge Function

The function code is in [`supabase/functions/payments/index.ts`](supabase/functions/payments/index.ts).
It holds the Razorpay secrets, validates the order again, reads the price from `site_settings`
(so prices cannot be changed in the browser) and writes to `orders`.

**Option A — Supabase CLI (recommended)**

```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>      # ref is in the dashboard URL or Project Settings → General
supabase functions deploy payments --no-verify-jwt
supabase secrets set RAZORPAY_KEY_ID=rzp_live_xxx RAZORPAY_KEY_SECRET=xxx RAZORPAY_WEBHOOK_SECRET=xxx
```

**Option B — Dashboard**

1. **Edge Functions → Deploy a new function** → name it exactly `payments` (via editor / "Via Editor").
2. Paste the full contents of `supabase/functions/payments/index.ts` and deploy.
3. In the function settings turn **Verify JWT** off (the function is called by the public checkout and
   checks the Razorpay signature itself).
4. **Edge Functions → Manage secrets** → add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.

Notes:

- Razorpay keys are optional. Without them checkout runs in **demo mode**: the order is saved in `orders`
  with status `demo`, no money is charged, and the confirmation screen says so.
- With keys set, add the webhook in **Razorpay Dashboard → Account & Settings → Webhooks**:
  - URL: `https://<your-project-ref>.supabase.co/functions/v1/payments/webhook`
  - Events: `payment.captured`, `order.paid`, `payment.failed`
  - Secret: the same value as `RAZORPAY_WEBHOOK_SECRET`.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to the function automatically by Supabase.
- If you change the function code later, deploy it again.

## 6. Build and deploy to harvis.dev

```bash
npm ci
npm run build          # static site is written to ./out
npx harvis deploy out  # uploads ./out and prints the live URL + claim link
```

- The first deploy prints a **live URL** and a private **claim link**. Open the claim link and sign in to keep
  the site on your harvis.dev account. An unclaimed site is deleted 24 hours after its last deploy.
- After you know the live URL, set `NEXT_PUBLIC_SITE_URL` to it (no trailing slash), run `npm run build` again
  and deploy again so canonical links, `sitemap.xml`, `robots.txt` and referral links use the right address.
- Re-running `npx harvis deploy out` in the same folder updates the same site.
- `npm run deploy` does the build and deploy in one step.

harvis.dev serves only the files in `out/`. Security headers (CSP, HSTS) and middleware from the old Node
server are not applied there; the database rules and the Edge Function are the security boundary now.

## 7. Test everything

1. Open `https://your-site.harvis.page/` — the storefront should load.
2. Open `/admin`, sign in with the Supabase user email and password.
3. Change the site name, a price, or the offer banner → **Save**. Open the home page (or another tab) —
   the new values appear without a rebuild.
4. Upload a brand logo in **Brand & logo** → it appears in the navbar and footer.
5. Submit the bulk quote form on the home page → check **Table Editor → b2b_leads**.
6. Submit the affiliate form on `/affiliate` → check **Table Editor → affiliates**; a referral code is created.
7. Checkout: fill the form. In demo mode (no Razorpay keys) the order is saved as `demo` in `orders`.
   With Razorpay keys, pay with Razorpay test mode and confirm the order becomes `paid`.

## Where to see your data

Supabase **Table Editor** shows everything. **Project Settings → API** holds the keys you put in `.env.local`.

| Table | What it holds |
| --- | --- |
| `site_settings` | One row (`id = 1`). `data` JSON = website name, contact details, offer banner, pricing cards, logo info |
| `orders` | Checkout orders: customer, card print details, amount, Razorpay ids, status (`payment_pending`, `demo`, `paid`, `payment_failed`) |
| `affiliates` | Partner applications with referral codes and payout details |
| `b2b_leads` | Bulk quote requests (25+ cards) |
| Storage `site-assets` | Uploaded brand logo |
| Storage `customer-logos` | Logos uploaded by customers at checkout (private) |

## Common problems

| Problem | Fix |
| --- | --- |
| `/admin` says "Admin sign-in is not set up in this build" | `.env.local` is missing the two `NEXT_PUBLIC_SUPABASE_*` values, or you did not rebuild. Add them and run `npm run build` again. |
| "Incorrect email or password" | Use the email + password created in **Authentication → Users**. Check the user is confirmed. |
| Save shows "row-level security" or "session expired" | Run `supabase/schema.sql` again, sign in again at `/admin`, and make sure you are using an authenticated Supabase user. |
| Logo upload fails | Check the `site-assets` bucket exists and the storage policies from `schema.sql` were applied. |
| Checkout says it is not connected | `.env.local` has no Supabase values in this build, or the `payments` function is not deployed. |
| Payment opens then "could not reach the payment gateway" | Check `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` in the function secrets. |
| Old settings keep showing after a rebuild | The `site_settings` row in Supabase wins over build defaults. Edit or clear it in the Table Editor. |
| harvis deploy says too many files / too large | The export is usually well under the limits (500 files, 50 MB). Do not upload `node_modules`, `.next` or `.data` — only `out`. |
