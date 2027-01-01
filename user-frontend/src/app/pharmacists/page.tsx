"use client";

import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Clock, ShieldCheck } from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";

export default function PharmacistsPage() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <div className="disclosure-hero">
          <p className="label">{t.nav.pharmacists}</p>
          <h1>{t.disclosures.pharmacistsHeading}</h1>
          <p className="lede">{t.disclosures.pharmacistsNote}</p>
        </div>

        <div className="notice-box notice-warning" style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: "2px" }} />
            <p style={{ margin: 0, fontSize: "14px" }}>
              {locale === "hi"
                ? "डेमो सूचना: नीचे दिखाए गए चित्र और पंजीकरण संख्याएँ केवल नमूना हैं। बिना लिखित सहमति किसी भी वास्तविक कर्मचारी की फ़ोटो प्रकाशित न करें।"
                : "Demo notice: Illustrations and registration numbers below are fictional placeholders. Do not publish real staff photographs without confirmed written consent."}
            </p>
          </div>
        </div>

        {store.pharmacists.length === 0 ? (
          <div className="disclosure-card">
            <p>{locale === "hi" ? "कोई फ़ार्मासिस्ट प्रोफ़ाइल दर्ज नहीं है।" : "No pharmacist profiles have been configured yet."}</p>
          </div>
        ) : (
          <div className="pharmacist-grid">
            {store.pharmacists.map((ph) => (
              <article key={ph.id} className="pharmacist-card" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                <div style={{ display: "flex", gap: "16px", alignItems: "center", width: "100%", flexWrap: "wrap" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ph.photoUrl || "/demo-pharmacist-1.svg"}
                    alt={`${ph.name}${ph.isSample ? " (sample illustration)" : ""}`}
                    width={88}
                    height={88}
                  />
                  <div style={{ flex: 1, minWidth: "180px" }}>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      <h2 style={{ margin: 0, fontSize: "21px" }}>{ph.name}</h2>
                      {ph.isSample && (
                        <span className="badge badge-demo">
                          {locale === "hi" ? "नमूना चित्र" : "SAMPLE ILLUSTRATION"}
                        </span>
                      )}
                    </div>
                    <p style={{ margin: "6px 0 0", color: "#0B4F6C", fontWeight: 600 }}>
                      {ph.role}
                    </p>
                    <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#4A6270" }}>
                      {t.disclosures.qualificationLabel}: {ph.qualification}
                    </p>
                  </div>
                </div>

                <div className="rows" style={{ marginTop: "14px", width: "100%", maxWidth: "none" }}>
                  <div className="row" style={{ paddingBlock: "10px" }}>
                    <span className="row-label" style={{ minWidth: "130px" }}>
                      <ShieldCheck size={14} style={{ verticalAlign: "middle", marginRight: "5px" }} />
                      {t.disclosures.registrationLabel}
                    </span>
                    <span style={{ fontFamily: "monospace", fontSize: "14px" }}>
                      {ph.registrationNumber}
                    </span>
                  </div>
                  <div className="row" style={{ paddingBlock: "10px" }}>
                    <span className="row-label" style={{ minWidth: "130px" }}>
                      <Clock size={14} style={{ verticalAlign: "middle", marginRight: "5px" }} />
                      {t.disclosures.dutyHoursLabel}
                    </span>
                    <span>{ph.dutyHours}</span>
                  </div>
                </div>

                <div
                  className={`notice-box ${ph.photoConsentConfirmed ? "notice-info" : "notice-warning"}`}
                  style={{ width: "100%", marginTop: "12px", padding: "10px 14px" }}
                >
                  <p style={{ margin: 0, fontSize: "13px" }}>
                    {ph.photoConsentConfirmed
                      ? locale === "hi"
                        ? "फ़ोटो प्रकाशन हेतु फ़ार्मासिस्ट की सहमति दर्ज है।"
                        : "Pharmacist consent for photo publication is marked as confirmed."
                      : `${t.disclosures.consentPending} — ${
                          locale === "hi"
                            ? "वास्तविक फ़ोटो अपलोड करने से पहले सहमति लेना अनिवार्य है।"
                            : "written consent must be confirmed before uploading a real photograph."
                        }`}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="actions">
          <Link className="btn" href="/disclosures">
            {t.nav.disclosures} <ArrowUpRight size={16} />
          </Link>
          <Link className="btn btn-secondary" href="/stock">
            {t.nav.medicines}
          </Link>
          <Link className="btn btn-ghost" href="/contact">
            {t.nav.contact}
          </Link>
        </div>
      </div>
    </section>
  );
}
