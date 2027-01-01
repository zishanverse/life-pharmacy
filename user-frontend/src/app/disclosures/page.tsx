"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  ExternalLink,
  FileWarning,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import { PharmacyLogo } from "@/components/pharmacy-logo";
import {
  computeInventorySummary,
  isInventoryStale,
} from "@/lib/inventory";
import {
  getLicenceRenewalStatus,
  shop,
  type LicenceRenewalState,
} from "@/lib/shop";

function renewalBadgeClass(state: LicenceRenewalState): string {
  if (state === "valid") return "badge badge-fresh";
  if (state === "expiring_soon") return "badge badge-low-stock";
  if (state === "expired") return "badge badge-out-of-stock";
  return "badge badge-unavailable";
}

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function DisclosuresPage() {
  const { store, hydrated } = useDemoStore();
  const { locale, t } = useLanguage();

  const summary = computeInventorySummary(store.medicines);
  const staleness = isInventoryStale(
    store.lastPublishedAt,
    shop.inventorySettings.staleAfterDays,
  );
  const isHospital = store.profile.pharmacyType === "HOSPITAL";
  const primaryHolder =
    store.licences[0]?.holderName ||
    (locale === "hi" ? "लाइसेंस विवरण में देखें" : "See licence schedule below");
  const grievance = store.profile.grievanceContact ?? shop.grievanceContact;

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <div className="disclosure-hero">
          <p className="label">
            {locale === "hi"
              ? "UP FSDA एवं फ़ार्मेसी अधिनियम प्रकटीकरण"
              : "UP FSDA & Pharmacy Act Disclosure Center"}
          </p>
          <h1>{t.disclosures.title}</h1>
          <p className="lede">{t.disclosures.subtitle}</p>
        </div>

        <div className="notice-box notice-warning" role="alert">
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: "2px" }} />
            <div>
              <strong>
                {locale === "hi"
                  ? "नमूना डेटा — सरकार द्वारा अनुमोदित या कानूनी रूप से प्रमाणित नहीं"
                  : "SAMPLE DATA — NOT GOVERNMENT APPROVED OR LEGALLY CERTIFIED"}
              </strong>
              <p style={{ margin: "4px 0 0", fontSize: "14px" }}>
                {locale === "hi"
                  ? "यह पेज बिना लॉगिन के सार्वजनिक रूप से पठनीय है। लाइव उपयोग से पहले सभी काल्पनिक विवरण सत्यापित दस्तावेज़ों से बदलें।"
                  : "This page is publicly readable without login. Replace all sample records with verified documents before live production use."}
              </p>
            </div>
          </div>
        </div>

        {/* A. Pharmacy Identity */}
        <article className="disclosure-card" style={{ marginTop: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <PharmacyLogo
                logoUrl={store.profile.logoUrl}
                name={store.profile.name}
                size={48}
              />
              <div>
                <h2 style={{ margin: 0, fontSize: "22px" }}>
                  {locale === "hi" ? "A. फ़ार्मेसी पहचान" : "A. Pharmacy Identity"}
                </h2>
                <p style={{ color: "#4A6270", fontSize: "14px", margin: "2px 0 0" }}>
                  {store.profile.name}
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <span className={`badge ${isHospital ? "badge-hospital" : "badge-fresh"}`}>
                {isHospital ? "HOSPITAL" : "RETAIL"}
              </span>
              {shop.demoMode && (
                <span className="badge badge-demo">{t.common.demoDataBadge}</span>
              )}
            </div>
          </div>

          <div className="rows" style={{ marginTop: "18px", maxWidth: "none" }}>
            <div className="row">
              <span className="row-label">{locale === "hi" ? "पंजीकृत नाम" : "Registered Name"}</span>
              <span>{store.profile.name}</span>
            </div>
            <div className="row">
              <span className="row-label">{t.disclosures.holderLabel}</span>
              <span>{primaryHolder}</span>
            </div>
            <div className="row">
              <span className="row-label">{t.disclosures.premisesLabel}</span>
              <span>{store.profile.address}</span>
            </div>
            <div className="row">
              <span className="row-label">{locale === "hi" ? "खुलने का समय" : "Opening Hours"}</span>
              <span>{store.profile.hours}</span>
            </div>
            <div className="row">
              <span className="row-label">{locale === "hi" ? "संपर्क" : "Contact"}</span>
              <span>
                {store.profile.displayPhone || t.common.notSet} ·{" "}
                {store.profile.email || t.common.notSet}
              </span>
            </div>
            <div className="row">
              <span className="row-label">{t.disclosures.grievanceHeading}</span>
              <span>
                {grievance.name} · {grievance.phone} ·{" "}
                {grievance.email} ({grievance.hours})
              </span>
            </div>
          </div>
        </article>

        {/* B. Drug Licences Table */}
        <article className="disclosure-card" style={{ marginTop: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <h2 style={{ margin: 0, fontSize: "22px" }}>
              {locale === "hi"
                ? "B. ड्रग लाइसेंस (फ़ॉर्म 20 / 21 / 20B / 21B)"
                : "B. Drug Licences (Forms 20 / 21 / 20B / 21B)"}
            </h2>
            <span className="badge badge-unverified">{t.common.sampleBadge}</span>
          </div>
          <p style={{ color: "#4A6270", fontSize: "14px", marginTop: "8px" }}>
            {t.disclosures.licencesNote} {t.disclosures.redactedNote}
          </p>

          <div className="table-wrap" style={{ marginTop: "14px" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{locale === "hi" ? "फ़ॉर्म / श्रेणी" : "Form / Category"}</th>
                  <th>{t.disclosures.licenceNumberLabel}</th>
                  <th>{t.disclosures.holderLabel}</th>
                  <th>{t.disclosures.issuedByLabel}</th>
                  <th>{t.disclosures.validityLabel}</th>
                  <th>{t.disclosures.documentLabel}</th>
                </tr>
              </thead>
              <tbody>
                {store.licences.map((lic) => {
                  const status = getLicenceRenewalStatus(lic.validUntil);
                  return (
                    <tr key={lic.id}>
                      <td>
                        <strong>{lic.formType}</strong>
                        <div style={{ fontSize: "12px", color: "#4A6270" }}>
                          {lic.category}
                          {lic.isSample ? ` · ${t.common.sampleBadge}` : ""}
                        </div>
                      </td>
                      <td style={{ fontFamily: "monospace", fontSize: "13px" }}>
                        {lic.licenceNumber}
                      </td>
                      <td>
                        <div>{lic.holderName}</div>
                        <div style={{ fontSize: "12px", color: "#4A6270" }}>
                          {lic.label}
                        </div>
                      </td>
                      <td>{lic.issuedBy}</td>
                      <td>
                        <div style={{ fontSize: "13px" }}>
                          {lic.validFrom || "—"} → {lic.validUntil || "—"}
                        </div>
                        <span
                          className={renewalBadgeClass(status.state)}
                          style={{ marginTop: "6px" }}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td style={{ maxWidth: "240px", fontSize: "13px" }}>
                        {lic.documentUrl ? (
                          <a
                            className="link"
                            href={lic.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {locale === "hi" ? "संपादित स्कैन देखें" : "View redacted scan"}{" "}
                            <ExternalLink size={12} style={{ verticalAlign: "middle" }} />
                          </a>
                        ) : (
                          <span style={{ color: "#4A6270" }}>
                            {lic.documentPreviewNote || t.disclosures.redactedNote}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: "13px", color: "#4A6270", marginTop: "10px" }}>
            {locale === "hi"
              ? "नोट: अपलोड से पहले व्यक्तिगत मोबाइल, आधार या अन्य संवेदनशील जानकारी को अनिवार्य रूप से छिपाएँ (redact करें)।"
              : "Important: Sensitive personal fields (signatures, IDs, private contact numbers) must be redacted before uploading any licence scan publicly."}
          </p>
        </article>

        {/* C. Registered Pharmacists */}
        <article className="disclosure-card" style={{ marginTop: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <h2 style={{ margin: 0, fontSize: "22px" }}>
              {locale === "hi" ? "C. पंजीकृत फ़ार्मासिस्ट" : "C. Registered Pharmacists"}
            </h2>
            <Link className="btn btn-secondary btn-sm" href="/pharmacists">
              {locale === "hi" ? "सभी विवरण देखें" : "Full directory"}{" "}
              <ArrowUpRight size={14} />
            </Link>
          </div>
          <p style={{ color: "#4A6270", fontSize: "14px", marginTop: "8px" }}>
            {t.disclosures.pharmacistsNote}
          </p>

          <div className="pharmacist-grid" style={{ marginTop: "16px" }}>
            {store.pharmacists.map((ph) => (
              <div key={ph.id} className="pharmacist-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ph.photoUrl || "/demo-pharmacist-1.svg"}
                  alt={`${ph.name} ${ph.isSample ? "(sample illustration)" : "portrait"}`}
                  width={88}
                  height={88}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                    <strong style={{ fontSize: "17px" }}>{ph.name}</strong>
                    {ph.isSample && (
                      <span className="badge badge-demo">
                        {locale === "hi" ? "नमूना चित्र" : "SAMPLE ILLUSTRATION"}
                      </span>
                    )}
                  </div>
                  <p style={{ margin: "4px 0", fontSize: "14px", color: "#0B4F6C", fontWeight: 600 }}>
                    {ph.role} · {ph.qualification}
                  </p>
                  <p style={{ margin: "2px 0", fontSize: "13px" }}>
                    {t.disclosures.registrationLabel}:{" "}
                    <span style={{ fontFamily: "monospace" }}>{ph.registrationNumber}</span>
                  </p>
                  <p style={{ margin: "2px 0", fontSize: "13px", color: "#4A6270" }}>
                    {t.disclosures.dutyHoursLabel}: {ph.dutyHours}
                  </p>
                  <p style={{ margin: "6px 0 0", fontSize: "12px", color: ph.photoConsentConfirmed ? "#14532d" : "#854d0e" }}>
                    {ph.photoConsentConfirmed
                      ? locale === "hi"
                        ? "फ़ोटो प्रकाशन सहमति दर्ज"
                        : "Photo publication consent recorded"
                      : t.disclosures.consentPending}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* D. Weekly Medicine Stock Status */}
        <article className="disclosure-card" style={{ marginTop: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <h2 style={{ margin: 0, fontSize: "22px" }}>
              {locale === "hi"
                ? "D. साप्ताहिक दवा स्टॉक स्थिति"
                : "D. Weekly Medicine Stock Status"}
            </h2>
            <span className={`badge ${staleness.stale ? "badge-stale" : "badge-fresh"}`}>
              {hydrated
                ? staleness.stale
                  ? t.common.staleBadge
                  : t.common.freshBadge
                : t.common.loading}
            </span>
          </div>

          <p style={{ fontSize: "14px", color: "#4A6270", marginTop: "8px" }}>
            {t.inventory.lastPublishedLabel}:{" "}
            <strong>{hydrated ? formatDateTime(store.lastPublishedAt) : "—"}</strong>
            {hydrated && staleness.daysAgo !== null
              ? ` (${staleness.daysAgo}d ago)`
              : ""}
          </p>

          {hydrated && staleness.stale && (
            <div className="notice-box notice-warning" style={{ marginTop: "12px" }}>
              <strong>{t.inventory.staleBannerTitle}</strong>
              <p style={{ margin: "4px 0 0", fontSize: "14px" }}>
                {t.inventory.staleBannerBody}
              </p>
            </div>
          )}

          <div className="kpi-grid" style={{ marginTop: "16px", marginBottom: "8px" }}>
            <div className="kpi-card">
              <span>{t.inventory.statusLabels.in_stock}</span>
              <strong style={{ color: "#0F5E3C" }}>{summary.inStock}</strong>
            </div>
            <div className="kpi-card">
              <span>{t.inventory.statusLabels.low_stock}</span>
              <strong style={{ color: "#8A4B08" }}>{summary.lowStock}</strong>
            </div>
            <div className="kpi-card">
              <span>{t.inventory.statusLabels.out_of_stock}</span>
              <strong style={{ color: "#9A2222" }}>{summary.outOfStock}</strong>
            </div>
            <div className="kpi-card">
              <span>{t.inventory.statusLabels.data_unavailable}</span>
              <strong style={{ color: "#3F5562" }}>{summary.dataUnavailable}</strong>
            </div>
          </div>

          <div className="actions" style={{ marginTop: "16px" }}>
            <Link className="btn btn-sm" href="/stock">
              {t.home.ctaMedicines} <ArrowUpRight size={14} />
            </Link>
          </div>
        </article>

        {/* E. Hospital vs Retail Price Disclosure */}
        <article className="disclosure-card" style={{ marginTop: "24px" }}>
          <h2 style={{ margin: 0, fontSize: "22px" }}>
            {locale === "hi"
              ? "E. अस्पताल बनाम खुदरा मूल्य प्रकटीकरण"
              : "E. Hospital vs Retail Price Disclosure"}
          </h2>
          <p style={{ marginTop: "10px", fontSize: "15px", color: "#3f5562" }}>
            {locale === "hi"
              ? "UP FSDA आदेश 838 बिंदु 3 के अनुसार 5-कॉलम PTR/PTC मूल्य सूची अस्पताल/इन-पेशेंट फ़ार्मेसियों पर लागू बताई गई है, तथा DPCO 2013 पैरा 25 मूल्य सूची प्रदर्शन से संबंधित है। खुदरा मोड में PTR/PTC खरीद मूल्य गोपनीय रखे जाते हैं जब तक अधिकृत न किया जाए।"
              : "Under UP FSDA Order 838 (Pt 3), the 5-column PTR/PTC price-list table applies to hospital/in-patient pharmacies; DPCO 2013 Para 25 governs price-list display. In Retail Mode, PTR/PTC procurement prices stay strictly private unless authorized."}
          </p>
          <p style={{ marginTop: "8px", fontSize: "14px", color: "#4A6270" }}>
            {locale === "hi" ? "वर्तमान मोड:" : "Current mode:"}{" "}
            <strong>{store.profile.pharmacyType}</strong>
            {store.profile.pharmacyType === "RETAIL" &&
              !store.profile.allowRetailProcurementPrices &&
              (locale === "hi"
                ? " (PTR/PTC सुरक्षित रूप से छिपा हुआ)"
                : " (PTR/PTC strictly hidden)")}
          </p>
          <div className="actions" style={{ marginTop: "14px" }}>
            <Link className="btn btn-secondary btn-sm" href="/hospital-prices">
              {t.nav.hospitalPrices} <ArrowUpRight size={14} />
            </Link>
          </div>
        </article>

        {/* F. Official PvPI ADR Reporting (SEPARATE from Pharmacy Website QR!) */}
        <article className="adr-card" style={{ marginTop: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: "22px", display: "flex", alignItems: "center", gap: "8px" }}>
              <ShieldAlert size={22} />
              {locale === "hi"
                ? "F. आधिकारिक PvPI ADR (दुष्प्रभाव) रिपोर्टिंग"
                : "F. Official PvPI ADR Reporting"}
            </h2>
            <span className="badge badge-mandatory">
              {t.qr.adrPosterBadge}
            </span>
          </div>
          <p style={{ marginTop: "10px", fontSize: "15px" }}>
            {t.disclosures.adrNote}
          </p>
          <div className="rows" style={{ marginTop: "14px", maxWidth: "none" }}>
            <div className="row">
              <span className="row-label">{t.qr.adrHelplineLabel}</span>
              <a className="link" href={shop.adrReporting.phoneHref} style={{ fontWeight: 700 }}>
                <Phone size={15} style={{ verticalAlign: "middle", marginRight: "6px" }} />
                {shop.adrReporting.helpline}
              </a>
            </div>
            <div className="row">
              <span className="row-label">{t.qr.adrEmailLabel}</span>
              <a className="link" href={`mailto:${shop.adrReporting.email}`}>
                {shop.adrReporting.email}
              </a>
            </div>
            <div className="row">
              <span className="row-label">{t.qr.adrPortalLabel}</span>
              <a
                className="link"
                href={shop.adrReporting.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                www.adrmsipc.in <ExternalLink size={12} style={{ verticalAlign: "middle" }} />
              </a>
            </div>
            <div className="row">
              <span className="row-label">{t.qr.adrCircularLabel}</span>
              <span>{shop.adrReporting.circularRef}</span>
            </div>
          </div>
          <div className="notice-box notice-info" style={{ marginTop: "14px" }}>
            <p style={{ margin: 0, fontSize: "14px" }}>
              <strong>
                {locale === "hi"
                  ? "कोई अनौपचारिक ADR QR यहाँ तैयार नहीं किया जाता।"
                  : "No unofficial ADR QR code is generated on this website."}{" "}
              </strong>
              {t.qr.adrSeparateNotice}
            </p>
          </div>
          <div className="actions" style={{ marginTop: "14px" }}>
            <a
              className="btn btn-sm"
              href={shop.adrReporting.officialPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.qr.adrDownloadOfficialPdf} <ExternalLink size={14} />
            </a>
            <Link className="btn btn-secondary btn-sm" href="/qr">
              {t.nav.qrPoster}
            </Link>
          </div>
        </article>

        {/* G. Regulatory Uncertainties & Verification Notes */}
        <article className="disclosure-card" style={{ marginTop: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <FileWarning size={20} color="#854d0e" />
            <h2 style={{ margin: 0, fontSize: "22px" }}>
              {locale === "hi"
                ? "G. विनियामक अनिश्चितताएँ व सत्यापन टिप्पणियाँ"
                : "G. Regulatory Uncertainties & Verification Notes"}
            </h2>
            <span className="badge badge-unverified">{t.common.unverifiedBadge}</span>
          </div>
          <ul style={{ marginTop: "14px", paddingLeft: "20px", display: "grid", gap: "8px", fontSize: "14px", color: "#3f5562" }}>
            <li>
              <strong>information.up.gov.in PDF (404):</strong>{" "}
              {locale === "hi"
                ? "दिया गया आधिकारिक प्रेस PDF लिंक HTTP 404 लौटाता है और सीधे सत्यापित नहीं हो सका।"
                : "The provided official UP Govt press PDF link returned HTTP 404 and could not be verified directly."}
            </li>
            <li>
              <strong>FSDA Order 838 (watermarked scan):</strong>{" "}
              {locale === "hi"
                ? "आदेश 838 तीसरे पक्ष के वॉटरमार्क स्कैन से पढ़ा गया; fsdaup.gov.in पर मूल प्रति सत्यापित नहीं है।"
                : "Order 838 was reviewed via a third-party watermarked Hindi scan; an unwatermarked official copy from fsdaup.gov.in has not been verified."}
            </li>
            <li>
              <strong>Circular 3208 (secondary only):</strong>{" "}
              {locale === "hi"
                ? "परिपत्र FSDA/OC/2026-27/3208 केवल द्वितीयक समाचार/ब्लॉग स्रोतों से ज्ञात है और तिथियों में अंतर है (01.10.2026 बनाम 06.10.2026)।"
                : "Circular FSDA/OC/2026-27/3208 appears only in secondary news/blog summaries with conflicting dates (01.10.2026 vs 06.10.2026)."}
            </li>
            <li>
              <strong>Standalone retail PTR/PTC conflict:</strong>{" "}
              {locale === "hi"
                ? "आदेश 838 बिंदु 3 PTR/PTC को अस्पताल फ़ार्मेसियों तक सीमित करता है, जबकि कुछ तृतीय-पक्ष सारांश सभी खुदरा स्टोर पर लागू बताते हैं।"
                : "Order 838 Pt 3 scopes PTR/PTC to hospital/in-patient pharmacies, whereas some secondary summaries claim standalone retail coverage."}
            </li>
            <li>
              <strong>Enforcement deadline &amp; local confirmation:</strong>{" "}
              {locale === "hi"
                ? "आदेश 838 स्कैन में लागू होने की तिथि (1 नवम्बर 2026) दर्ज नहीं है। लाइव लॉन्च से पहले स्थानीय ड्रग इंस्पेक्टर से पुष्टि आवश्यक है।"
                : "Order 838 does not print an enforcement deadline (media cites 1 Nov 2026). Confirm enforcement scope, weekly stock columns, and grace periods with the local Drug Inspector."}
            </li>
            <li>
              <strong>W.P.(C) No. 717/2026 reference:</strong>{" "}
              {locale === "hi"
                ? "आदेश में उल्लिखित याचिका संख्या की ड्रग-प्राइसिंग से संबद्धता सार्वजनिक खोज में सत्यापित नहीं हुई।"
                : "Docket linkage of Supreme Court W.P.(C) No. 717/2026 to drug pricing could not be independently confirmed."}
            </li>
          </ul>
        </article>
      </div>
    </section>
  );
}
