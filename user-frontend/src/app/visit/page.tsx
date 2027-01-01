"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { PharmacyInfo } from "@/components/pharmacy-info";

export default function VisitPage() {
  const { locale, t } = useLanguage();

  return (
    <>
      <PharmacyInfo visit />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="notice-box notice-info">
            <p style={{ margin: 0, fontSize: "14px" }}>
              {locale === "hi"
                ? "यह वेबसाइट केवल काउंटर जानकारी के लिए है। कृपया शेड्यूल H/H1/X दवाओं के लिए अपनी वैध पर्ची साथ लाएँ।"
                : "Walk-in counter dispensing only — bring a valid prescription when visiting for Schedule H/H1/X medicines."}
            </p>
          </div>
          <div className="actions" style={{ marginTop: "20px" }}>
            <Link className="btn btn-sm" href="/stock">
              {t.nav.medicines} <ArrowUpRight size={14} />
            </Link>
            <Link className="btn btn-secondary btn-sm" href="/disclosures">
              {t.nav.disclosures}
            </Link>
            <Link className="btn btn-secondary btn-sm" href="/pharmacists">
              {t.nav.pharmacists}
            </Link>
            <Link className="btn btn-ghost btn-sm" href="/qr">
              {t.nav.qrPoster}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
