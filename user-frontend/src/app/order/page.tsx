"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import {
  areaIsSet,
  phoneIsSet,
  telHref,
  waHref,
  whatsappIsSet,
} from "@/lib/shop";

export default function OrderPage() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <p className="label">{t.nav.orderGuide}</p>
        <h1>{t.pages.orderTitle}</h1>
        <p className="lede">{t.pages.orderSubtitle}</p>

        <div className="notice-box notice-info" style={{ marginBottom: "22px" }}>
          <p style={{ margin: 0, fontSize: "14px" }}>
            {locale === "hi"
              ? "कोई ऑनलाइन कार्ट, चेकआउट या वेबसाइट पर पर्ची अपलोड नहीं है। यह पेज केवल काउंटर पूछताछ की प्रक्रिया समझाता है।"
              : "No online cart, checkout, payment processing, or prescription upload exists on this website. This guide covers safe store enquiries only."}
          </p>
        </div>

        <div className="steps">
          <div className="step">
            <p className="step-num">1</p>
            <div>
              <h2>{t.home.step1Title}</h2>
              <p>{t.home.step1Body}</p>
            </div>
          </div>
          <div className="step">
            <p className="step-num">2</p>
            <div>
              <h2>{t.home.step2Title}</h2>
              <p>{t.home.step2Body}</p>
            </div>
          </div>
          <div className="step">
            <p className="step-num">3</p>
            <div>
              <h2>{t.home.step3Title}</h2>
              <p>{t.home.step3Body}</p>
            </div>
          </div>
        </div>

        <div className="rows">
          <div className="row">
            <p className="row-label">
              {locale === "hi" ? "सेवा क्षेत्र" : "Local area"}
            </p>
            <p>
              {areaIsSet
                ? store.profile.area
                : locale === "hi"
                  ? "अपने क्षेत्र की जानकारी काउंटर पर पूछें।"
                  : "Ask at the counter regarding local walk-in availability."}
            </p>
          </div>
          <div className="row">
            <p className="row-label">
              {locale === "hi" ? "पूछताछ नोट" : "Enquiry note"}
            </p>
            <p>
              {locale === "hi"
                ? "ऑनलाइन भुगतान या स्वचालित दवा बदलाव उपलब्ध नहीं है। अंतिम पुष्टि पंजीकृत फ़ार्मासिस्ट ही करते हैं।"
                : "Enquiries do not reserve stock or substitute medicines. Final verification happens with the registered pharmacist at the counter."}
            </p>
          </div>
        </div>

        <div className="actions">
          {whatsappIsSet ? (
            <a
              className="btn"
              href={waHref(
                `Hello ${store.profile.name}, I would like to enquire about medicine availability.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              {locale === "hi" ? "WhatsApp पर पूछें" : "Enquire on WhatsApp"}
            </a>
          ) : (
            <Link className="btn" href="/stock">
              {t.home.ctaMedicines} <ArrowUpRight size={16} />
            </Link>
          )}
          {phoneIsSet && (
            <a className="btn btn-secondary" href={telHref()}>
              {locale === "hi" ? "फ़ोन करें" : "Call the counter"}
            </a>
          )}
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
