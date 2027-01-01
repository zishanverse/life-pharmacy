# Pharmacy Transparency & Disclosure Template (UP Demo)

A reusable, bilingual (**English + Hindi**), static-exportable Next.js 16 pharmacy storefront and regulatory-disclosure showcase built for Uttar Pradesh retail and hospital pharmacies.

> **Not legal advice or government certification.** This template provides public transparency tooling (licences, pharmacists, dated stock availability, hospital PTR/PTC layout, printable QR posters, and official PvPI ADR reporting links). Confirm exact legal obligations with your local UP FSDA / Drug Inspector before production launch.

## Honest 4-Tier Status (Demo vs Production)

| Tier | What works right now in this repo (`output: "export"`) | What requires a backend (see [PRODUCTION.md](PRODUCTION.md)) |
| --- | --- | --- |
| **1. Public Showcase** | Bilingual UI, home page, `/disclosures`, `/pharmacists`, `/stock` (50 synthetic medicines with search/filter/sort/pagination + >7d stale banner), `/hospital-prices` (exact 5-column Order 838 preview), `/qr` (PNG/SVG/A4 print + separate official PvPI ADR `1800-180-3024` poster), `/contact`, `/visit`, `/order`, `/about`, `/privacy`, `/terms`. | Real verified client data, custom domain HTTPS hosting, uptime monitoring, and verified redacted licence scans. |
| **2. Demo Persistence** | `/admin` (13-section dashboard) persists edits in **browser `localStorage` only**, with CSV template download, RFC-4180 validation preview, formula-injection-safe CSV export, and publication log. | Shared database (Postgres/Supabase or SQLite), multi-device sync, immutable server-side audit log, and scheduled backups. |
| **3. Security & Auth** | **No login wall or fake password gate.** Clearly labelled as browser-only Demo Mode so no visitor confuses local storage with real security. | Real server-side authentication, RBAC (`Owner`, `Pharmacist`, `Staff`), session cookies, rate limiting, and CSRF protection. |
| **4. Regulatory Sign-Off** | Fictional **`Arogya Kendra Pharmacy (Demo)`** seed data with explicit `SAMPLE` badges and unverified-source disclosures. | Official UP FSDA / Drug Inspector clarification on Order 838 / Circular 3208, standalone retail PTR/PTC scope, and signed pharmacist photo consent. |

## Quick Start

Run inside `user-frontend/`:

```bash
npm ci
npm run dev        # Open http://localhost:3000
npm run lint       # ESLint check across src/
npm run typecheck  # TypeScript strict check
npm test           # Vitest unit tests (shop helpers + CSV/staleness logic)
npm run build      # Static export to out/
npm start          # Serve out/ locally via npx serve@latest out
```

## Customize for a New Pharmacy Client in 5 Minutes

1. Copy field guidance from [`src/config/client-preset-template.ts`](src/config/client-preset-template.ts) (zero fabricated credentials; marked `[REQUIRED]`, `[OPTIONAL]`, and `[CONFIRM WITH DRUG INSPECTOR]`).
2. Replace the `SHOP-DATA-START` … `SHOP-DATA-END` block in [`shop.ts`](shop.ts) with the client's verified name, address, hours, phone/WhatsApp, licences (Form 20 / 21 / 20B / 21B), registered pharmacists (only with written photo consent), and canonical `siteUrl`.
3. Set `demoMode: false` and `pharmacyType: "RETAIL"` or `"HOSPITAL"`.
4. Replace `public/demo-logo.svg` (and remove sample pharmacist SVGs once real consented photos are ready).
5. Rebuild with `npm run build` and deploy `out/` — or upgrade to the production backend outlined in [PRODUCTION.md](PRODUCTION.md).

> **Note on real Life Pharmacy data:** The default branch intentionally ships with fictional **`Arogya Kendra Pharmacy (Demo)`** data so sample licences and pharmacist placeholders are never mixed with a real pharmacy or phone number. The prior verified Life Pharmacy configuration is preserved in git commit **`110d24c`**.

## Safe CSV Import / Export Guide

Open `/admin` → **CSV Import & Export** to manage stock lists in bulk:

1. Click **Download CSV Template** — the file includes a UTF-8 BOM so it opens natively in **Microsoft Excel** and **Google Sheets** (including Hindi/Devanagari characters).
2. We intentionally use safe RFC-4180 **`.csv`** instead of the vulnerable npm package `xlsx@0.18.5`. Exported cells are neutralized against spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`).
3. Required columns: `medicineName`, `genericName`, `category`, `stockStatus` (`in_stock`, `low_stock`, `out_of_stock`, `data_unavailable`).
4. Optional columns: `id`, `brandName`, `manufacturer`, `strength`, `dosageForm`, `packSize`, `pricingUnit`, `quantity`, `mrp`, `ptr`, `ptc`, `lastUpdated`, `scheduleNote`.
5. Upload your `.csv` file (or paste CSV text) to inspect the **validation preview** (valid rows, row-level errors, and `update_existing` / `duplicate_in_file` matches) **before** clicking **Publish Valid Rows**.
6. In **`RETAIL`** mode, **Export Current CSV** strictly omits `ptr` and `ptc` procurement columns unless explicitly authorized in **Hospital Price Disclosure**.

## Key Routes

| Route | Purpose |
| --- | --- |
| `/` | Storefront hero, categories, counter guide, and quick disclosure links |
| `/stock` | Public medicine availability (search, filter, sort, pagination, fresh/stale badge) |
| `/disclosures` | Drug licences, pharmacists, stock freshness, Order 838 context, PvPI ADR reporting |
| `/pharmacists` | Registered pharmacist roster and photo-consent notices |
| `/hospital-prices` | 5-column Hospital PTR/PTC/MRP disclosure view (guarded in Retail mode) |
| `/qr` | Counter QR poster generator (PNG/SVG/A4 print) + separate official PvPI ADR poster |
| `/admin` | 13-section browser-only Demo Admin Dashboard |
| `/about`, `/contact`, `/visit`, `/order`, `/near-me`, `/privacy`, `/terms` | Store info, enquiry guide, and legal/medical disclaimers |

## Further Reading

- **[PRODUCTION.md](PRODUCTION.md)** — Minimum backend/auth/DB architecture, client onboarding checklist, and UP FSDA / Drug Inspector clarification checklist.
- **[PHOTOS.md](PHOTOS.md)** — Local photography sources.
