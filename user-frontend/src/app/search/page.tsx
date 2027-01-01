"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import { SearchField } from "@/components/search-field";
import { waNumber } from "@/lib/shop";

export default function SearchPage() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <p className="label">{t.nav.search}</p>
        <h1>
          {locale === "hi" ? "दवा खोजें व पूछताछ तैयार करें" : "Find a medicine"}
        </h1>
        <p className="lede">
          {locale === "hi"
            ? `${store.profile.name} के लिए दवा नाम या जेनेरिक सॉल्ट खोजें। अंतिम उपलब्धता की पुष्टि सीधे काउंटर पर की जाती है।`
            : `Search indicative stock or prepare a safe store enquiry for ${store.profile.name}. Final availability is confirmed directly at the counter.`}
        </p>

        <Suspense
          fallback={
            <div className="disclosure-card">
              <p>{t.common.loading}</p>
            </div>
          }
        >
          <SearchField whatsappNumber={waNumber} shopName={store.profile.name} />
        </Suspense>

        <div className="actions" style={{ marginTop: "24px" }}>
          <Link className="btn btn-secondary btn-sm" href="/stock">
            {t.home.ctaMedicines} <ArrowUpRight size={14} />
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
  );
}
