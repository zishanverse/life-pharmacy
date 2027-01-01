"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpDown,
  LayoutGrid,
  MessageCircle,
  Search,
  Table as TableIcon,
} from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import {
  filterAndSortMedicines,
  isInventoryStale,
  stripProcurementPrices,
  type MedicineRecord,
  type MedicineSortField,
  type StockStatus,
} from "@/lib/inventory";
import { formatInr, shop, waHref, whatsappIsSet } from "@/lib/shop";

function statusBadgeClass(status: StockStatus): string {
  switch (status) {
    case "in_stock":
      return "badge badge-in-stock";
    case "low_stock":
      return "badge badge-low-stock";
    case "out_of_stock":
      return "badge badge-out-of-stock";
    case "data_unavailable":
    default:
      return "badge badge-unavailable";
  }
}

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

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StockCatalogInner() {
  const { store, hydrated } = useDemoStore();
  const { locale, t } = useLanguage();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "all";

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [stockStatus, setStockStatus] = useState<StockStatus | "all">("all");
  const [sortBy, setSortBy] = useState<MedicineSortField>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(
    shop.inventorySettings.defaultPageSize || 12,
  );
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  // Defensively strip PTR/PTC procurement prices on the public stock listing.
  const safeMedicines: MedicineRecord[] = useMemo(
    () => store.medicines.map(stripProcurementPrices),
    [store.medicines],
  );

  const categories = useMemo(() => {
    const set = new Set<string>(shop.stock);
    for (const item of safeMedicines) {
      if (item.category) set.add(item.category);
    }
    return Array.from(set);
  }, [safeMedicines]);

  const filtered = useMemo(
    () =>
      filterAndSortMedicines(safeMedicines, {
        search: query,
        category,
        stockStatus,
        sortBy,
        sortDir,
      }),
    [safeMedicines, query, category, stockStatus, sortBy, sortDir],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const staleness = isInventoryStale(
    store.lastPublishedAt,
    shop.inventorySettings.staleAfterDays,
  );

  const showQty = Boolean(store.profile.showQuantityPublicly);
  const showMrp = Boolean(store.profile.showMrpPublicly);

  function resetFilters() {
    setQuery("");
    setCategory("all");
    setStockStatus("all");
    setSortBy("name");
    setSortDir("asc");
    setPage(1);
  }

  function enquiryHref(med: MedicineRecord): string {
    if (whatsappIsSet) {
      return waHref(
        `Hello ${store.profile.name}, is ${med.medicineName} (${med.packSize}) currently available?`,
      );
    }
    return `/contact`;
  }

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <div className="disclosure-hero">
          <p className="label">{t.nav.medicines}</p>
          <h1>{t.inventory.title}</h1>
          <p className="lede">{t.inventory.subtitle}</p>
        </div>

        {/* Synthetic Demo & Freshness Banners */}
        <div className="notice-box notice-warning" style={{ marginBottom: "14px" }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: "2px" }} />
            <div>
              <strong>
                {locale === "hi"
                  ? "डेमो सिंथेटिक इन्वेंट्री — केवल सांकेतिक, रीयल-टाइम नहीं"
                  : "DEMO SYNTHETIC INVENTORY — Indicative only, NOT real-time"}
              </strong>
              <p style={{ margin: "3px 0 0", fontSize: "14px" }}>
                {t.inventory.noOrderingNote} {t.inventory.unavailableNote}
              </p>
            </div>
          </div>
        </div>

        {hydrated && (
          <div
            className={`notice-box ${staleness.stale ? "notice-warning" : "notice-info"}`}
            style={{ marginBottom: "20px" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <div>
                <strong>
                  {staleness.stale
                    ? t.inventory.staleBannerTitle
                    : t.inventory.freshBannerTitle}
                </strong>
                <div style={{ fontSize: "14px", marginTop: "2px" }}>
                  {t.inventory.lastPublishedLabel}:{" "}
                  <strong>{store.lastPublishedAt ? formatDateTime(store.lastPublishedAt) : t.inventory.neverPublished}</strong>
                  {staleness.daysAgo !== null ? ` (${staleness.daysAgo}d ago)` : ""}
                </div>
                {staleness.stale && (
                  <p style={{ margin: "4px 0 0", fontSize: "14px" }}>
                    {t.inventory.staleBannerBody}
                  </p>
                )}
              </div>
              <span className={`badge ${staleness.stale ? "badge-stale" : "badge-fresh"}`}>
                {staleness.stale ? t.common.staleBadge : t.common.freshBadge}
              </span>
            </div>
          </div>
        )}

        {/* Filter Bar */}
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
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.inventory.searchPlaceholder}
              aria-label={t.inventory.searchPlaceholder}
              style={{ width: "100%", paddingLeft: "40px" }}
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label={t.inventory.allCategories}
          >
            <option value="all">{t.inventory.allCategories}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={stockStatus}
            onChange={(e) => {
              setStockStatus(e.target.value as StockStatus | "all");
              setPage(1);
            }}
            aria-label={t.inventory.allStatuses}
          >
            <option value="all">{t.inventory.allStatuses}</option>
            <option value="in_stock">{t.inventory.statusLabels.in_stock}</option>
            <option value="low_stock">{t.inventory.statusLabels.low_stock}</option>
            <option value="out_of_stock">{t.inventory.statusLabels.out_of_stock}</option>
            <option value="data_unavailable">{t.inventory.statusLabels.data_unavailable}</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as MedicineSortField);
              setPage(1);
            }}
            aria-label={t.inventory.sortLabel}
          >
            <option value="name">{t.inventory.sortName}</option>
            <option value="generic">{t.inventory.sortGeneric}</option>
            <option value="manufacturer">{t.inventory.sortManufacturer}</option>
            {showMrp && <option value="mrp">{t.inventory.sortMrp}</option>}
            <option value="status">{t.inventory.sortStatus}</option>
            <option value="updated">{t.inventory.sortUpdated}</option>
          </select>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
            aria-label={`Sort direction: ${sortDir}`}
            title={sortDir === "asc" ? "Ascending" : "Descending"}
          >
            <ArrowUpDown size={14} /> {sortDir === "asc" ? "A–Z" : "Z–A"}
          </button>

          <div style={{ display: "inline-flex", gap: "6px" }} role="group" aria-label="View mode">
            <button
              type="button"
              className={`btn btn-sm ${viewMode === "table" ? "" : "btn-secondary"}`}
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
            >
              <TableIcon size={14} /> {locale === "hi" ? "तालिका" : "Table"}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewMode === "cards" ? "" : "btn-secondary"}`}
              onClick={() => setViewMode("cards")}
              aria-pressed={viewMode === "cards"}
            >
              <LayoutGrid size={14} /> {locale === "hi" ? "कार्ड" : "Cards"}
            </button>
          </div>
        </div>

        {/* Meta strip */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBlock: "14px", fontSize: "14px", color: "#4A6270" }}>
          <span>
            {hydrated ? (
              <>
                <strong>{filtered.length}</strong> {t.inventory.resultsCount}
              </>
            ) : (
              t.common.loading
            )}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span>{locale === "hi" ? "प्रति पृष्ठ:" : "Per page:"}</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                style={{ padding: "6px 10px", borderRadius: "8px", border: "1px solid #d4e5ea" }}
              >
                <option value={12}>12</option>
                <option value={24}>24</option>
                <option value={50}>50</option>
              </select>
            </label>
            {(query || category !== "all" || stockStatus !== "all") && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={resetFilters}
              >
                {t.common.clearFilters}
              </button>
            )}
          </div>
        </div>

        {/* Loading skeleton / Empty / Data */}
        {!hydrated ? (
          <div className="disclosure-card" role="status">
            <p>{t.common.loading}</p>
          </div>
        ) : paginated.length === 0 ? (
          <div className="disclosure-card" style={{ textAlign: "center", paddingBlock: "42px" }}>
            <h2 style={{ margin: 0, fontSize: "22px" }}>{t.inventory.emptyTitle}</h2>
            <p style={{ color: "#4A6270", margin: "8px 0 18px" }}>{t.inventory.emptyBody}</p>
            <button type="button" className="btn btn-sm" onClick={resetFilters}>
              {t.common.clearFilters}
            </button>
          </div>
        ) : (
          <>
            {viewMode === "table" ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t.inventory.columns.medicine}</th>
                      <th>{t.inventory.columns.generic}</th>
                      <th>{t.inventory.columns.manufacturer}</th>
                      <th>{t.inventory.columns.pack}</th>
                      <th>{t.inventory.columns.status}</th>
                      {showQty && <th>{t.inventory.columns.quantity}</th>}
                      {showMrp && <th>{t.inventory.columns.mrp}</th>}
                      <th>{t.inventory.columns.updated}</th>
                      <th>{locale === "hi" ? "पूछताछ" : "Enquire"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((med) => (
                      <tr key={med.id}>
                        <td>
                          <strong>{med.medicineName}</strong>
                          <div style={{ fontSize: "12px", color: "#4A6270" }}>
                            {med.brandName} · {med.category}
                          </div>
                          {med.scheduleNote && (
                            <div style={{ fontSize: "11px", color: "#854d0e", marginTop: "2px" }}>
                              {med.scheduleNote}
                            </div>
                          )}
                        </td>
                        <td>{med.genericName}</td>
                        <td>{med.manufacturer}</td>
                        <td>
                          <div>{med.strength} {med.dosageForm}</div>
                          <div style={{ fontSize: "12px", color: "#4A6270" }}>{med.packSize}</div>
                        </td>
                        <td>
                          <span className={statusBadgeClass(med.stockStatus)}>
                            {t.inventory.statusLabels[med.stockStatus]}
                          </span>
                        </td>
                        {showQty && (
                          <td>{med.quantity !== null ? med.quantity : "—"}</td>
                        )}
                        {showMrp && (
                          <td style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                            {formatInr(med.mrp)}
                          </td>
                        )}
                        <td style={{ whiteSpace: "nowrap", fontSize: "13px" }}>
                          {formatDate(med.lastUpdated)}
                        </td>
                        <td>
                          {whatsappIsSet ? (
                            <a
                              className="btn btn-secondary btn-sm"
                              href={enquiryHref(med)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <MessageCircle size={13} /> {locale === "hi" ? "पूछें" : "Ask"}
                            </a>
                          ) : (
                            <Link className="link" href="/contact" style={{ fontSize: "13px" }}>
                              {locale === "hi" ? "काउंटर संपर्क" : "Enquire"}
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
            <div className="med-cards">
              {paginated.map((med) => (
                <article key={med.id} className="med-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "17px" }}>{med.medicineName}</h3>
                      <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#4A6270" }}>
                        {med.brandName} · {med.manufacturer}
                      </p>
                    </div>
                    <span className={statusBadgeClass(med.stockStatus)}>
                      {t.inventory.statusLabels[med.stockStatus]}
                    </span>
                  </div>
                  <p style={{ margin: "10px 0 4px", fontSize: "14px" }}>
                    <strong>{t.inventory.columns.generic}:</strong> {med.genericName}
                  </p>
                  <p style={{ margin: "2px 0", fontSize: "13px", color: "#4A6270" }}>
                    {med.strength} {med.dosageForm} · {med.packSize} · {med.category}
                  </p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginTop: "12px", fontSize: "13px" }}>
                    <div>
                      {showMrp && (
                        <strong style={{ marginRight: "10px" }}>
                          MRP: {formatInr(med.mrp)}
                        </strong>
                      )}
                      {showQty && (
                        <span style={{ color: "#4A6270", marginRight: "10px" }}>
                          Qty: {med.quantity !== null ? med.quantity : "—"}
                        </span>
                      )}
                      <span style={{ color: "#4A6270" }}>
                        {formatDate(med.lastUpdated)}
                      </span>
                    </div>
                    {whatsappIsSet ? (
                      <a
                        className="btn btn-secondary btn-sm"
                        href={enquiryHref(med)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {locale === "hi" ? "स्टॉक पूछें" : "Ask counter"}
                      </a>
                    ) : (
                      <Link className="link" href="/contact">
                        {locale === "hi" ? "काउंटर संपर्क" : "Enquire"}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
            )}

            {/* Pagination */}
            <nav className="pagination" aria-label="Inventory pagination">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {t.inventory.prevPage}
              </button>
              <span style={{ fontSize: "14px", color: "#4A6270" }}>
                {t.inventory.pageOf} <strong>{currentPage}</strong> / {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                {t.inventory.nextPage}
              </button>
            </nav>
          </>
        )}

        <div className="notice-box notice-info" style={{ marginTop: "24px" }}>
          <p style={{ margin: 0, fontSize: "14px" }}>
            {t.inventory.mrpDisclaimer}{" "}
            {locale === "hi"
              ? "खुदरा मोड में PTR/PTC खरीद मूल्य सार्वजनिक रूप से प्रदर्शित नहीं किए जाते।"
              : "Procurement prices (PTR/PTC) are never shown on this public inventory page."}
          </p>
        </div>
      </div>
    </section>
  );
}

export default function StockPage() {
  return (
    <Suspense
      fallback={
        <section className="section disclosure-page">
          <div className="shell">
            <p className="label">Medicines</p>
            <h1>Medicine Availability</h1>
            <p className="lede">Loading inventory…</p>
          </div>
        </section>
      }
    >
      <StockCatalogInner />
    </Suspense>
  );
}
