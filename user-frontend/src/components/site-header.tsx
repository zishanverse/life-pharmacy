"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, MapPin, Search } from "lucide-react";
import { navItems, type NavItem } from "@/lib/shop";
import { useLanguage } from "./language-provider";
import { useDemoStore } from "./demo-store-provider";
import { PharmacyLogo } from "./pharmacy-logo";
import { MobileMenu } from "./mobile-menu";
import type { TranslationDictionary } from "@/lib/i18n";

function localizedLabel(item: NavItem, t: TranslationDictionary): string {
  switch (item.href) {
    case "/":
      return t.nav.home;
    case "/stock":
      return t.nav.medicines;
    case "/disclosures":
      return t.nav.disclosures;
    case "/qr":
      return t.nav.qrPoster;
    case "/order":
      return t.nav.orderGuide;
    case "/contact":
      return t.nav.contact;
    default:
      return item.short;
  }
}

export function SiteHeader() {
  const { locale, toggleLocale, t } = useLanguage();
  const { store } = useDemoStore();
  const rawPath = usePathname();
  const path = rawPath.replace(/\/$/, "") || "/";
  const brandLabel = store.profile.shortName || store.profile.name;

  return (
    <header className="site-header">
      <div className="shell header-row">
        <Link className="brand" href="/">
          <PharmacyLogo
            logoUrl={store.profile.logoUrl}
            name={store.profile.name}
            size={30}
            inverted
          />
          <span className="brand__name">{brandLabel}</span>
        </Link>
        <nav className="desktop" aria-label="Main">
          {navItems.map((item) => {
            const active =
              item.href === "/" ? path === "/" : path.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
              >
                {localizedLabel(item, t)}
              </Link>
            );
          })}
        </nav>
        <div className="tools">
          <Link href="/search" aria-label={t.nav.search} title={t.nav.search}>
            <Search aria-hidden="true" />
          </Link>
          <Link href="/visit" aria-label={t.nav.visit} title={t.nav.visit}>
            <MapPin aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="lang-toggle"
            onClick={toggleLocale}
            aria-label={
              locale === "en" ? "Switch language to Hindi" : "Switch language to English"
            }
          >
            <Globe size={15} aria-hidden="true" />
            <span>{locale === "en" ? "हिं" : "EN"}</span>
          </button>
          <MobileMenu items={navItems} />
        </div>
      </div>
    </header>
  );
}
