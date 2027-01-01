"use client";

import Link from "next/link";
import { ArrowUpRight, Mail, Phone, ShieldCheck } from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import { PharmacyInfo } from "@/components/pharmacy-info";
import { phoneIsSet, shop, telHref } from "@/lib/shop";

export default function ContactPage() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();
  const grievance = store.profile.grievanceContact ?? shop.grievanceContact;

  return (
    <>
      <PharmacyInfo />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="disclosure-card">
            <h2 style={{ margin: 0, fontSize: "22px", display: "flex", alignItems: "center", gap: "8px" }}>
              <ShieldCheck size={20} color="#0B4F6C" />
              {t.disclosures.grievanceHeading}
            </h2>
            <p style={{ color: "#4A6270", fontSize: "14px", marginTop: "6px" }}>
              {locale === "hi"
                ? "उपभोक्ता सहायता, प्रकटीकरण प्रश्न या डेमो संपर्क विवरण:"
                : "Store enquiry, disclosure feedback, and grievance escalation contact:"}
            </p>
            <div className="rows" style={{ marginTop: "14px", maxWidth: "none" }}>
              <div className="row" style={{ paddingBlock: "10px" }}>
                <span className="row-label">{t.disclosures.grievanceName}</span>
                <span>{grievance.name}</span>
              </div>
              <div className="row" style={{ paddingBlock: "10px" }}>
                <span className="row-label">{t.disclosures.grievancePhone}</span>
                <span>
                  <Phone size={14} style={{ verticalAlign: "middle", marginRight: "6px" }} />
                  {phoneIsSet ? (
                    <a className="link" href={telHref()}>
                      {store.profile.displayPhone || shop.phone}
                    </a>
                  ) : (
                    store.profile.displayPhone || grievance.phone
                  )}
                </span>
              </div>
              <div className="row" style={{ paddingBlock: "10px" }}>
                <span className="row-label">{t.disclosures.grievanceEmail}</span>
                <span>
                  <Mail size={14} style={{ verticalAlign: "middle", marginRight: "6px" }} />
                  {shop.demoMode
                    ? grievance.email
                    : (
                      <a className="link" href={`mailto:${grievance.email}`}>
                        {grievance.email}
                      </a>
                    )}
                </span>
              </div>
              <div className="row" style={{ paddingBlock: "10px" }}>
                <span className="row-label">{t.disclosures.grievanceHours}</span>
                <span>{grievance.hours}</span>
              </div>
            </div>
            <div className="actions" style={{ marginTop: "18px" }}>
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
        </div>
      </section>
    </>
  );
}
