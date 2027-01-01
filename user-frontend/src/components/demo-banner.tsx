"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { shop } from "@/lib/shop";
import { useLanguage } from "./language-provider";

export function DemoBanner() {
  const { t } = useLanguage();

  if (!shop.demoMode) {
    return null;
  }

  return (
    <div className="demo-banner print-hidden" role="region" aria-label="Demo mode notice">
      <div className="shell demo-banner__inner">
        <p className="demo-banner__text">
          <AlertTriangle size={15} aria-hidden="true" className="demo-banner__icon" />
          <strong className="demo-banner__tag">{t.common.demoDataBadge}</strong>
          <span>{t.common.demoBanner}</span>
        </p>
        <div className="demo-banner__links">
          <Link href="/disclosures">{t.nav.disclosures}</Link>
          <Link href="/admin">{t.nav.admin}</Link>
        </div>
      </div>
    </div>
  );
}
