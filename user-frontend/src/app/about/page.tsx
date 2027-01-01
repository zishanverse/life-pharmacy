"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, ShieldCheck, Store } from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import { PharmacyLogo } from "@/components/pharmacy-logo";
import { shop } from "@/lib/shop";

export default function AboutPage() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();
  const isHospital = store.profile.pharmacyType === "HOSPITAL";

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <div className="disclosure-hero">
          <p className="label">{t.nav.about}</p>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap", marginBottom: "14px" }}>
            <PharmacyLogo
              logoUrl={store.profile.logoUrl}
              name={store.profile.name}
              size={52}
            />
            <div>
              <h1 style={{ margin: 0 }}>{store.profile.name}</h1>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" }}>
                <span className={`badge ${isHospital ? "badge-hospital" : "badge-fresh"}`}>
                  {isHospital
                    ? locale === "hi"
                      ? "अस्पताल फ़ार्मेसी मोड"
                      : "HOSPITAL PHARMACY"
                    : locale === "hi"
                      ? "खुदरा फ़ार्मेसी मोड"
                      : "RETAIL PHARMACY"}
                </span>
                {shop.demoMode && (
                  <span className="badge badge-demo">{t.common.demoDataBadge}</span>
                )}
              </div>
            </div>
          </div>
          <p className="lede">{store.profile.tagline}</p>
        </div>

        <div className="disclosure-grid">
          <article className="disclosure-card">
            <h2 style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "20px", marginBottom: "10px" }}>
              <Clock size={20} color="#0B4F6C" />
              {locale === "hi" ? "खुलने का समय" : "Opening hours"}
            </h2>
            <p>{store.profile.hours || t.common.notSet}</p>
            <p style={{ color: "#4A6270", fontSize: "14px", marginTop: "8px" }}>
              {locale === "hi"
                ? "काउंटर पर अंतिम दवा वितरण और परामर्श पंजीकृत फ़ार्मासिस्ट की देखरेख में किया जाता है।"
                : "Final dispensing and counselling take place in person at the pharmacy counter under registered pharmacist supervision."}
            </p>
          </article>

          <article className="disclosure-card">
            <h2 style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "20px", marginBottom: "10px" }}>
              <MapPin size={20} color="#0B4F6C" />
              {locale === "hi" ? "परिसर विवरण" : "Premises"}
            </h2>
            <p>{store.profile.address || t.common.notSet}</p>
            <p style={{ color: "#4A6270", fontSize: "14px", marginTop: "8px" }}>
              {store.profile.area}
            </p>
          </article>

          <article className="disclosure-card">
            <h2 style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "20px", marginBottom: "10px" }}>
              <Store size={20} color="#0B4F6C" />
              {locale === "hi" ? "सेवा मानक (गैर-ऑनलाइन बिक्री)" : "Service standards"}
            </h2>
            <ul style={{ paddingLeft: "18px", color: "#3f5562", display: "grid", gap: "6px" }}>
              <li>
                {locale === "hi"
                  ? "केवल सूचना एवं काउंटर पूछताछ मॉडल — ऑनलाइन कार्ट या चेकआउट नहीं।"
                  : "Information and store-enquiry model only — no cart, checkout, or online medicine sales."}
              </li>
              <li>
                {locale === "hi"
                  ? "कोई ऑनलाइन पर्ची अपलोड, रोग निदान या स्वचालित दवा बदलाव नहीं।"
                  : "No prescription uploads, automated substitution, or medical advice on this site."}
              </li>
              <li>
                {locale === "hi"
                  ? "शेड्यूल H/H1/X दवाओं के लिए काउंटर पर वैध पर्ची अनिवार्य है।"
                  : "Valid prescription required at the counter for Schedule H/H1/X medicines."}
              </li>
            </ul>
          </article>

          <article className="disclosure-card">
            <h2 style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "20px", marginBottom: "10px" }}>
              <ShieldCheck size={20} color="#0B4F6C" />
              {locale === "hi" ? "पारदर्शी प्रकटीकरण" : "Transparency note"}
            </h2>
            <p style={{ color: "#3f5562", fontSize: "15px" }}>
              {locale === "hi"
                ? "यह वेबसाइट केवल सार्वजनिक सूचना और प्रकटीकरण उपकरण है — यह सरकारी अनुमोदन या कानूनी प्रमाणपत्र नहीं है।"
                : "This template provides public disclosure and inventory visibility tooling only — it is NOT government approval or legal compliance certification."}
            </p>
            <div className="notice-box notice-warning" style={{ marginTop: "12px" }}>
              <p style={{ margin: 0, fontSize: "14px" }}>
                {locale === "hi"
                  ? "लाइव उपयोग से पहले स्थानीय UP FSDA ड्रग इंस्पेक्टर से लागू आवश्यकताओं की पुष्टि करें।"
                  : "Confirm applicable requirements with the local UP FSDA Drug Inspector before live launch."}
              </p>
            </div>
          </article>
        </div>

        <div className="actions">
          <Link className="btn" href="/disclosures">
            {t.nav.disclosures} <ArrowUpRight size={16} />
          </Link>
          <Link className="btn btn-secondary" href="/pharmacists">
            {t.nav.pharmacists}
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
