# Sleep Better — Deployment Guide

This guide gets your app live on Vercel with Supabase + Stripe in about 30 minutes.

---

## Step 1 — Create a Supabase project

1. Go to https://supabase.com and sign up (free)
2. Click **New project** → choose a name like `sleep-better` → set a database password → pick a region close to your users
3. Wait ~2 minutes for the project to spin up
4. Go to **Settings → API** and copy:
   - **Project URL** → paste as `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → paste as `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** (secret!) → paste as `SUPABASE_SERVICE_ROLE_KEY`
5. Go to **SQL Editor** and paste + run the contents of `supabase-schema.sql`

---

## Step 2 — Create a Stripe account and product

1. Go to https://stripe.com and sign up (free)
2. Go to **Developers → API keys** and copy:
   - **Publishable key** → paste as `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - **Secret key** → paste as `STRIPE_SECRET_KEY`
3. Go to **Products → Add product**:
   - Name: `Sleep Better Pro`
   - Price: `€9.99` → One-time → Currency: EUR
   - Click **Save product**
   - Copy the **Price ID** (starts with `price_`) → paste as `STRIPE_PRO_PRICE_ID`

---

## Step 3 — Deploy to Vercel

1. Go to https://vercel.com and sign up (free, link your GitHub account)
2. Push this folder to a GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   gh repo create sleep-better --public --push
   ```
3. In Vercel, click **Add New Project** → import the GitHub repo
4. Under **Environment Variables**, add all 8 variables from `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_PRO_PRICE_ID`
   - `STRIPE_WEBHOOK_SECRET` (fill in after next step)
   - `NEXT_PUBLIC_APP_URL` → your Vercel URL e.g. `https://sleep-better.vercel.app`
   - `NEXT_PUBLIC_AMAZON_AFFILIATE_TAG` → your Amazon Associates tag
5. Click **Deploy**. Your app is live!

---

## Step 4 — Set up the Stripe webhook

1. In Stripe → **Developers → Webhooks → Add endpoint**
2. Endpoint URL: `https://YOUR-VERCEL-URL.vercel.app/api/webhook`
3. Events to listen for: `checkout.session.completed`
4. Click **Add endpoint** → copy the **Signing secret** (starts with `whsec_`)
5. Paste it as `STRIPE_WEBHOOK_SECRET` in your Vercel environment variables
6. Redeploy (Vercel → Deployments → Redeploy)

---

## Step 5 — Configure Supabase Auth

1. In Supabase → **Authentication → URL Configuration**:
   - **Site URL**: `https://YOUR-VERCEL-URL.vercel.app`
   - **Redirect URLs**: add `https://YOUR-VERCEL-URL.vercel.app/api/auth/callback`
2. This allows the magic link and email confirmation flows to work

---

## Step 6 — Get your Amazon Associates tag

1. Go to https://affiliate-program.amazon.com and sign up
2. Once approved, your tag looks like `yourname-20`
3. Replace `YOUR-TAG-20` in `NEXT_PUBLIC_AMAZON_AFFILIATE_TAG` with your real tag
4. All "Buy on Amazon" buttons in the app will now earn you commission

---

## Step 7 — Buy a domain (optional)

Good domain registrars:
- **Namecheap** (~€10/year for .com)
- **Cloudflare Registrar** (at cost, no markup)
- **Google Domains** via Squarespace

Then in Vercel → your project → **Settings → Domains** → add your domain.

---

## Test the payment flow

Use Stripe test card: `4242 4242 4242 4242` · any future date · any CVC

Stripe will send a webhook → your app marks the result as Pro → Pro content unlocks.

---

## Quick local development

```bash
# Install dependencies
npm install

# Copy and fill in env vars
cp .env.local.example .env.local  # edit with your real values

# Run locally
npm run dev
# → http://localhost:3000
```

For local Stripe webhooks, use the Stripe CLI:
```bash
stripe listen --forward-to localhost:3000/api/webhook
```
