"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import { areaIsSet } from "@/lib/shop";

export default function NearMePage() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <p className="label">{t.nav.nearMe}</p>
        <h1>{t.pages.nearMeTitle}</h1>
        <p className="lede">
          {areaIsSet
            ? locale === "hi"
              ? `प्रमुख स्थानीय क्षेत्र: ${store.profile.area}। कृपया लाइव स्टॉक व काउंटर समय की पुष्टि के बाद ही विज़िट करें।`
              : `Primary walk-in area: ${store.profile.area}. Please confirm indicative availability and counter hours before visiting.`
            : t.pages.nearMeSubtitle}
        </p>

        <div className="notice-box notice-info" style={{ maxWidth: "700px" }}>
          <p style={{ margin: 0, fontSize: "14px" }}>
            {locale === "hi"
              ? "डेमो मोड में कोई लाइव कूरियर या ऑनलाइन होम डिलीवरी दावा नहीं किया जाता। सभी विवरण केवल काउंटर पूछताछ के लिए हैं।"
              : "No live courier or online delivery claims are made in Demo Mode. Visit the counter in person with a valid prescription for Schedule H/H1/X medicines."}
          </p>
        </div>

        <div className="actions">
          <Link className="btn" href="/visit">
            {t.nav.visit} <ArrowUpRight size={16} />
          </Link>
          <Link className="btn btn-secondary" href="/stock">
            {t.nav.medicines}
          </Link>
          <Link className="btn btn-secondary" href="/disclosures">
            {t.nav.disclosures}
          </Link>
          <Link className="btn btn-ghost" href="/qr">
            {t.nav.qrPoster}
          </Link>
        </div>
      </div>
    </section>
  );
}
