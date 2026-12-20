# My Little Dream (`mylittledream.in`)

Two **completely separate** web applications connected to one synced API (`siteground-api/` on SiteGround, or `local-api-server.mjs` during localhost testing):

1. **Main User Website (root `/`):** `mylittledream.in` — contains **zero** admin routes, **zero** admin links, **zero** admin code, and **zero** passwords.
2. **Separate Admin Panel Website (`admin-panel/`):** `admin.mylittledream.in` (or separate Netlify site) — password-protected backend to edit products, detailed product pages, categories, texts, Cloudinary images, UPI QR, and customer order **tracking statuses**.

---

## Key Features

### Main Website (`/`)
- **Home Page (`/`)** — Pastel light yellow buttercream theme (`#FDF8E7`), blush/sage/lavender accents, Lenis smooth scroll, clean navbar (`Home`, `Bestsellers`, `About Us`, `Track Order`, `Bag` — no categories in navbar), categories integrated directly into the homescreen products list with pastel badges & filter tabs.
- **Categories & Bestsellers (`/category/:slug`, `/bestsellers`)** — Dynamic sortable pages.
- **Product Detail Page (`/product/:slug`)** — 4-slot gallery, swatches, quantity stepper, Add to Bag / Buy Now, WhatsApp inquiry, hairline specs, Pair It With, FAQs, sticky mobile buy bar.
- **Sliding Cart Drawer** — Free-shipping progress bar, steppers, remove, upsell.
- **Pan-India Checkout (`/checkout`)** — **Scan UPI QR** (QR slot, UPI ID copy, deep link, UTR input, optional screenshot upload) & **Cash on Delivery (COD)**. Generates a **unique Order ID** (`MLD-2026-XXXXXX`) for every order.
- **Track Order (`/track-order`)** — Requires **all 3** to match: **Order ID + 10-digit Mobile Number + Email Address**. Shows a live 5-step progress timeline, courier/AWB details, tracking link, and public studio update message. Never exposes private admin notes, screenshots, or passwords.

### Separate Admin Panel (`admin-panel/`)
- **Orders & Track Status** — Search by Order ID/name/phone/email, verify UPI payments, update live **Track Order Status** (`Order Received`, `Verifying UPI Payment`, `Order Confirmed`, `Being Hand-Crocheted`, `Shipped`, `Delivered`, `Cancelled`), set public **Courier Partner**, **AWB Number**, **Tracking URL**, and **Public Status Update Message**, plus private **Internal Admin Notes**.
- **Products & PDP / Categories / Site Texts & Images / Settings & UPI QR** — Every storefront text, product detail, category, and Cloudinary image URL syncs live to the main website via the shared API.

---

## 1. Localhost Testing (Both Separate Websites Synced)

Install dependencies once:
```bash
npm install
npm --prefix admin-panel install
```

Run in **3 terminals** (or run the API + both apps together):
```bash
# Terminal 1 — Shared local API (choose any password you like for testing)
ADMIN_PASSWORD="YourLocalPassword" npm run dev:api

# Terminal 2 — Main User Website (http://localhost:5173)
npm run dev

# Terminal 3 — Separate Admin Panel Website (http://localhost:5174)
npm run dev:admin
```

Changes saved in `http://localhost:5174` sync live into `http://localhost:5173` via `./local-data/`, and orders placed on `:5173` appear immediately in `:5174` for tracking status updates.

---

## 2. Netlify Preview Deployment (2 Separate Sites)

1. **Main Storefront Site**: publish root `dist/` (build command: `npm run build`). Leave `VITE_API_BASE` empty for standalone static preview, or point it to a hosted PHP API URL.
2. **Admin Panel Site**: set base directory to `admin-panel/`, publish `admin-panel/dist/` (build command: `npm run build`). Set `VITE_API_BASE` to your live API URL and `VITE_STOREFRONT_URL` to your storefront Netlify URL.

---

## 3. SiteGround Live Deployment

1. **Main Website (`https://mylittledream.in`)**
   - Create `.env.production` in root with `VITE_API_BASE=/api`
   - Run `npm run build`
   - Upload contents of `dist/` (includes `.htaccess`) to `/public_html/`
2. **Shared PHP API (`https://mylittledream.in/api`)**
   - Upload contents of `siteground-api/` to `/public_html/api/`
   - Generate your bcrypt hash once:
     ```bash
     php -r "echo password_hash('YOUR_STRONG_PASSWORD', PASSWORD_DEFAULT);"
     ```
   - Paste it into `ADMIN_PASSWORD_HASH` in `/public_html/api/config.php`
   - Verify `ALLOW_ORIGIN` (`https://mylittledream.in`) and `ADMIN_ORIGIN` (`https://admin.mylittledream.in`) in `config.php`
   - Ensure `/public_html/api/data/` is writable (`0755`) and keeps its `.htaccess` (`Require all denied`)
3. **Separate Admin Panel (`https://admin.mylittledream.in`)**
   - Create `admin-panel/.env.production`:
     ```
     VITE_API_BASE=https://mylittledream.in/api
     VITE_STOREFRONT_URL=https://mylittledream.in
     ```
   - Run `npm run build:admin`
   - Upload contents of `admin-panel/dist/` to the `admin.mylittledream.in` subdomain document root on SiteGround.
   - Sign in with the password matching `ADMIN_PASSWORD_HASH`.
