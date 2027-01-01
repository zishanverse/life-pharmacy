"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Cross,
  FileText,
  Pill,
  QrCode,
  Search,
  ShieldCheck,
  Store,
  UserCheck,
} from "lucide-react";
import { Categories } from "@/components/categories";
import { useDemoStore } from "@/components/demo-store-provider";
import { HomeGuide } from "@/components/home-guide";
import { useLanguage } from "@/components/language-provider";
import { ScrollStory } from "@/components/scroll-story";
import { shop } from "@/lib/shop";

export default function Home() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();
  const labelName = store.profile.shortName || shop.shortName;

  const services = [
    {
      Icon: Pill,
      title:
        locale === "hi" ? "सांकेतिक दवा सूची" : "Medicine availability",
      href: "/stock",
      detail:
        locale === "hi"
          ? "ब्रांड, जेनेरिक नाम और प्रकाशन तिथि के साथ स्टॉक देखें।"
          : "Search indicative stock status with brand, generic salt, and date.",
    },
    {
      Icon: ShieldCheck,
      title:
        locale === "hi" ? "लाइसेंस व प्रकटीकरण" : "Licences & disclosures",
      href: "/disclosures",
      detail:
        locale === "hi"
          ? "फ़ॉर्म 20/21, पंजीकृत फ़ार्मासिस्ट और PvPI रिपोर्टिंग विवरण।"
          : "Inspect Form 20/21 details, pharmacists, and PvPI safety info.",
    },
    {
      Icon: Store,
      title: locale === "hi" ? "काउंटर पर आएँ" : "Visit the counter",
      href: "/visit",
      detail:
        locale === "hi"
          ? "फ़ार्मेसी का पता, कार्य समय और संपर्क जानकारी देखें।"
          : "Review counter hours, premises address, and enquiry details.",
    },
  ];

  const quickLinks = [
    {
      href: "/disclosures",
      Icon: FileText,
      label: t.home.trustLicences,
      sub: locale === "hi" ? "फ़ॉर्म 20/21 व PvPI" : "Form 20/21 & PvPI",
    },
    {
      href: "/pharmacists",
      Icon: UserCheck,
      label: t.home.trustPharmacists,
      sub: locale === "hi" ? "पंजीकरण व ड्यूटी समय" : "Roster & duty hours",
    },
    {
      href: "/stock",
      Icon: Pill,
      label: t.home.trustInventory,
      sub: locale === "hi" ? "साप्ताहिक अपडेट स्थिति" : "Weekly stock status",
    },
    {
      href: "/qr",
      Icon: QrCode,
      label: t.nav.qrPoster,
      sub: locale === "hi" ? "प्रिंट योग्य पोस्टर" : "Counter A4 & ADR",
    },
  ];

  return (
    <>
      <ScrollStory>
        <section className="hero">
          <div className="shell">
            <h1>
              Feel good<span>Live well</span>
            </h1>
            <div className="intro">
              <p>{t.home.heroSubtitle}</p>
              <Link className="btn" href="/stock">
                {t.home.ctaMedicines} <ArrowUpRight />
              </Link>
            </div>
            <div className="product" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <div className="bottle">
                <div className="lid" />
                <div className="glass">
                  <Cross fill="currentColor" />
                  <strong
                    style={{
                      fontSize: "1.65em",
                      lineHeight: 1.15,
                      textAlign: "center",
                      paddingInline: "0.45em",
                    }}
                  >
                    {labelName}
                  </strong>
                  <small>
                    {store.profile.pharmacyType === "HOSPITAL"
                      ? "HOSPITAL PHARMACY"
                      : "DAILY WELLNESS"}
                  </small>
                  <b>Multivitamin</b>
                  <small>60 CAPSULES</small>
                </div>
              </div>
            </div>
            <Link href="/stock" className="seal">
              <Search />
              {t.common.search} <ArrowUpRight />
            </Link>
          </div>
        </section>

        <section className="shell care">
          <div className="care-stop" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <h2>
            {locale === "hi" ? (
              <>
                पारदर्शी फ़ार्मेसी सेवा।
                <br />
                <span>सरल प्रकटीकरण और सुरक्षित परामर्श।</span>
              </>
            ) : (
              <>
                Pharmacy care made clear.
                <br />
                <span>Transparent disclosures at every counter.</span>
              </>
            )}
          </h2>
          <div className="services">
            {services.map(({ Icon, title, href, detail }) => (
              <Link href={href} key={href}>
                <Icon />
                <h3>
                  {title} <ArrowUpRight size={18} />
                </h3>
                <p>{detail}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="shell range">
          <div className="range-heading">
            <div>
              <h2>{t.home.categoriesHeading}</h2>
              <p className="lede">{t.home.categoriesSubheading}</p>
              <Link className="link" href="/stock">
                {t.home.ctaMedicines} <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="landing" aria-hidden="true" />
          </div>
          <Categories />
        </section>
      </ScrollStory>

      <section className="shell" aria-label="Quick disclosure links" style={{ paddingBlock: "28px" }}>
        <div className="quick-links-strip">
          {quickLinks.map(({ href, Icon, label, sub }) => (
            <Link key={href} href={href} className="disclosure-card" style={{ flex: "1 1 220px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <Icon size={22} color="#0B4F6C" aria-hidden="true" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: "15px" }}>{label}</div>
                  <div style={{ fontSize: "13px", color: "#4A6270" }}>{sub}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        <div className="notice-box notice-info" style={{ marginTop: "18px" }}>
          <p style={{ margin: 0, fontSize: "14px" }}>{t.home.safetyNotice}</p>
        </div>
      </section>

      <HomeGuide />

      <section className="cta">
        <h2>
          {locale === "hi"
            ? "दवा की उपलब्धता खोज रहे हैं?"
            : "Looking for a medicine?"}
        </h2>
        <div className="actions" style={{ justifyContent: "center", marginTop: "24px" }}>
          <Link href="/stock" className="btn" style={{ marginTop: 0 }}>
            {t.home.ctaMedicines} <Search />
          </Link>
          <Link
            href="/disclosures"
            className="btn btn-secondary"
            style={{ marginTop: 0, background: "transparent", color: "white", borderColor: "rgba(255,255,255,0.65)" }}
          >
            {t.home.ctaDisclosures} <ArrowUpRight />
          </Link>
        </div>
      </section>
    </>
  );
}
