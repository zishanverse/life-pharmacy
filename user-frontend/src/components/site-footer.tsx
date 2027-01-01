"use client";

import Link from "next/link";
import { PhoneCall } from "lucide-react";
import { isSet, phoneIsSet, shop, telHref } from "@/lib/shop";
import { useLanguage } from "./language-provider";
import { useDemoStore } from "./demo-store-provider";
import { PharmacyLogo } from "./pharmacy-logo";

export function SiteFooter() {
  const { t } = useLanguage();
  const { store } = useDemoStore();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Link className="brand" href="/">
              <PharmacyLogo
                logoUrl={store.profile.logoUrl}
                name={store.profile.name}
                size={32}
                inverted
              />
              <span>{store.profile.name}</span>
            </Link>
            <p className="footer-copy">{t.footer.regulatoryNote}</p>
            <a className="footer-adr" href={shop.adrReporting.phoneHref}>
              <PhoneCall size={15} aria-hidden="true" />
              <span>{t.footer.adrLine}</span>
            </a>
          </div>

          <div className="footer-col">
            <p className="footer-heading">{t.footer.linksHeading}</p>
            <nav aria-label="Footer explore">
              <Link href="/">{t.nav.home}</Link>
              <Link href="/stock">{t.nav.medicines}</Link>
              <Link href="/search">{t.nav.search}</Link>
              <Link href="/order">{t.nav.orderGuide}</Link>
              <Link href="/near-me">{t.nav.nearMe}</Link>
              <Link href="/visit">{t.nav.visit}</Link>
              <Link href="/about">{t.nav.about}</Link>
            </nav>
          </div>

          <div className="footer-col">
            <p className="footer-heading">{t.footer.complianceHeading}</p>
            <nav aria-label="Footer compliance">
              <Link href="/disclosures">{t.nav.disclosures}</Link>
              <Link href="/pharmacists">{t.nav.pharmacists}</Link>
              <Link href="/hospital-prices">
                {t.nav.hospitalPrices}
                {store.profile.pharmacyType === "HOSPITAL" ? " •" : ""}
              </Link>
              <Link href="/qr">{t.nav.qrPoster}</Link>
              <Link href="/privacy">{t.nav.privacy}</Link>
              <Link href="/terms">{t.nav.terms}</Link>
              <Link href="/admin">{t.nav.admin}</Link>
            </nav>
          </div>

          <div className="footer-col">
            <p className="footer-heading">{t.footer.contactHeading}</p>
            <div className="footer-meta">
              {isSet(store.profile.address) && <p>{store.profile.address}</p>}
              {isSet(store.profile.hours) && <p>{store.profile.hours}</p>}
              {phoneIsSet ? (
                <a className="link" href={telHref()}>
                  {shop.phone}
                </a>
              ) : (
                <p>{store.profile.displayPhone || t.common.notSet}</p>
              )}
              {isSet(store.profile.email) && (
                <p className="footer-email">{store.profile.email}</p>
              )}
            </div>
          </div>
        </div>

        <div className="disclaimer-bar" role="note">
          <p>{t.footer.noOnlineSalesNotice}</p>
          {shop.demoMode && <p>{t.footer.demoDisclaimer}</p>}
        </div>

        <div className="footer-bottom">
          <small>
            © {year} {store.profile.name}. {t.footer.rights}
          </small>
          <small>
            <Link className="link" href="/contact">
              {t.nav.contact}
            </Link>
          </small>
        </div>
      </div>
    </footer>
  );
}
