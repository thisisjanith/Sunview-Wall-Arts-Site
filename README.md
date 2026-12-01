# Sunview Wall Arts Gallery

Website, shop and admin panel for **Sunview Wall Arts Gallery**: *Art that transforms spaces.*

- **Public site:** gallery, 7 collections, artwork pages with a panel-layout & size configurator, true-scale room preview, sizes & prices with a size finder, custom art requests, cart and **ordering via WhatsApp** (no online payments).
- **Admin panel** at `/admin` (English / සිංහල): artworks with image upload, collections, sizes & prices, orders & enquiries inbox, contact details and site text, password change, backup download.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS v4 · Motion · Lenis, running on **Cloudflare Workers** with **D1** (database) and **Workers KV** (uploaded images), using Hono for the API. Everything fits in Cloudflare's free plan.

---

## Run on your computer

```bash
npm install
npm run db:local     # first time only: creates the local database with all artworks
npm run dev          # http://localhost:5173  (admin: /admin)
```

Default admin login: `admin@sunview.lk` / `sunview-admin` (the panel asks you to change it).
The local database and images live in `.wrangler/` (not uploaded to GitHub).

---

## Put it online with Cloudflare

You need a free Cloudflare account (https://dash.cloudflare.com/sign-up). Run these in the project folder.

**1. Log in to Cloudflare** (opens your browser)
```bash
npx wrangler login
```

**2. Create the database**
```bash
npx wrangler d1 create sunview
```
Copy the `database_id` it prints into `wrangler.jsonc`, replacing `REPLACE_WITH_YOUR_D1_DATABASE_ID`.

**3. Create the image storage**
```bash
npx wrangler kv namespace create IMAGES
```
Copy the `id` it prints into `wrangler.jsonc`, replacing `REPLACE_WITH_YOUR_KV_NAMESPACE_ID`.

**4. Load the tables and starting content into the online database**
```bash
npm run db:remote
```

**5. Publish the website**
```bash
npm run deploy
```
Wrangler prints your live address, e.g. `https://sunview-wall-arts.<your-name>.workers.dev`.

**6. Set your own admin login** (do this before signing in for the first time)
```bash
npx wrangler secret put ADMIN_EMAIL       # e.g. sunviewadvertising@gmail.com
npx wrangler secret put ADMIN_PASSWORD    # at least 8 characters
```
Then open `/admin` on your live site and sign in. (If you skip this step, the login is `admin@sunview.lk` / `sunview-admin` and you'll be asked to change it.)

**7. Save the IDs to GitHub** (they are not secret)
```bash
git add wrangler.jsonc
git commit -m "Add Cloudflare resource IDs"
git push
```

### Optional: deploy automatically on every GitHub push
Cloudflare dashboard → **Workers & Pages** → `sunview-wall-arts` → **Settings → Build** → **Connect** your GitHub repo.
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

### Optional: your own domain (e.g. sunview.lk)
Add the domain to Cloudflare (**Websites → Add a domain**, then change your domain's nameservers at your registrar to the two Cloudflare gives you).
Then **Workers & Pages** → `sunview-wall-arts` → **Settings → Domains & Routes → Add → Custom domain**.
Finally add a variable so share links use it: **Settings → Variables and Secrets → Add** → `SITE_URL` = `https://sunview.lk`.

### Updating the site later
Change the code, then `npm run deploy` (or just push to GitHub if auto-deploy is connected).
Artworks, prices and settings are edited in the admin panel and never need a deploy.

---

## Project structure

```
worker/            Cloudflare Worker: API (Hono), admin login, image storage, share tags
migrations/        Database tables (0001) and starting content (0002)
db/seed.mjs        Starting content; regenerate 0002 with `npm run db:seed-sql`
src/               React front end
  pages/           public pages
  admin/           admin panel (+ i18n.tsx with the Sinhala translations)
public/art/        artwork images (made by scripts/prepare-images.mjs)
public/brand/      logo, hero and share images
wrangler.jsonc     Cloudflare configuration
```

Developed by [Tappyly Technologies](https://tappyly.com).
