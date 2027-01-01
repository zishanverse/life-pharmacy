"use client";

import Link from "next/link";
import {
  addressIsSet,
  hoursIsSet,
  isSet,
  mapsHref,
  phoneIsSet,
  shop,
  telHref,
  waHref,
  whatsappIsSet,
} from "@/lib/shop";
import { useLanguage } from "./language-provider";
import { useDemoStore } from "./demo-store-provider";

export function PharmacyInfo({ visit = false }: { visit?: boolean }) {
  const { locale, t } = useLanguage();
  const { store } = useDemoStore();
  const hasRealMap = isSet(shop.mapsUrl);
  const available =
    phoneIsSet ||
    whatsappIsSet ||
    addressIsSet ||
    hoursIsSet ||
    isSet(store.profile.displayPhone);

  return (
    <section className="section">
      <div className="shell info">
        <div>
          <p className="label">{store.profile.name}</p>
          <h1>
            {visit
              ? locale === "hi"
                ? t.pages.visitTitle
                : "Plan your visit"
              : locale === "hi"
                ? t.pages.contactTitle
                : "Get in touch"}
          </h1>
          {available ? (
            <div className="rows">
              {isSet(store.profile.hours) && (
                <div className="row">
                  <span className="row-label">
                    {locale === "hi" ? "समय" : "Hours"}
                  </span>
                  <span>{store.profile.hours}</span>
                </div>
              )}
              {isSet(store.profile.address) && (
                <div className="row">
                  <span className="row-label">
                    {locale === "hi" ? "पता" : "Address"}
                  </span>
                  {hasRealMap ? (
                    <a
                      className="link"
                      href={mapsHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {store.profile.address} ↗
                    </a>
                  ) : (
                    <span>{store.profile.address}</span>
                  )}
                </div>
              )}
              <div className="row">
                <span className="row-label">
                  {locale === "hi" ? "फ़ोन" : "Phone"}
                </span>
                {phoneIsSet ? (
                  <a className="link" href={telHref()}>
                    {shop.phone}
                  </a>
                ) : (
                  <span>
                    {store.profile.displayPhone || t.common.notSet}{" "}
                    <span className="badge badge-demo">{t.common.sampleBadge}</span>
                  </span>
                )}
              </div>
              {isSet(store.profile.email) && (
                <div className="row">
                  <span className="row-label">
                    {locale === "hi" ? "ईमेल" : "Email"}
                  </span>
                  <span>{store.profile.email}</span>
                </div>
              )}
              {whatsappIsSet && (
                <div className="row">
                  <a
                    className="btn"
                    href={waHref("Hello " + store.profile.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {locale === "hi"
                      ? "WhatsApp पर संदेश भेजें"
                      : "Message on WhatsApp"}
                  </a>
                </div>
              )}
            </div>
          ) : (
            <p className="lede">
              {visit
                ? "Address and opening hours are not configured yet."
                : "Phone and WhatsApp enquiries are not configured yet."}{" "}
              You can still browse indicative stock availability and disclosures.
            </p>
          )}
          <div className="actions">
            <Link className="btn" href="/stock">
              {t.home.ctaMedicines}
            </Link>
            <Link className="btn btn-secondary" href="/disclosures">
              {t.nav.disclosures}
            </Link>
            <Link className="link" href="/pharmacists">
              {t.nav.pharmacists}
            </Link>
          </div>
        </div>
        <div className="shop-photo" aria-hidden="true" />
      </div>
    </section>
  );
}
