"use client";

import Link from "next/link";
import { useLanguage } from "@/components/language-provider";

export default function NotFound() {
  const { locale, t } = useLanguage();

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <p className="label">404</p>
        <h1>
          {locale === "hi" ? "यह पृष्ठ उपलब्ध नहीं है" : "That page does not exist"}
        </h1>
        <p className="lede">
          {locale === "hi"
            ? "संभवतः लिंक पुराना है या गलत टाइप हुआ है। नीचे दिए गए त्वरित लिंक देखें।"
            : "The link may be mistyped or out of date. Use the quick links below to navigate."}
        </p>
        <div className="actions">
          <Link className="btn" href="/">
            {t.nav.home}
          </Link>
          <Link className="btn btn-secondary" href="/stock">
            {t.nav.medicines}
          </Link>
          <Link className="btn btn-secondary" href="/disclosures">
            {t.nav.disclosures}
          </Link>
          <Link className="btn btn-secondary" href="/pharmacists">
            {t.nav.pharmacists}
          </Link>
          <Link className="btn btn-ghost" href="/qr">
            {t.nav.qrPoster}
          </Link>
        </div>
      </div>
    </section>
  );
}
