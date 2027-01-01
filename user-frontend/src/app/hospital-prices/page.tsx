"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  ExternalLink,
  FileText,
  Lock,
  Search,
} from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import { filterAndSortMedicines } from "@/lib/inventory";
import { canShowProcurementPrices, formatInr, shop } from "@/lib/shop";

function formatDate(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function HospitalPricesPage() {
  const { store, hydrated } = useDemoStore();
  const { locale, t } = useLanguage();

  // Demo-only local preview toggle so presenters can showcase Retail ⇄ Hospital
  // without altering the stored store profile inadvertently.
  const [previewOverride, setPreviewOverride] = useState<
    "RETAIL" | "HOSPITAL" | null
  >(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const effectiveType = previewOverride ?? store.profile.pharmacyType;
  const showPrices = canShowProcurementPrices(
    effectiveType,
    previewOverride === "RETAIL"
      ? false
      : store.profile.allowRetailProcurementPrices,
  );

  const categories = useMemo(() => {
    const set = new Set<string>(shop.stock);
    for (const item of store.medicines) {
      if (item.category) set.add(item.category);
    }
    return Array.from(set);
  }, [store.medicines]);

  const filtered = useMemo(
    () =>
      filterAndSortMedicines(store.medicines, {
        search: query,
        category,
        sortBy: "manufacturer",
        sortDir: "asc",
      }),
    [store.medicines, query, category],
  );

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <div className="disclosure-hero">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "8px" }}>
            <p className="label" style={{ margin: 0 }}>{t.nav.hospitalPrices}</p>
            <span className={`badge ${showPrices ? "badge-hospital" : "badge-fresh"}`}>
              {effectiveType}
              {previewOverride ? " · DEMO PREVIEW" : ""}
            </span>
          </div>
          <h1>{t.hospitalPrices.title}</h1>
          <p className="lede">{t.hospitalPrices.subtitle}</p>
        </div>

        {/* Demo Mode Preview Switcher */}
        <div className="disclosure-card" style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
            <div>
              <strong style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "15px" }}>
                <Building2 size={17} color="#0B4F6C" />
                {locale === "hi"
                  ? "डेमो मोड पूर्वावलोकन स्विच (केवल इस पेज पर)"
                  : "Demo Mode Preview Switch (page preview only)"}
              </strong>
              <p style={{ margin: "3px 0 0", fontSize: "13px", color: "#4A6270" }}>
                {locale === "hi"
                  ? `सहेजा गया मोड: ${store.profile.pharmacyType}। सेल्स डेमो में खुदरा और अस्पताल दृश्य की तुलना करने के लिए स्विच करें।`
                  : `Saved store mode: ${store.profile.pharmacyType}. Toggle below to demonstrate Retail vs Hospital disclosures live.`}
              </p>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className={`btn btn-sm ${effectiveType === "RETAIL" ? "" : "btn-secondary"}`}
                onClick={() => setPreviewOverride("RETAIL")}
                aria-pressed={effectiveType === "RETAIL"}
              >
                {locale === "hi" ? "खुदरा (RETAIL)" : "Retail Mode"}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${effectiveType === "HOSPITAL" ? "" : "btn-secondary"}`}
                onClick={() => setPreviewOverride("HOSPITAL")}
                aria-pressed={effectiveType === "HOSPITAL"}
              >
                {locale === "hi" ? "अस्पताल (HOSPITAL)" : "Hospital Mode"}
              </button>
              {previewOverride && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setPreviewOverride(null)}
                >
                  {t.common.reset}
                </button>
              )}
            </div>
          </div>
        </div>

        {!showPrices ? (
          /* Retail Mode Strict Guard — NO PTR/PTC values rendered in DOM */
          <div className="disclosure-card" style={{ paddingBlock: "36px" }}>
            <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  background: "#e6f0f4",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <Lock size={22} color="#0B4F6C" />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: "22px" }}>
                  {t.hospitalPrices.retailGuardTitle}
                </h2>
                <p style={{ margin: "8px 0 12px", color: "#3f5562", maxWidth: "65ch" }}>
                  {t.hospitalPrices.retailGuardBody}
                </p>
                <p style={{ margin: "0 0 18px", fontSize: "14px", color: "#4A6270", maxWidth: "65ch" }}>
                  {locale === "hi"
                    ? "UP FSDA आदेश 838 बिंदु 3 में 5-कॉलम PTR/PTC तालिका अस्पताल/इन-पेशेंट फ़ार्मेसियों के लिए बताई गई है। खुदरा स्टोर गोपनीय खरीद मूल्य स्वतः प्रदर्शित नहीं करते।"
                    : "UP FSDA Order 838 Pt 3 specifies the 5-column PTR/PTC table for hospital/in-patient pharmacies. Standalone retail stores keep confidential procurement prices hidden unless legally required or owner-authorized."}
                </p>
                <div className="actions" style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setPreviewOverride("HOSPITAL")}
                  >
                    {locale === "hi"
                      ? "अस्पताल मोड पूर्वावलोकन देखें"
                      : "Preview Hospital Mode"}
                  </button>
                  <Link className="btn btn-secondary btn-sm" href="/stock">
                    {t.nav.medicines}
                  </Link>
                  <Link className="btn btn-ghost btn-sm" href="/disclosures">
                    {t.nav.disclosures}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Hospital Mode — Exact 5-column UP FSDA Order 838 Price List */
          <>
            <div className="notice-box notice-warning" style={{ marginBottom: "18px" }}>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: "2px" }} />
                <div style={{ fontSize: "14px" }}>
                  <strong>
                    {locale === "hi"
                      ? "अस्पताल फ़ार्मेसी मूल्य प्रकटीकरण (नमूना डेटा)"
                      : "Hospital Pharmacy Price Disclosure (Sample Data)"}
                  </strong>
                  <p style={{ margin: "3px 0 0" }}>
                    {t.hospitalPrices.disclaimer}{" "}
                    {locale === "hi"
                      ? "अस्पताल विन्यास में आवश्यक UP FSDA प्रकटीकरण को चुपचाप छिपाया नहीं जा सकता।"
                      : "Hospital pharmacy configurations must not silently hide required Order 838 disclosures."}
                  </p>
                </div>
              </div>
            </div>

            <div className="filter-bar">
              <div style={{ position: "relative", flex: "1 1 260px", minWidth: "200px" }}>
                <Search
                  size={16}
                  aria-hidden="true"
                  style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#4A6270" }}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.inventory.searchPlaceholder}
                  aria-label={t.inventory.searchPlaceholder}
                  style={{ width: "100%", paddingLeft: "40px" }}
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label={t.inventory.allCategories}
              >
                <option value="all">{t.inventory.allCategories}</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <p style={{ fontSize: "13px", color: "#4A6270", marginBlock: "10px" }}>
              {locale === "hi" ? "मूल्य प्रकाशन तिथि:" : "Price publication date:"}{" "}
              <strong>{hydrated ? formatDate(store.lastPublishedAt) : "—"}</strong> ·{" "}
              <strong>{filtered.length}</strong>{" "}
              {locale === "hi" ? "आइटम" : "items"}
            </p>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Manufacturer name</th>
                    <th>Brand name</th>
                    <th>Generic Drug Name</th>
                    <th>PTR - Price to Retail (Hospital)</th>
                    <th>PTC - Price to Consumer</th>
                    <th>{locale === "hi" ? "पैक / इकाई" : "Pack / Unit"}</th>
                    <th>MRP</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((med) => (
                    <tr key={med.id}>
                      <td>{med.manufacturer}</td>
                      <td>
                        <strong>{med.brandName}</strong>
                        <div style={{ fontSize: "12px", color: "#4A6270" }}>
                          {med.medicineName}
                        </div>
                      </td>
                      <td>{med.genericName}</td>
                      <td style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                        {formatInr(med.ptr)}
                      </td>
                      <td style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                        {formatInr(med.ptc)}
                      </td>
                      <td>
                        <div>{med.packSize}</div>
                        <div style={{ fontSize: "12px", color: "#4A6270" }}>
                          {med.pricingUnit}
                        </div>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {formatInr(med.mrp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Manufacturer / Importer Price-List Documents */}
            <article className="disclosure-card" style={{ marginTop: "24px" }}>
              <h2 style={{ margin: 0, fontSize: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
                <FileText size={19} color="#0B4F6C" />
                {t.hospitalPrices.docsHeading}
              </h2>
              <p style={{ color: "#4A6270", fontSize: "14px", marginTop: "6px" }}>
                {t.hospitalPrices.docsNote}
              </p>

              <div className="table-wrap" style={{ marginTop: "14px" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{locale === "hi" ? "दस्तावेज़ शीर्षक" : "Document Title"}</th>
                      <th>{t.hospitalPrices.publisher}</th>
                      <th>{t.hospitalPrices.effectiveDate}</th>
                      <th>{locale === "hi" ? "लिंक / टिप्पणी" : "Link / Note"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.priceListDocuments.map((doc) => (
                      <tr key={doc.id}>
                        <td>
                          <strong>{doc.title}</strong>
                          {doc.isSample && (
                            <span className="badge badge-demo" style={{ marginLeft: "8px" }}>
                              {t.common.sampleBadge}
                            </span>
                          )}
                        </td>
                        <td>{doc.publisher}</td>
                        <td style={{ whiteSpace: "nowrap" }}>{doc.effectiveDate}</td>
                        <td>
                          {doc.documentUrl ? (
                            <a
                              className="link"
                              href={doc.documentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              PDF <ExternalLink size={12} style={{ verticalAlign: "middle" }} />
                            </a>
                          ) : (
                            <span style={{ color: "#4A6270", fontSize: "13px" }}>
                              {doc.note || t.hospitalPrices.noDocUploaded}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </>
        )}
      </div>
    </section>
  );
}
