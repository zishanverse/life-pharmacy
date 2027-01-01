# Production Launch Guide

This repository currently ships as a **static export (`output: "export"`) Sales Demo & Template**. Demo edits in `/admin` persist strictly in the visitor's browser `localStorage` and **must NOT** be treated as production storage, authentication, or legal compliance certification.

Use this checklist when moving a real pharmacy client from Demo Mode to a live, auditable production deployment.

---

## 1. Minimum Backend, Persistence & Security Architecture

To serve a real pharmacy safely and support multi-staff updates with verifiable audit trails, switch from static-only `output: "export"` to a server runtime (or static frontend + managed API/BaaS):

| Layer | Recommended Minimum Setup | Why It Is Required |
| --- | --- | --- |
| **Runtime & API** | Next.js App Router (Node runtime, Server Actions / Route Handlers) *or* dedicated REST API behind HTTPS | Removes browser-only `localStorage` limits and enforces server-side business rules (e.g., Hospital vs Retail PTR/PTC guards). |
| **Database** | PostgreSQL (e.g., Supabase, Neon, RDS) or managed SQLite (single-store, backed up daily) | Shared source of truth across owner, pharmacists, and public visitors. |
| **Authentication & RBAC** | Managed auth (Supabase Auth / Auth.js / Clerk) with `HttpOnly`, `Secure`, `SameSite=Lax` cookies and roles: **`OWNER`**, **`PHARMACIST`**, **`STAFF`** | Prevents unauthorized edits to licences, pharmacists, pricing, or stock timestamps. Never ship client-side passwords. |
| **Server-Side Validation** | Zod schemas mirroring `src/lib/inventory.ts` rules on every mutation and import | Rejects negative prices, malformed dates, invalid statuses, and oversized payloads server-side. |
| **Immutable Audit Log** | Append-only `publication_logs` table recording `actor_user_id`, `role`, `source` (`manual` / `csv_import` / `confirm`), `diff_summary`, `item_count`, `ip_hash`, and `published_at` | Proves who published or confirmed weekly stock updates and when, without manual timestamp tampering. |
| **Object Storage & Redaction** | Private-upload bucket (S3 / R2 / Supabase Storage) serving **approved redacted** licence scans and consented pharmacist photos via clean HTTPS URLs | Prevents unredacted personal IDs, signatures, or Aadhaar numbers from ever going live publicly. |
| **Server-Side CSV / XLSX Ingestion** | Keep RFC-4180 CSV parser (or add maintained `exceljs` / `read-excel-file` server-side — never `xlsx@0.18.5`), enforce file-size caps (e.g., 2 MB), MIME checks, and formula-injection sanitization | Eliminates prototype pollution/ReDoS CVEs and protects staff spreadsheets on export. |
| **Abuse Protection & Security Headers** | Rate limiting on login/upload/API routes, CSP, `X-Frame-Options: DENY`, `Referrer-Policy`, `Strict-Transport-Security`, and `rel="noopener noreferrer"` on external links | Standard production web hygiene for public health-adjacent websites. |
| **Backups & Monitoring** | Daily automated DB backups (30-day retention), uptime checks, and error alerting (e.g., Sentry) | Ensures public disclosure URL printed on the counter QR poster stays continuously reachable. |

---

## 2. Client Onboarding Checklist (Required Before Going Live)

Collect and verify every item below from the pharmacy owner before flipping `demoMode: false`:

- [ ] **Trading Name & Premises**: Exact legal name and address matching Form 20 / Form 21.
- [ ] **Pharmacy Mode**: Confirm `RETAIL` vs `HOSPITAL` (in-patient / hospital-premises pharmacies require the 5-column Order 838 PTR/PTC disclosure).
- [ ] **Drug Licences**: Exact licence numbers (`FORM 20`, `FORM 21`, plus `FORM 20B`/`21B` only if held), issuing authority, validity `validFrom`/`validUntil`, and holder name.
- [ ] **Redacted Licence Scans**: Visually verify personal IDs, signatures, phone numbers, and any sensitive marks are redacted **before** upload.
- [ ] **Registered Pharmacists**: Full names, State Pharmacy Council (UPPC) registration numbers, qualifications, designations, and actual duty hours for every appointed pharmacist.
- [ ] **Written Pharmacist Photo Consent**: Signed consent archived offline **before** setting `photoConsentConfirmed: true` and uploading real portraits.
- [ ] **Canonical Domain & QR Poster**: Live HTTPS domain (`siteUrl`) verified, permanent QR poster printed in high contrast with bilingual EN/HI instructions.
- [ ] **Separate Official PvPI ADR Poster**: Printed unaltered official CDSCO/IPC poster (`1800-180-3024`, `https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadCircularFile/ADR%20QR%20Code.pdf`) displayed separately from the store website QR.
- [ ] **Contact & Grievance Officer**: Verified 10-digit phone/WhatsApp number, opening hours, Google Maps Place URL, and grievance contact person.
- [ ] **Initial Stock Export**: Real CSV prepared from billing software, previewed/validated before publishing, with no fictional `isSample: true` rows remaining.
- [ ] **Owner Weekly SOP**: Assign who confirms stock freshness every 7 days so the public stale-data warning does not trigger unintentionally.

---

## 3. UP FSDA / Local Drug Inspector Clarification Checklist

> **Research disclaimer:** Based on regulatory verification completed for this template, several details remain unconfirmed or conflicting across secondary reports. Do **not** assume legal compliance until confirmed with your local UP FSDA / Drug Inspector:

1. **Unwatermarked official copies of `FSDA/OC/2026-27/838` (`01/10/2026`) and `FSDA/OC/2026-27/3208`** — The referenced `information.up.gov.in` press PDF returned **HTTP 404**; Order 838 was reviewed via a third-party watermarked scan (`dawaiqr.com`), and Circular 3208 was cited only in secondary summaries with conflicting dates (`01.10.2026` vs `06.10.2026`). Confirm which circular governs and whether 3208 supersedes or supplements 838.
2. **Exact enforcement date & grace period** — Media reports cite `1 November 2026`, but that date did **not** appear inside the scanned Order 838 pages. Confirm district-level deadlines and any cure/grace period.
3. **Standalone retail PTR/PTC scope (conflict)** — Order 838 Pt 3 limits the 5-column PTR/PTC table to hospital/in-patient pharmacies, whereas some third-party regulatory summaries (e.g., TeamLease RegTech) suggest broader retail coverage. **Confirm locally before exposing confidential purchase prices (PTR/PTC) on a standalone retail site.**
4. **Exact weekly stock schema / format** — Order 838 specifies "stock details (weekly)" without mandatory column definitions. Confirm whether availability status + generic/brand + MRP suffices or whether exact quantities, batch numbers, or expiry dates are expected.
5. **UPCDA representation outcome** — Verify whether the UP Chemists & Druggists Association representation resulted in any official withdrawal, amendment, or small-store exemption.
6. **Hosting & "Public Website" expectations** — Confirm whether static hosting, custom domain vs subdomain, or uptime/archival requirements apply for inspection.
7. **Wholesale (`20B`/`21B`) vs combined retail+wholesale scope** — Confirm whether wholesale-only licences are excluded or require separate display blocks.
8. **Pharmacist photo & privacy expectations** — Confirm expectations for rotating/shift/assistant pharmacists and record-keeping of photo consent.
9. **Digital DPCO / Form-V price list vs physical counter binder** — Confirm whether linking manufacturer/importer PDFs online complements or satisfies counter inspection expectations.
10. **Penalty / cure procedure for retail stores** — Public enforcement reports primarily cover hospital pharmacies; confirm applicable inspection notices locally.
11. **Cited Supreme Court reference (`W.P(C) No 717/2026`)** — Confirm the official court docket linkage referenced in the Order 838 scan, as public news searches could not match it directly to drug-pricing directions.

---

## 4. Reference Links

- Official CDSCO/DCGI ADR QR Circular & IPC Poster (verified 20 Nov 2025): `https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadCircularFile/ADR%20QR%20Code.pdf`
- PvPI Toll-Free Helpline: `1800-180-3024`
- PvPI Email: `pvpi.ipc@gov.in`
- IPC Portal: `https://www.ipc.gov.in`
- ADR Reporting Portal: `https://www.adrmsipc.in`
