"use client";

import Link from "next/link";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  History,
  Hospital,
  LayoutDashboard,
  Palette,
  Phone,
  Pill,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import { PharmacyLogo } from "@/components/pharmacy-logo";
import {
  buildCsvTemplate,
  computeInventorySummary,
  exportInventoryCsv,
  isInventoryStale,
  VALID_STOCK_STATUSES,
  validateInventoryCsv,
  type CsvValidationResult,
  type MedicineRecord,
  type StockStatus,
} from "@/lib/inventory";
import {
  canShowProcurementPrices,
  formatInr,
  getLicenceRenewalStatus,
  getPublicOrigin,
  shop,
  type LicenceFormType,
  type PharmacistProfile,
  type PharmacyLicence,
  type PharmacyType,
  type PriceListDocument,
} from "@/lib/shop";

type AdminSectionId =
  | "overview"
  | "profile"
  | "licences"
  | "pharmacists"
  | "inventory"
  | "import_export"
  | "hospital"
  | "weekly"
  | "qr"
  | "contact"
  | "branding"
  | "history"
  | "reminders";

const SECTION_TABS: {
  id: AdminSectionId;
  label: string;
  labelHi: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", labelHi: "सारांश", icon: LayoutDashboard },
  { id: "profile", label: "Pharmacy Profile", labelHi: "स्टोर प्रोफ़ाइल", icon: Building2 },
  { id: "licences", label: "Drug Licences", labelHi: "ड्रग लाइसेंस", icon: FileCheck2 },
  { id: "pharmacists", label: "Pharmacists", labelHi: "फ़ार्मासिस्ट", icon: UserRound },
  { id: "inventory", label: "Medicine Inventory", labelHi: "दवा इन्वेंट्री", icon: Pill },
  { id: "import_export", label: "CSV Import & Export", labelHi: "CSV आयात/निर्यात", icon: FileSpreadsheet },
  { id: "hospital", label: "Hospital Price Disclosure", labelHi: "अस्पताल मूल्य सूची", icon: Hospital },
  { id: "weekly", label: "Weekly Stock Status", labelHi: "साप्ताहिक स्टॉक स्थिति", icon: CalendarClock },
  { id: "qr", label: "QR Code & Poster", labelHi: "QR पोस्टर", icon: QrCode },
  { id: "contact", label: "Contact & Hours", labelHi: "संपर्क एवं समय", icon: Phone },
  { id: "branding", label: "Branding & Logo", labelHi: "ब्रांडिंग एवं लोगो", icon: Palette },
  { id: "history", label: "Publication History", labelHi: "प्रकाशन इतिहास", icon: History },
  { id: "reminders", label: "Licence Renewals", labelHi: "लाइसेंस नवीनीकरण", icon: ClipboardList },
];

const LICENCE_FORMS: readonly LicenceFormType[] = [
  "FORM 20",
  "FORM 21",
  "FORM 20B",
  "FORM 21B",
];

const LICENCE_CATEGORIES: readonly PharmacyLicence["category"][] = [
  "RETAIL",
  "WHOLESALE",
  "HOSPITAL",
];

function createEmptyMedicine(): MedicineRecord {
  return {
    id: `med-custom-${Date.now()}`,
    medicineName: "",
    brandName: "",
    genericName: "",
    manufacturer: "",
    strength: "",
    dosageForm: "Tablet",
    packSize: "Strip of 10 tablets",
    pricingUnit: "Per strip",
    category: shop.stock[0] ?? "Tablets & capsules",
    stockStatus: "in_stock",
    quantity: 0,
    mrp: null,
    ptr: null,
    ptc: null,
    lastUpdated: new Date().toISOString(),
    scheduleNote: "OTC",
    isSample: true,
  };
}

function createEmptyLicence(defaultAddress: string): PharmacyLicence {
  return {
    id: `lic-${Date.now()}`,
    formType: "FORM 20",
    label: "Retail Drug Licence (Sample)",
    licenceNumber: "",
    holderName: "",
    premisesAddress: defaultAddress,
    issuedBy: "FSDA Uttar Pradesh (Sample)",
    validFrom: "",
    validUntil: "",
    category: "RETAIL",
    isSample: true,
    documentPreviewNote:
      "Sensitive fields must be redacted before uploading any scan.",
    documentUrl: "",
  };
}

function createEmptyPharmacist(): PharmacistProfile {
  return {
    id: `ph-${Date.now()}`,
    name: "",
    registrationNumber: "",
    qualification: "B.Pharm",
    role: "Registered Duty Pharmacist",
    dutyHours: "Mon–Sat, 9 AM – 6 PM",
    photoUrl: "/demo-pharmacist-1.svg",
    photoConsentConfirmed: false,
    isSample: true,
  };
}

function createEmptyPriceDoc(): PriceListDocument {
  return {
    id: `doc-${Date.now()}`,
    title: "",
    publisher: "",
    effectiveDate: new Date().toISOString().slice(0, 10),
    documentUrl: "",
    isSample: true,
    note: "Attach verified manufacturer/importer or DPCO Form-V PDF.",
  };
}

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "Never published";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function triggerCsvDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function parseNullableNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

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

function renewalBadgeInfo(validUntil: string): {
  badgeClass: string;
  urgencyLabel: string;
  guidance: string;
  status: ReturnType<typeof getLicenceRenewalStatus>;
} {
  const status = getLicenceRenewalStatus(validUntil);
  if (status.state === "expired") {
    return {
      badgeClass: "badge badge-out-of-stock",
      urgencyLabel: "Expired",
      guidance:
        "Stop citing as active. Renew immediately with FSDA UP and upload redacted renewal proof.",
      status,
    };
  }
  if (status.state === "expiring_soon") {
    const is30Days =
      status.daysRemaining !== null && status.daysRemaining <= 30;
    return {
      badgeClass: is30Days
        ? "badge badge-out-of-stock"
        : "badge badge-low-stock",
      urgencyLabel: is30Days ? "Expiring ≤ 30d" : "Expiring ≤ 90d",
      guidance: is30Days
        ? "Urgent: submit renewal application and retention fee receipt immediately."
        : "Plan renewal filing and keep pharmacist/premises records ready for inspection.",
      status,
    };
  }
  if (status.state === "missing") {
    return {
      badgeClass: "badge badge-unavailable",
      urgencyLabel: "Date Missing",
      guidance:
        "Enter the official validity end date printed on the licence certificate.",
      status,
    };
  }
  return {
    badgeClass: "badge badge-in-stock",
    urgencyLabel: "Valid",
    guidance: "No immediate renewal action needed. Review periodically.",
    status,
  };
}

export default function AdminDashboardPage() {
  const { locale, t } = useLanguage();
  const {
    store,
    hydrated,
    setProfile,
    setPharmacyType,
    setLicences,
    setPharmacists,
    setPriceListDocuments,
    upsertMedicine,
    deleteMedicine,
    importMedicines,
    confirmInventoryPublished,
    simulateStaleInventory,
    resetDemoStore,
  } = useDemoStore();

  const [activeTab, setActiveTab] = useState<AdminSectionId>("overview");
  const [statusMessage, setStatusMessage] = useState<string>("");

  // Inventory tab state
  const [invSearch, setInvSearch] = useState("");
  const [invCategory, setInvCategory] = useState("all");
  const [invStatus, setInvStatus] = useState<StockStatus | "all">("all");
  const [editingMed, setEditingMed] = useState<MedicineRecord | null>(null);
  const [isAddingMed, setIsAddingMed] = useState(false);

  // CSV tab state
  const [csvText, setCsvText] = useState("");
  const [csvFileName, setCsvFileName] = useState("");
  const [csvPreview, setCsvPreview] = useState<CsvValidationResult | null>(null);

  // Licence editing state
  const [editingLicence, setEditingLicence] = useState<PharmacyLicence | null>(
    null,
  );
  const [isAddingLicence, setIsAddingLicence] = useState(false);

  // Pharmacist editing state
  const [editingPharmacist, setEditingPharmacist] =
    useState<PharmacistProfile | null>(null);
  const [isAddingPharmacist, setIsAddingPharmacist] = useState(false);

  // Price list doc editing state
  const [editingDoc, setEditingDoc] = useState<PriceListDocument | null>(null);
  const [isAddingDoc, setIsAddingDoc] = useState(false);

  // Hospital inline price editing state
  const [priceDrafts, setPriceDrafts] = useState<
    Record<string, { ptr: string; ptc: string; mrp: string }>
  >({});

  // Profile / Contact / QR / Branding draft controlled via store directly with feedback
  const summary = useMemo(
    () => computeInventorySummary(store.medicines),
    [store.medicines],
  );
  const staleness = useMemo(
    () =>
      isInventoryStale(
        store.lastPublishedAt,
        shop.inventorySettings.staleAfterDays,
      ),
    [store.lastPublishedAt],
  );
  const licenceStatuses = useMemo(
    () =>
      store.licences.map((lic) => ({
        licence: lic,
        ...renewalBadgeInfo(lic.validUntil),
      })),
    [store.licences],
  );
  const renewalAlertCount = licenceStatuses.filter(
    (entry) => entry.status.needsAttention,
  ).length;

  const canExportProcurement = canShowProcurementPrices(
    store.profile.pharmacyType,
    store.profile.allowRetailProcurementPrices,
  );

  const filteredMedicines = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return store.medicines.filter((m) => {
      if (invCategory !== "all" && m.category !== invCategory) return false;
      if (invStatus !== "all" && m.stockStatus !== invStatus) return false;
      if (q) {
        const hay = [
          m.medicineName,
          m.brandName,
          m.genericName,
          m.manufacturer,
          m.strength,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [store.medicines, invSearch, invCategory, invStatus]);

  const categories = useMemo(() => {
    const set = new Set<string>(shop.stock);
    for (const m of store.medicines) set.add(m.category);
    return Array.from(set);
  }, [store.medicines]);

  const palette = store.profile.palette ?? shop.palette;
  const grievance = store.profile.grievanceContact ?? shop.grievanceContact;
  const resolvedQrUrl = getPublicOrigin(store.profile.siteUrl);

  function announce(msg: string) {
    setStatusMessage(msg);
  }

  function handleResetDemo() {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        "Reset all demo data back to the default fictional pharmacy seed? This clears your browser edits.",
      )
    ) {
      return;
    }
    resetDemoStore();
    setEditingMed(null);
    setEditingLicence(null);
    setEditingPharmacist(null);
    setEditingDoc(null);
    setCsvPreview(null);
    setCsvText("");
    setPriceDrafts({});
    announce("All demo data reset to the default fictional seed.");
  }

  function handleCsvFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      setCsvText(content);
      const preview = validateInventoryCsv(content, store.medicines);
      setCsvPreview(preview);
      announce(
        `Validated ${file.name}: ${preview.validRows.length} valid, ${preview.errors.length} errors, ${preview.duplicates.length} duplicates.`,
      );
    };
    reader.onerror = () => {
      announce("Could not read the selected CSV file.");
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  }

  function handleValidateCsvText() {
    if (!csvText.trim()) {
      setCsvPreview(null);
      announce("Paste CSV text or choose a .csv file first.");
      return;
    }
    const preview = validateInventoryCsv(csvText, store.medicines);
    setCsvPreview(preview);
    announce(
      `Preview updated: ${preview.validRows.length} valid rows, ${preview.errors.length} errors, ${preview.duplicates.length} duplicates.`,
    );
  }

  function handlePublishCsvRows() {
    if (!csvPreview || csvPreview.validRows.length === 0) {
      announce("No valid CSV rows to publish.");
      return;
    }
    importMedicines(
      csvPreview.validRows,
      "csv_import",
      `Imported ${csvPreview.validRows.length} row(s) from ${csvFileName || "pasted CSV"}`,
    );
    announce(
      `Published ${csvPreview.validRows.length} medicine row(s) to browser demo store and updated publication timestamp.`,
    );
    setCsvPreview(null);
  }

  function handleSaveMedicine(e: FormEvent) {
    e.preventDefault();
    if (!editingMed) return;
    if (!editingMed.medicineName.trim() || !editingMed.genericName.trim()) {
      announce("Medicine name and generic name are required.");
      return;
    }
    upsertMedicine(
      {
        ...editingMed,
        brandName: editingMed.brandName.trim() || editingMed.medicineName.trim(),
        medicineName: editingMed.medicineName.trim(),
        genericName: editingMed.genericName.trim(),
        manufacturer: editingMed.manufacturer.trim() || "—",
        lastUpdated: new Date().toISOString(),
      },
      isAddingMed
        ? `Added medicine: ${editingMed.medicineName.trim()}`
        : `Updated medicine: ${editingMed.medicineName.trim()}`,
    );
    announce(
      `${isAddingMed ? "Added" : "Updated"} "${editingMed.medicineName.trim()}" and refreshed lastPublishedAt.`,
    );
    setEditingMed(null);
    setIsAddingMed(false);
  }

  function handleDeleteMedicine(med: MedicineRecord) {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete "${med.medicineName}" from the demo inventory?`)
    ) {
      return;
    }
    deleteMedicine(med.id);
    if (editingMed?.id === med.id) {
      setEditingMed(null);
      setIsAddingMed(false);
    }
    announce(`Deleted "${med.medicineName}".`);
  }

  function handleSaveLicence(e: FormEvent) {
    e.preventDefault();
    if (!editingLicence) return;
    if (!editingLicence.licenceNumber.trim()) {
      announce("Licence number is required.");
      return;
    }
    const nextList = isAddingLicence
      ? [...store.licences, editingLicence]
      : store.licences.map((item) =>
          item.id === editingLicence.id ? editingLicence : item,
        );
    setLicences(nextList);
    announce(
      `${isAddingLicence ? "Added" : "Updated"} licence ${editingLicence.formType} (${editingLicence.licenceNumber}).`,
    );
    setEditingLicence(null);
    setIsAddingLicence(false);
  }

  function handleDeleteLicence(lic: PharmacyLicence) {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Remove licence "${lic.licenceNumber}"?`)
    ) {
      return;
    }
    setLicences(store.licences.filter((item) => item.id !== lic.id));
    if (editingLicence?.id === lic.id) {
      setEditingLicence(null);
      setIsAddingLicence(false);
    }
    announce(`Removed licence ${lic.licenceNumber}.`);
  }

  function handleSavePharmacist(e: FormEvent) {
    e.preventDefault();
    if (!editingPharmacist) return;
    if (
      !editingPharmacist.name.trim() ||
      !editingPharmacist.registrationNumber.trim()
    ) {
      announce("Pharmacist name and council registration number are required.");
      return;
    }
    const nextList = isAddingPharmacist
      ? [...store.pharmacists, editingPharmacist]
      : store.pharmacists.map((item) =>
          item.id === editingPharmacist.id ? editingPharmacist : item,
        );
    setPharmacists(nextList);
    announce(
      `${isAddingPharmacist ? "Added" : "Updated"} pharmacist ${editingPharmacist.name}.`,
    );
    setEditingPharmacist(null);
    setIsAddingPharmacist(false);
  }

  function handleDeletePharmacist(ph: PharmacistProfile) {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Remove pharmacist "${ph.name}"?`)
    ) {
      return;
    }
    setPharmacists(store.pharmacists.filter((item) => item.id !== ph.id));
    if (editingPharmacist?.id === ph.id) {
      setEditingPharmacist(null);
      setIsAddingPharmacist(false);
    }
    announce(`Removed pharmacist ${ph.name}.`);
  }

  function handleSaveDoc(e: FormEvent) {
    e.preventDefault();
    if (!editingDoc) return;
    if (!editingDoc.title.trim()) {
      announce("Document title is required.");
      return;
    }
    const nextList = isAddingDoc
      ? [...store.priceListDocuments, editingDoc]
      : store.priceListDocuments.map((item) =>
          item.id === editingDoc.id ? editingDoc : item,
        );
    setPriceListDocuments(nextList);
    announce(
      `${isAddingDoc ? "Added" : "Updated"} price-list document "${editingDoc.title}".`,
    );
    setEditingDoc(null);
    setIsAddingDoc(false);
  }

  function handleDeleteDoc(doc: PriceListDocument) {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Remove price-list document "${doc.title}"?`)
    ) {
      return;
    }
    setPriceListDocuments(
      store.priceListDocuments.filter((item) => item.id !== doc.id),
    );
    if (editingDoc?.id === doc.id) {
      setEditingDoc(null);
      setIsAddingDoc(false);
    }
    announce(`Removed document "${doc.title}".`);
  }

  function handleInlinePriceSave(med: MedicineRecord) {
    const draft = priceDrafts[med.id];
    if (!draft) return;
    upsertMedicine(
      {
        ...med,
        ptr: parseNullableNumber(draft.ptr),
        ptc: parseNullableNumber(draft.ptc),
        mrp: parseNullableNumber(draft.mrp),
        lastUpdated: new Date().toISOString(),
      },
      `Updated PTR/PTC/MRP for ${med.medicineName}`,
    );
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[med.id];
      return next;
    });
    announce(`Saved updated prices for "${med.medicineName}".`);
  }

  return (
    <div className="disclosure-page admin-shell">
      <div className="disclosure-hero">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
            alignItems: "center",
            marginBottom: "0.75rem",
          }}
        >
          <span className="badge badge-demo">DEMO ADMIN</span>
          <span
            className={
              store.profile.pharmacyType === "HOSPITAL"
                ? "badge badge-hospital"
                : "badge badge-mandatory"
            }
          >
            Mode: {store.profile.pharmacyType}
          </span>
          <span
            className={
              staleness.stale ? "badge badge-stale" : "badge badge-fresh"
            }
          >
            {staleness.stale
              ? `Stale${staleness.daysAgo !== null ? ` (${staleness.daysAgo}d)` : ""}`
              : `Fresh${staleness.daysAgo !== null ? ` (${staleness.daysAgo}d)` : ""}`}
          </span>
        </div>
        <h1>{t.admin.title}</h1>
        <p>{t.admin.subtitle}</p>
      </div>

      {/* Prominent Honest Banner — NO fake auth */}
      <div className="notice-box notice-warning" role="alert">
        <ShieldAlert size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
        <div>
          <strong>
            DEMO MODE — Browser-only persistence (localStorage). NOT real
            authentication, RBAC, or server storage.
          </strong>
          <p style={{ margin: "0.35rem 0 0" }}>
            No password gate is faked here because client-side passwords in a
            static site provide zero security. Do <strong>not</strong> enter real
            passwords, Aadhaar numbers, patient prescriptions, or unredacted
            licence scans. Production launches require server-side auth,
            database persistence, and immutable audit logging (see{" "}
            <code>PRODUCTION.md</code>).
          </p>
        </div>
      </div>

      {statusMessage && (
        <div
          className="notice-box notice-info"
          role="status"
          aria-live="polite"
          style={{ marginTop: "0.75rem" }}
        >
          <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>{statusMessage}</span>
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => setStatusMessage("")}
            style={{ marginLeft: "auto" }}
          >
            Dismiss
          </button>
        </div>
      )}

      {!hydrated ? (
        <div className="admin-panel" style={{ marginTop: "1rem" }}>
          <p>{t.common.loading}</p>
        </div>
      ) : (
        <>
          {/* 13-Section Wrapping Tab Pills */}
          <nav
            className="admin-tabs"
            role="tablist"
            aria-label="Demo Admin sections"
          >
            {SECTION_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${tab.id}`}
                  className={`admin-tab${isActive ? " is-active active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{locale === "hi" ? tab.labelHi : tab.label}</span>
                  {tab.id === "reminders" && renewalAlertCount > 0 && (
                    <span className="badge badge-low-stock">
                      {renewalAlertCount}
                    </span>
                  )}
                  {tab.id === "weekly" && staleness.stale && (
                    <span className="badge badge-stale">!</span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* ── 1. Overview ───────────────────────────────────────────── */}
          {activeTab === "overview" && (
            <section
              id="panel-overview"
              role="tabpanel"
              aria-labelledby="tab-overview"
              className="admin-panel"
            >
              <h2>1. Overview</h2>
              <p>
                Quick snapshot of your browser-local pharmacy showcase. Changes
                immediately reflect on public pages in this browser.
              </p>

              {staleness.stale && (
                <div
                  className="notice-box notice-warning"
                  style={{ marginBottom: "1rem" }}
                >
                  <AlertTriangle
                    size={18}
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  />
                  <div>
                    <strong>Weekly stock confirmation overdue</strong>
                    <p style={{ margin: "0.25rem 0 0" }}>
                      Last published:{" "}
                      <strong>{formatDateTime(store.lastPublishedAt)}</strong>
                      {staleness.daysAgo !== null
                        ? ` (${staleness.daysAgo} days ago)`
                        : ""}
                      . Confirm current availability deliberately — timestamps
                      never auto-refresh.
                    </p>
                  </div>
                </div>
              )}

              <div className="kpi-grid">
                <div className="kpi-card">
                  <span className="kpi-label">Total Medicines</span>
                  <strong className="kpi-value">{summary.total}</strong>
                  <span className="kpi-meta">
                    {summary.categories} categories
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Stock Breakdown</span>
                  <strong className="kpi-value" style={{ fontSize: "1.1rem" }}>
                    {summary.inStock} In · {summary.lowStock} Low ·{" "}
                    {summary.outOfStock} Out · {summary.dataUnavailable} N/A
                  </strong>
                  <span className="kpi-meta">
                    N/A = Data unavailable (not out of stock)
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Last Published</span>
                  <strong className="kpi-value" style={{ fontSize: "1rem" }}>
                    {formatDateTime(store.lastPublishedAt)}
                  </strong>
                  <span
                    className={
                      staleness.stale
                        ? "badge badge-stale"
                        : "badge badge-fresh"
                    }
                    style={{ marginTop: "0.35rem", display: "inline-flex" }}
                  >
                    {staleness.stale
                      ? `Stale (>7d)${staleness.daysAgo !== null ? ` · ${staleness.daysAgo}d` : ""}`
                      : `Fresh${staleness.daysAgo !== null ? ` · ${staleness.daysAgo}d` : ""}`}
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Licence Renewal Alerts</span>
                  <strong className="kpi-value">{renewalAlertCount}</strong>
                  <span className="kpi-meta">
                    Out of {store.licences.length} configured licence(s)
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Active Pharmacists</span>
                  <strong className="kpi-value">
                    {store.pharmacists.length}
                  </strong>
                  <span className="kpi-meta">
                    {
                      store.pharmacists.filter((p) => p.photoConsentConfirmed)
                        .length
                    }{" "}
                    photo consent confirmed
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Disclosure Mode</span>
                  <strong className="kpi-value">
                    {store.profile.pharmacyType}
                  </strong>
                  <span className="kpi-meta">
                    PTR/PTC:{" "}
                    {canExportProcurement ? "Visible / Included" : "Hidden"}
                  </span>
                </div>
              </div>

              <h3 style={{ marginTop: "1.5rem" }}>Quick Actions</h3>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.65rem",
                  marginTop: "0.75rem",
                }}
              >
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    confirmInventoryPublished(
                      "Owner confirmed weekly stock status from Overview",
                    );
                    announce(
                      "Confirmed stock published now. Freshness timer reset.",
                    );
                  }}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Confirm Stock Published Now
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    simulateStaleInventory(10);
                    announce(
                      "Simulated stale state (10 days ago) for demo preview.",
                    );
                  }}
                >
                  <CalendarClock size={16} aria-hidden="true" />
                  Simulate Stale (&gt;10d)
                </button>
                <Link href="/stock" className="btn btn-secondary">
                  <ExternalLink size={16} aria-hidden="true" />
                  Open Public Inventory
                </Link>
                <Link href="/qr" className="btn btn-secondary">
                  <QrCode size={16} aria-hidden="true" />
                  Open QR Poster
                </Link>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleResetDemo}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  Reset All Demo Data
                </button>
              </div>
            </section>
          )}

          {/* ── 2. Pharmacy Profile ───────────────────────────────────── */}
          {activeTab === "profile" && (
            <section
              id="panel-profile"
              role="tabpanel"
              aria-labelledby="tab-profile"
              className="admin-panel"
            >
              <h2>2. Pharmacy Profile</h2>
              <p>
                Update the pharmacy name, short label, tagline, descriptor, and
                regulatory disclosure mode.
              </p>

              <div
                className="notice-box notice-warning"
                style={{ marginBottom: "1rem" }}
              >
                <AlertTriangle
                  size={18}
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
                <div>
                  <strong>Hospital Mode Disclosure Rule</strong>
                  <p style={{ margin: "0.25rem 0 0" }}>
                    Selecting <code>HOSPITAL</code> mode activates the UP FSDA
                    Order 838 mandatory 5-column PTR/PTC price-list disclosures on{" "}
                    <Link href="/hospital-prices">/hospital-prices</Link> and in
                    exports. Hospital pharmacies{" "}
                    <strong>cannot silently hide</strong> required disclosures.
                  </p>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="profile-name">Pharmacy Full Name</label>
                  <input
                    id="profile-name"
                    type="text"
                    value={store.profile.name}
                    onChange={(e) => setProfile({ name: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="profile-short-name">Short Name</label>
                  <input
                    id="profile-short-name"
                    type="text"
                    value={store.profile.shortName ?? shop.shortName}
                    onChange={(e) => setProfile({ shortName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="profile-kind">Subtitle / Kind</label>
                  <input
                    id="profile-kind"
                    type="text"
                    value={store.profile.kind ?? shop.kind}
                    onChange={(e) => setProfile({ kind: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="profile-type">Pharmacy Mode</label>
                  <select
                    id="profile-type"
                    value={store.profile.pharmacyType}
                    onChange={(e) => {
                      const next = e.target.value as PharmacyType;
                      setPharmacyType(next);
                      announce(
                        next === "HOSPITAL"
                          ? "Switched to HOSPITAL mode — 5-column PTR/PTC disclosures enabled."
                          : "Switched to RETAIL mode — PTR/PTC hidden publicly unless explicitly authorized.",
                      );
                    }}
                  >
                    <option value="RETAIL">
                      RETAIL (Standalone retail pharmacy)
                    </option>
                    <option value="HOSPITAL">
                      HOSPITAL (Hospital / in-patient pharmacy)
                    </option>
                  </select>
                </div>
                <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="profile-tagline">Tagline</label>
                  <textarea
                    id="profile-tagline"
                    rows={2}
                    value={store.profile.tagline}
                    onChange={(e) => setProfile({ tagline: e.target.value })}
                  />
                </div>
              </div>

              <p style={{ marginTop: "0.75rem", fontSize: "0.9rem" }}>
                Changes save automatically to browser <code>localStorage</code>.{" "}
                <Link href="/about">Preview About page</Link> ·{" "}
                <Link href="/disclosures">Preview Disclosures</Link>
              </p>
            </section>
          )}

          {/* ── 3. Drug Licences ──────────────────────────────────────── */}
          {activeTab === "licences" && (
            <section
              id="panel-licences"
              role="tabpanel"
              aria-labelledby="tab-licences"
              className="admin-panel"
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  alignItems: "center",
                }}
              >
                <div>
                  <h2>3. Drug Licences</h2>
                  <p>
                    Supports Forms 20, 21, 20B, and 21B. Redact sensitive
                    personal IDs or signatures before uploading any real scan.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEditingLicence(createEmptyLicence(store.profile.address));
                    setIsAddingLicence(true);
                  }}
                >
                  <Plus size={16} aria-hidden="true" />
                  Add Licence
                </button>
              </div>

              <div className="table-wrap" style={{ marginTop: "1rem" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Form / Category</th>
                      <th>Licence No.</th>
                      <th>Holder &amp; Authority</th>
                      <th>Validity</th>
                      <th>Renewal Status</th>
                      <th>Sample?</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.licences.map((lic) => {
                      const info = renewalBadgeInfo(lic.validUntil);
                      return (
                        <tr key={lic.id}>
                          <td>
                            <strong>{lic.formType}</strong>
                            <div style={{ fontSize: "0.82rem" }}>
                              {lic.category}
                            </div>
                          </td>
                          <td>
                            <code>{lic.licenceNumber || "—"}</code>
                            <div style={{ fontSize: "0.82rem" }}>{lic.label}</div>
                          </td>
                          <td>
                            <div>{lic.holderName || "—"}</div>
                            <div style={{ fontSize: "0.82rem" }}>
                              {lic.issuedBy || "—"}
                            </div>
                          </td>
                          <td>
                            {lic.validFrom || "—"} → {lic.validUntil || "—"}
                          </td>
                          <td>
                            <span className={info.badgeClass}>
                              {info.urgencyLabel}
                            </span>
                            <div style={{ fontSize: "0.78rem" }}>
                              {info.status.label}
                            </div>
                          </td>
                          <td>
                            {lic.isSample ? (
                              <span className="badge badge-demo">Sample</span>
                            ) : (
                              <span className="badge badge-fresh">Entered</span>
                            )}
                          </td>
                          <td>
                            <div style={{ display: "flex", gap: "0.4rem" }}>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                  setEditingLicence({ ...lic });
                                  setIsAddingLicence(false);
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteLicence(lic)}
                              >
                                <Trash2 size={14} aria-hidden="true" />
                                <span className="sr-only">Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {store.licences.length === 0 && (
                      <tr>
                        <td colSpan={7}>No licences configured yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {editingLicence && (
                <form
                  className="disclosure-card"
                  style={{ marginTop: "1.25rem" }}
                  onSubmit={handleSaveLicence}
                >
                  <h3>
                    {isAddingLicence
                      ? "Add Drug Licence"
                      : `Edit ${editingLicence.formType}`}
                  </h3>
                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="lic-form-type">Licence Form Type</label>
                      <select
                        id="lic-form-type"
                        value={editingLicence.formType}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            formType: e.target.value as LicenceFormType,
                          })
                        }
                      >
                        {LICENCE_FORMS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor="lic-category">Category</label>
                      <select
                        id="lic-category"
                        value={editingLicence.category}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            category: e.target
                              .value as PharmacyLicence["category"],
                          })
                        }
                      >
                        {LICENCE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor="lic-label">Display Label</label>
                      <input
                        id="lic-label"
                        type="text"
                        value={editingLicence.label}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            label: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="lic-number">Licence Number *</label>
                      <input
                        id="lic-number"
                        type="text"
                        required
                        value={editingLicence.licenceNumber}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            licenceNumber: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="lic-holder">Licence Holder Name</label>
                      <input
                        id="lic-holder"
                        type="text"
                        value={editingLicence.holderName}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            holderName: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="lic-authority">Issuing Authority</label>
                      <input
                        id="lic-authority"
                        type="text"
                        value={editingLicence.issuedBy}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            issuedBy: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="lic-valid-from">Valid From</label>
                      <input
                        id="lic-valid-from"
                        type="date"
                        value={editingLicence.validFrom}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            validFrom: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="lic-valid-until">Valid Until</label>
                      <input
                        id="lic-valid-until"
                        type="date"
                        value={editingLicence.validUntil}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            validUntil: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                      <label htmlFor="lic-premises">Licensed Premises</label>
                      <input
                        id="lic-premises"
                        type="text"
                        value={editingLicence.premisesAddress}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            premisesAddress: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                      <label htmlFor="lic-note">Document Preview Note</label>
                      <input
                        id="lic-note"
                        type="text"
                        value={editingLicence.documentPreviewNote}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            documentPreviewNote: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                      <label htmlFor="lic-url">
                        Redacted Document URL (optional)
                      </label>
                      <input
                        id="lic-url"
                        type="text"
                        placeholder="https://... (never upload unredacted scans)"
                        value={editingLicence.documentUrl}
                        onChange={(e) =>
                          setEditingLicence({
                            ...editingLicence,
                            documentUrl: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                      <label
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={editingLicence.isSample}
                          onChange={(e) =>
                            setEditingLicence({
                              ...editingLicence,
                              isSample: e.target.checked,
                            })
                          }
                        />
                        Mark as Sample / Demo placeholder record
                      </label>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.6rem",
                      marginTop: "1rem",
                    }}
                  >
                    <button type="submit" className="btn">
                      Save Licence
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingLicence(null);
                        setIsAddingLicence(false);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}

          {/* ── 4. Pharmacists ────────────────────────────────────────── */}
          {activeTab === "pharmacists" && (
            <section
              id="panel-pharmacists"
              role="tabpanel"
              aria-labelledby="tab-pharmacists"
              className="admin-panel"
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  alignItems: "center",
                }}
              >
                <div>
                  <h2>4. Registered Pharmacists</h2>
                  <p>
                    Manage all appointed registered pharmacists shown on{" "}
                    <Link href="/pharmacists">/pharmacists</Link> and{" "}
                    <Link href="/disclosures">/disclosures</Link>.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEditingPharmacist(createEmptyPharmacist());
                    setIsAddingPharmacist(true);
                  }}
                >
                  <Plus size={16} aria-hidden="true" />
                  Add Pharmacist
                </button>
              </div>

              <div
                className="notice-box notice-warning"
                style={{ margin: "0.9rem 0" }}
              >
                <AlertTriangle
                  size={18}
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
                <span>
                  <strong>Consent rule:</strong> Never publish a real
                  pharmacist&apos;s photograph without documented written
                  consent. Use <code>/demo-pharmacist-1.svg</code> or{" "}
                  <code>/demo-pharmacist-2.svg</code> for demos.
                </span>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Photo</th>
                      <th>Name &amp; Role</th>
                      <th>Council Reg. No.</th>
                      <th>Qualification</th>
                      <th>Duty Hours</th>
                      <th>Photo Consent</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.pharmacists.map((ph) => (
                      <tr key={ph.id}>
                        <td>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={ph.photoUrl || "/demo-pharmacist-1.svg"}
                            alt={ph.name}
                            width={44}
                            height={44}
                            style={{
                              borderRadius: "8px",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                        </td>
                        <td>
                          <strong>{ph.name}</strong>
                          <div style={{ fontSize: "0.82rem" }}>{ph.role}</div>
                        </td>
                        <td>
                          <code>{ph.registrationNumber}</code>
                        </td>
                        <td>{ph.qualification}</td>
                        <td>{ph.dutyHours}</td>
                        <td>
                          {ph.photoConsentConfirmed ? (
                            <span className="badge badge-in-stock">
                              Confirmed
                            </span>
                          ) : (
                            <span className="badge badge-low-stock">
                              Pending
                            </span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "0.4rem" }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setEditingPharmacist({ ...ph });
                                setIsAddingPharmacist(false);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeletePharmacist(ph)}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                              <span className="sr-only">Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {store.pharmacists.length === 0 && (
                      <tr>
                        <td colSpan={7}>No pharmacists added yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {editingPharmacist && (
                <form
                  className="disclosure-card"
                  style={{ marginTop: "1.25rem" }}
                  onSubmit={handleSavePharmacist}
                >
                  <h3>
                    {isAddingPharmacist
                      ? "Add Pharmacist"
                      : `Edit ${editingPharmacist.name}`}
                  </h3>
                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="ph-name">Full Name *</label>
                      <input
                        id="ph-name"
                        type="text"
                        required
                        value={editingPharmacist.name}
                        onChange={(e) =>
                          setEditingPharmacist({
                            ...editingPharmacist,
                            name: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="ph-reg">
                        Council Registration No. *
                      </label>
                      <input
                        id="ph-reg"
                        type="text"
                        required
                        value={editingPharmacist.registrationNumber}
                        onChange={(e) =>
                          setEditingPharmacist({
                            ...editingPharmacist,
                            registrationNumber: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="ph-qual">Qualification</label>
                      <input
                        id="ph-qual"
                        type="text"
                        value={editingPharmacist.qualification}
                        onChange={(e) =>
                          setEditingPharmacist({
                            ...editingPharmacist,
                            qualification: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="ph-role">Designation / Role</label>
                      <input
                        id="ph-role"
                        type="text"
                        value={editingPharmacist.role}
                        onChange={(e) =>
                          setEditingPharmacist({
                            ...editingPharmacist,
                            role: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="ph-hours">Duty Hours</label>
                      <input
                        id="ph-hours"
                        type="text"
                        value={editingPharmacist.dutyHours}
                        onChange={(e) =>
                          setEditingPharmacist({
                            ...editingPharmacist,
                            dutyHours: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="ph-photo">Photo URL</label>
                      <input
                        id="ph-photo"
                        type="text"
                        value={editingPharmacist.photoUrl}
                        onChange={(e) =>
                          setEditingPharmacist({
                            ...editingPharmacist,
                            photoUrl: e.target.value,
                          })
                        }
                      />
                      <div
                        style={{
                          display: "flex",
                          gap: "0.4rem",
                          marginTop: "0.35rem",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          type="button"
                          className="btn-ghost btn-sm"
                          onClick={() =>
                            setEditingPharmacist({
                              ...editingPharmacist,
                              photoUrl: "/demo-pharmacist-1.svg",
                            })
                          }
                        >
                          Use Sample Avatar 1
                        </button>
                        <button
                          type="button"
                          className="btn-ghost btn-sm"
                          onClick={() =>
                            setEditingPharmacist({
                              ...editingPharmacist,
                              photoUrl: "/demo-pharmacist-2.svg",
                            })
                          }
                        >
                          Use Sample Avatar 2
                        </button>
                      </div>
                    </div>
                    <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                      <label
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={editingPharmacist.photoConsentConfirmed}
                          onChange={(e) =>
                            setEditingPharmacist({
                              ...editingPharmacist,
                              photoConsentConfirmed: e.target.checked,
                            })
                          }
                        />
                        Photo publication consent confirmed in writing by the
                        pharmacist
                      </label>
                      {!editingPharmacist.photoConsentConfirmed && (
                        <small style={{ color: "#9A3412" }}>
                          Warning: While unchecked, public pages display a
                          consent-pending warning.
                        </small>
                      )}
                    </div>
                    <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                      <label
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={editingPharmacist.isSample}
                          onChange={(e) =>
                            setEditingPharmacist({
                              ...editingPharmacist,
                              isSample: e.target.checked,
                            })
                          }
                        />
                        Mark as Sample / Demo profile
                      </label>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.6rem",
                      marginTop: "1rem",
                    }}
                  >
                    <button type="submit" className="btn">
                      Save Pharmacist
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingPharmacist(null);
                        setIsAddingPharmacist(false);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}

          {/* ── 5. Medicine Inventory ─────────────────────────────────── */}
          {activeTab === "inventory" && (
            <section
              id="panel-inventory"
              role="tabpanel"
              aria-labelledby="tab-inventory"
              className="admin-panel"
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  alignItems: "center",
                }}
              >
                <div>
                  <h2>5. Medicine Inventory</h2>
                  <p>
                    Search, add, edit, or remove medicines in the browser demo
                    store ({store.medicines.length} total).
                  </p>
                </div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEditingMed(createEmptyMedicine());
                    setIsAddingMed(true);
                  }}
                >
                  <Plus size={16} aria-hidden="true" />
                  Add Medicine
                </button>
              </div>

              <div
                className="notice-box notice-info"
                style={{ margin: "0.9rem 0" }}
              >
                <AlertTriangle
                  size={18}
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
                <span>
                  Editing stock updates <code>lastPublishedAt</code> and adds an
                  audit entry in Publication History (browser-local only in Demo
                  Mode).
                </span>
              </div>

              {editingMed && (
                <form
                  className="disclosure-card"
                  style={{ marginBottom: "1.25rem" }}
                  onSubmit={handleSaveMedicine}
                >
                  <h3>
                    {isAddingMed
                      ? "Add New Medicine"
                      : `Edit ${editingMed.medicineName}`}
                  </h3>
                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="med-name">Medicine Name *</label>
                      <input
                        id="med-name"
                        type="text"
                        required
                        value={editingMed.medicineName}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            medicineName: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-brand">Brand Name</label>
                      <input
                        id="med-brand"
                        type="text"
                        value={editingMed.brandName}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            brandName: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-generic">Generic Name *</label>
                      <input
                        id="med-generic"
                        type="text"
                        required
                        value={editingMed.genericName}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            genericName: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-manufacturer">Manufacturer</label>
                      <input
                        id="med-manufacturer"
                        type="text"
                        value={editingMed.manufacturer}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            manufacturer: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-strength">Strength</label>
                      <input
                        id="med-strength"
                        type="text"
                        value={editingMed.strength}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            strength: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-form">Dosage Form</label>
                      <input
                        id="med-form"
                        type="text"
                        value={editingMed.dosageForm}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            dosageForm: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-pack">Pack Size</label>
                      <input
                        id="med-pack"
                        type="text"
                        value={editingMed.packSize}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            packSize: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-unit">Pricing Unit</label>
                      <input
                        id="med-unit"
                        type="text"
                        value={editingMed.pricingUnit}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            pricingUnit: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-category">Category</label>
                      <select
                        id="med-category"
                        value={editingMed.category}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            category: e.target.value,
                          })
                        }
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-status">Stock Status</label>
                      <select
                        id="med-status"
                        value={editingMed.stockStatus}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            stockStatus: e.target.value as StockStatus,
                          })
                        }
                      >
                        {VALID_STOCK_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {t.inventory.statusLabels[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-qty">Quantity (whole number)</label>
                      <input
                        id="med-qty"
                        type="number"
                        min={0}
                        step={1}
                        value={editingMed.quantity ?? ""}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            quantity: parseNullableNumber(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-mrp">MRP (₹)</label>
                      <input
                        id="med-mrp"
                        type="number"
                        min={0}
                        step="0.01"
                        value={editingMed.mrp ?? ""}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            mrp: parseNullableNumber(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-ptr">PTR (₹ — Hospital only)</label>
                      <input
                        id="med-ptr"
                        type="number"
                        min={0}
                        step="0.01"
                        value={editingMed.ptr ?? ""}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            ptr: parseNullableNumber(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="med-ptc">PTC (₹ — Hospital only)</label>
                      <input
                        id="med-ptc"
                        type="number"
                        min={0}
                        step="0.01"
                        value={editingMed.ptc ?? ""}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            ptc: parseNullableNumber(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                      <label htmlFor="med-schedule">Schedule / Note</label>
                      <input
                        id="med-schedule"
                        type="text"
                        placeholder="e.g., OTC or Schedule H — Prescription required"
                        value={editingMed.scheduleNote ?? ""}
                        onChange={(e) =>
                          setEditingMed({
                            ...editingMed,
                            scheduleNote: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.6rem",
                      marginTop: "1rem",
                    }}
                  >
                    <button type="submit" className="btn">
                      {isAddingMed ? "Add & Publish" : "Save & Publish"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingMed(null);
                        setIsAddingMed(false);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="filter-bar">
                <input
                  type="search"
                  placeholder="Search medicine, brand, generic, manufacturer…"
                  aria-label="Search admin inventory"
                  value={invSearch}
                  onChange={(e) => setInvSearch(e.target.value)}
                />
                <select
                  aria-label="Filter by category"
                  value={invCategory}
                  onChange={(e) => setInvCategory(e.target.value)}
                >
                  <option value="all">All categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by status"
                  value={invStatus}
                  onChange={(e) =>
                    setInvStatus(e.target.value as StockStatus | "all")
                  }
                >
                  <option value="all">All statuses</option>
                  {VALID_STOCK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {t.inventory.statusLabels[s]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="table-wrap" style={{ marginTop: "0.9rem" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Medicine / Brand</th>
                      <th>Generic</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Qty</th>
                      <th>MRP</th>
                      <th>Updated</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMedicines.map((med) => (
                      <tr key={med.id}>
                        <td>
                          <strong>{med.medicineName}</strong>
                          <div style={{ fontSize: "0.82rem" }}>
                            {med.brandName} · {med.packSize}
                          </div>
                        </td>
                        <td>{med.genericName}</td>
                        <td>{med.category}</td>
                        <td>
                          <span className={statusBadgeClass(med.stockStatus)}>
                            {t.inventory.statusLabels[med.stockStatus]}
                          </span>
                        </td>
                        <td>{med.quantity ?? "—"}</td>
                        <td>{formatInr(med.mrp)}</td>
                        <td style={{ fontSize: "0.82rem" }}>
                          {formatDateTime(med.lastUpdated)}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "0.4rem" }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setEditingMed({ ...med });
                                setIsAddingMed(false);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteMedicine(med)}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                              <span className="sr-only">Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredMedicines.length === 0 && (
                      <tr>
                        <td colSpan={8}>No medicines match your filters.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ── 6. CSV Import & Export ────────────────────────────────── */}
          {activeTab === "import_export" && (
            <section
              id="panel-import_export"
              role="tabpanel"
              aria-labelledby="tab-import_export"
              className="admin-panel"
            >
              <h2>6. CSV Import &amp; Export</h2>
              <p>
                Bulk-update stock safely using RFC-4180 CSV files with a live
                validation preview before publishing.
              </p>

              <div
                className="notice-box notice-info"
                style={{ marginBottom: "1rem" }}
              >
                <FileSpreadsheet
                  size={18}
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
                <div>
                  <strong>Why CSV instead of legacy binary .xlsx?</strong>
                  <p style={{ margin: "0.25rem 0 0" }}>
                    The downloaded <code>.csv</code> file includes a UTF-8 BOM
                    so it opens cleanly in Microsoft Excel and Google Sheets
                    (including Hindi text). We deliberately avoid shipping the
                    vulnerable npm package <code>xlsx@0.18.5</code> and
                    sanitize exported cells against formula injection (
                    <code>= + - @</code>).
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.65rem",
                  marginBottom: "1.25rem",
                  alignItems: "center",
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    const csv = buildCsvTemplate(canExportProcurement);
                    triggerCsvDownload(
                      canExportProcurement
                        ? "pharmacy-inventory-hospital-template.csv"
                        : "pharmacy-inventory-retail-template.csv",
                      csv,
                    );
                    announce("Downloaded starter CSV template.");
                  }}
                >
                  <Download size={16} aria-hidden="true" />
                  Download CSV Template
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    const csv = exportInventoryCsv(
                      store.medicines,
                      canExportProcurement,
                    );
                    triggerCsvDownload(
                      canExportProcurement
                        ? "pharmacy-inventory-hospital-export.csv"
                        : "pharmacy-inventory-retail-export.csv",
                      csv,
                    );
                    announce(
                      canExportProcurement
                        ? "Exported Hospital CSV (PTR/PTC included)."
                        : "Exported Retail CSV (PTR/PTC strictly omitted).",
                    );
                  }}
                >
                  <Download size={16} aria-hidden="true" />
                  Export Current CSV
                </button>
                <span
                  className={
                    canExportProcurement
                      ? "badge badge-hospital"
                      : "badge badge-fresh"
                  }
                >
                  {canExportProcurement
                    ? "PTR/PTC included (Hospital / Authorized)"
                    : "PTR/PTC omitted (Retail privacy guard)"}
                </span>
              </div>

              <div className="disclosure-card">
                <h3>Upload or Paste CSV</h3>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.75rem",
                    alignItems: "center",
                    marginBottom: "0.75rem",
                  }}
                >
                  <label className="btn" htmlFor="csv-file-input">
                    <Upload size={16} aria-hidden="true" />
                    Choose .csv File
                  </label>
                  <input
                    id="csv-file-input"
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCsvFileUpload}
                    style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
                  />
                  {csvFileName && (
                    <span style={{ fontSize: "0.9rem" }}>
                      Loaded: <strong>{csvFileName}</strong>
                    </span>
                  )}
                </div>
                <div className="form-field">
                  <label htmlFor="csv-paste-area">
                    Or paste RFC-4180 CSV content directly
                  </label>
                  <textarea
                    id="csv-paste-area"
                    rows={6}
                    placeholder="medicineName,genericName,category,stockStatus,mrp&#10;Paracetamol 500 mg,Paracetamol,Tablets & capsules,in_stock,32.50"
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    style={{ fontFamily: "monospace", fontSize: "0.85rem" }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.6rem",
                    marginTop: "0.75rem",
                  }}
                >
                  <button
                    type="button"
                    className="btn"
                    onClick={handleValidateCsvText}
                  >
                    Validate &amp; Preview CSV
                  </button>
                  {csvText && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setCsvText("");
                        setCsvFileName("");
                        setCsvPreview(null);
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {csvPreview && (
                <div
                  className="disclosure-card"
                  style={{ marginTop: "1.25rem" }}
                >
                  <h3>{t.admin.importPreviewTitle}</h3>
                  <div className="kpi-grid" style={{ marginBottom: "1rem" }}>
                    <div className="kpi-card">
                      <span className="kpi-label">Data Rows</span>
                      <strong className="kpi-value">
                        {csvPreview.totalRows}
                      </strong>
                    </div>
                    <div className="kpi-card">
                      <span className="kpi-label">
                        {t.admin.validRowsLabel}
                      </span>
                      <strong className="kpi-value" style={{ color: "#166534" }}>
                        {csvPreview.validRows.length}
                      </strong>
                    </div>
                    <div className="kpi-card">
                      <span className="kpi-label">{t.admin.errorsLabel}</span>
                      <strong className="kpi-value" style={{ color: "#991B1B" }}>
                        {csvPreview.errors.length}
                      </strong>
                    </div>
                    <div className="kpi-card">
                      <span className="kpi-label">
                        {t.admin.duplicatesLabel}
                      </span>
                      <strong className="kpi-value" style={{ color: "#92400E" }}>
                        {csvPreview.duplicates.length}
                      </strong>
                    </div>
                  </div>

                  {csvPreview.errors.length > 0 && (
                    <div style={{ marginBottom: "1rem" }}>
                      <h4>Row-level Errors (must fix before importing row)</h4>
                      <div className="table-wrap">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Row</th>
                              <th>Field</th>
                              <th>Message</th>
                            </tr>
                          </thead>
                          <tbody>
                            {csvPreview.errors.map((err, idx) => (
                              <tr key={`${err.row}-${err.field}-${idx}`}>
                                <td>Row {err.row}</td>
                                <td>
                                  <code>{err.field}</code>
                                </td>
                                <td>{err.message}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {csvPreview.duplicates.length > 0 && (
                    <div style={{ marginBottom: "1rem" }}>
                      <h4>Duplicate / Existing Match Notice</h4>
                      <div className="table-wrap">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Row</th>
                              <th>Match Key</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {csvPreview.duplicates.map((dup, idx) => (
                              <tr key={`${dup.row}-${idx}`}>
                                <td>Row {dup.row}</td>
                                <td>
                                  <code>{dup.key}</code>
                                </td>
                                <td>
                                  <span
                                    className={
                                      dup.action === "update_existing"
                                        ? "badge badge-fresh"
                                        : "badge badge-low-stock"
                                    }
                                  >
                                    {dup.action === "update_existing"
                                      ? "update_existing"
                                      : "duplicate_in_file"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {csvPreview.validRows.length > 0 && (
                    <>
                      <h4>
                        Preview of Valid Rows (showing first{" "}
                        {Math.min(10, csvPreview.validRows.length)} of{" "}
                        {csvPreview.validRows.length})
                      </h4>
                      <div className="table-wrap" style={{ marginBottom: "1rem" }}>
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Medicine</th>
                              <th>Generic</th>
                              <th>Category</th>
                              <th>Status</th>
                              <th>Qty</th>
                              <th>MRP</th>
                              {canExportProcurement && <th>PTR / PTC</th>}
                            </tr>
                          </thead>
                          <tbody>
                            {csvPreview.validRows.slice(0, 10).map((row) => (
                              <tr key={row.id}>
                                <td>{row.medicineName}</td>
                                <td>{row.genericName}</td>
                                <td>{row.category}</td>
                                <td>
                                  <span
                                    className={statusBadgeClass(row.stockStatus)}
                                  >
                                    {t.inventory.statusLabels[row.stockStatus]}
                                  </span>
                                </td>
                                <td>{row.quantity ?? "—"}</td>
                                <td>{formatInr(row.mrp)}</td>
                                {canExportProcurement && (
                                  <td>
                                    {formatInr(row.ptr)} / {formatInr(row.ptc)}
                                  </td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <button
                        type="button"
                        className="btn"
                        onClick={handlePublishCsvRows}
                      >
                        <CheckCircle2 size={16} aria-hidden="true" />
                        Publish Valid Rows ({csvPreview.validRows.length})
                      </button>
                    </>
                  )}
                </div>
              )}
            </section>
          )}

          {/* ── 7. Hospital Price Disclosure ──────────────────────────── */}
          {activeTab === "hospital" && (
            <section
              id="panel-hospital"
              role="tabpanel"
              aria-labelledby="tab-hospital"
              className="admin-panel"
            >
              <h2>7. Hospital Price Disclosure</h2>
              <p>
                Configure <code>RETAIL</code> vs <code>HOSPITAL</code> mode,
                manage PTR/PTC/MRP pricing rows, and maintain reference
                manufacturer/importer price-list documents.
              </p>

              <div className="disclosure-card" style={{ marginBottom: "1rem" }}>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "1rem",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <strong>Active Pharmacy Mode:</strong>{" "}
                    <span
                      className={
                        store.profile.pharmacyType === "HOSPITAL"
                          ? "badge badge-hospital"
                          : "badge badge-mandatory"
                      }
                    >
                      {store.profile.pharmacyType}
                    </span>
                    <p style={{ margin: "0.3rem 0 0", fontSize: "0.9rem" }}>
                      {store.profile.pharmacyType === "HOSPITAL"
                        ? "Mandatory 5-column Order 838 disclosure is active on /hospital-prices."
                        : "PTR and PTC procurement rates are hidden on public retail pages unless explicitly authorized below."}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      type="button"
                      className={
                        store.profile.pharmacyType === "RETAIL"
                          ? "btn btn-sm"
                          : "btn btn-secondary btn-sm"
                      }
                      onClick={() => {
                        setPharmacyType("RETAIL");
                        announce("Switched to RETAIL mode.");
                      }}
                    >
                      RETAIL
                    </button>
                    <button
                      type="button"
                      className={
                        store.profile.pharmacyType === "HOSPITAL"
                          ? "btn btn-sm"
                          : "btn btn-secondary btn-sm"
                      }
                      onClick={() => {
                        setPharmacyType("HOSPITAL");
                        announce(
                          "Switched to HOSPITAL mode — PTR/PTC disclosures enabled.",
                        );
                      }}
                    >
                      HOSPITAL
                    </button>
                  </div>
                </div>

                <label
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    alignItems: "center",
                    marginTop: "1rem",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(store.profile.allowRetailProcurementPrices)}
                    onChange={(e) => {
                      setProfile({
                        allowRetailProcurementPrices: e.target.checked,
                      });
                      announce(
                        e.target.checked
                          ? "Enabled PTR/PTC visibility override in Retail mode."
                          : "Restored default Retail privacy guard (PTR/PTC hidden).",
                      );
                    }}
                  />
                  <span>
                    Allow PTR/PTC columns in Retail mode exports/previews
                    (default <strong>OFF</strong> — privacy warning)
                  </span>
                </label>
                {store.profile.allowRetailProcurementPrices &&
                  store.profile.pharmacyType === "RETAIL" && (
                    <div
                      className="notice-box notice-warning"
                      style={{ marginTop: "0.75rem" }}
                    >
                      <AlertTriangle
                        size={16}
                        aria-hidden="true"
                        style={{ flexShrink: 0 }}
                      />
                      <span>
                        Privacy warning: Procurement purchase rates (PTR/PTC)
                        are commercial data. Only leave enabled if your local
                        UP Drug Inspector explicitly requires it for standalone
                        retail stores.
                      </span>
                    </div>
                  )}
              </div>

              <h3>Inline Edit PTR / PTC / MRP</h3>
              <p style={{ fontSize: "0.9rem" }}>
                Showing first 15 medicines for quick price editing (use{" "}
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => setActiveTab("inventory")}
                >
                  Medicine Inventory
                </button>{" "}
                or CSV import for bulk edits).
              </p>
              <div className="table-wrap" style={{ marginBottom: "1.5rem" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Medicine / Brand</th>
                      <th>PTR (₹)</th>
                      <th>PTC (₹)</th>
                      <th>MRP (₹)</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.medicines.slice(0, 15).map((med) => {
                      const draft = priceDrafts[med.id] ?? {
                        ptr: med.ptr !== null ? String(med.ptr) : "",
                        ptc: med.ptc !== null ? String(med.ptc) : "",
                        mrp: med.mrp !== null ? String(med.mrp) : "",
                      };
                      const isDirty = Boolean(priceDrafts[med.id]);
                      return (
                        <tr key={med.id}>
                          <td>
                            <strong>{med.medicineName}</strong>
                            <div style={{ fontSize: "0.8rem" }}>
                              {med.manufacturer}
                            </div>
                          </td>
                          <td>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              aria-label={`PTR for ${med.medicineName}`}
                              value={draft.ptr}
                              onChange={(e) =>
                                setPriceDrafts((prev) => ({
                                  ...prev,
                                  [med.id]: { ...draft, ptr: e.target.value },
                                }))
                              }
                              style={{ width: "6rem" }}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              aria-label={`PTC for ${med.medicineName}`}
                              value={draft.ptc}
                              onChange={(e) =>
                                setPriceDrafts((prev) => ({
                                  ...prev,
                                  [med.id]: { ...draft, ptc: e.target.value },
                                }))
                              }
                              style={{ width: "6rem" }}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              aria-label={`MRP for ${med.medicineName}`}
                              value={draft.mrp}
                              onChange={(e) =>
                                setPriceDrafts((prev) => ({
                                  ...prev,
                                  [med.id]: { ...draft, mrp: e.target.value },
                                }))
                              }
                              style={{ width: "6rem" }}
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={!isDirty}
                              onClick={() => handleInlinePriceSave(med)}
                            >
                              Save
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                }}
              >
                <h3>Manufacturer / Importer Price-List Documents</h3>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setEditingDoc(createEmptyPriceDoc());
                    setIsAddingDoc(true);
                  }}
                >
                  <Plus size={14} aria-hidden="true" />
                  Add Document
                </button>
              </div>
              <div className="table-wrap" style={{ marginTop: "0.6rem" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Publisher</th>
                      <th>Effective Date</th>
                      <th>Note / URL</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.priceListDocuments.map((doc) => (
                      <tr key={doc.id}>
                        <td>
                          <strong>{doc.title}</strong>
                          {doc.isSample && (
                            <div>
                              <span className="badge badge-demo">Sample</span>
                            </div>
                          )}
                        </td>
                        <td>{doc.publisher}</td>
                        <td>{doc.effectiveDate || "—"}</td>
                        <td>
                          <div style={{ fontSize: "0.84rem" }}>{doc.note}</div>
                          {doc.documentUrl && (
                            <a
                              href={doc.documentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View document
                            </a>
                          )}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "0.4rem" }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setEditingDoc({ ...doc });
                                setIsAddingDoc(false);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteDoc(doc)}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                              <span className="sr-only">Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {store.priceListDocuments.length === 0 && (
                      <tr>
                        <td colSpan={5}>No documents added yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {editingDoc && (
                <form
                  className="disclosure-card"
                  style={{ marginTop: "1rem" }}
                  onSubmit={handleSaveDoc}
                >
                  <h3>
                    {isAddingDoc ? "Add Price-List Document" : "Edit Document"}
                  </h3>
                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="doc-title">Title *</label>
                      <input
                        id="doc-title"
                        type="text"
                        required
                        value={editingDoc.title}
                        onChange={(e) =>
                          setEditingDoc({ ...editingDoc, title: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="doc-pub">Publisher / Manufacturer</label>
                      <input
                        id="doc-pub"
                        type="text"
                        value={editingDoc.publisher}
                        onChange={(e) =>
                          setEditingDoc({
                            ...editingDoc,
                            publisher: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="doc-date">Effective Date</label>
                      <input
                        id="doc-date"
                        type="date"
                        value={editingDoc.effectiveDate}
                        onChange={(e) =>
                          setEditingDoc({
                            ...editingDoc,
                            effectiveDate: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="doc-url">Document PDF URL</label>
                      <input
                        id="doc-url"
                        type="text"
                        placeholder="https://..."
                        value={editingDoc.documentUrl}
                        onChange={(e) =>
                          setEditingDoc({
                            ...editingDoc,
                            documentUrl: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                      <label htmlFor="doc-note">Note</label>
                      <input
                        id="doc-note"
                        type="text"
                        value={editingDoc.note}
                        onChange={(e) =>
                          setEditingDoc({ ...editingDoc, note: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.6rem",
                      marginTop: "0.9rem",
                    }}
                  >
                    <button type="submit" className="btn">
                      Save Document
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingDoc(null);
                        setIsAddingDoc(false);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}

          {/* ── 8. Weekly Stock Status ────────────────────────────────── */}
          {activeTab === "weekly" && (
            <section
              id="panel-weekly"
              role="tabpanel"
              aria-labelledby="tab-weekly"
              className="admin-panel"
            >
              <h2>8. Weekly Stock Status</h2>
              <p>
                Track the 7-day freshness cadence. The timestamp updates{" "}
                <strong>only</strong> on deliberate staff confirmation, manual
                medicine edits, or CSV imports — never automatically on page
                load.
              </p>

              <div className="kpi-grid" style={{ marginBottom: "1rem" }}>
                <div className="kpi-card">
                  <span className="kpi-label">Freshness Status</span>
                  <strong className="kpi-value">
                    {staleness.stale ? "Stale (>7d)" : "Fresh"}
                  </strong>
                  <span
                    className={
                      staleness.stale
                        ? "badge badge-stale"
                        : "badge badge-fresh"
                    }
                    style={{ marginTop: "0.35rem", display: "inline-flex" }}
                  >
                    {staleness.stale ? "Action needed" : "Within 7-day window"}
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Last Published Timestamp</span>
                  <strong className="kpi-value" style={{ fontSize: "1rem" }}>
                    {formatDateTime(store.lastPublishedAt)}
                  </strong>
                  <span className="kpi-meta">
                    {store.lastPublishedAt || "No publication recorded"}
                  </span>
                </div>
                <div className="kpi-card">
                  <span className="kpi-label">Days Elapsed</span>
                  <strong className="kpi-value">
                    {staleness.daysAgo !== null ? `${staleness.daysAgo}d` : "—"}
                  </strong>
                  <span className="kpi-meta">
                    Threshold: {shop.inventorySettings.staleAfterDays} days
                  </span>
                </div>
              </div>

              {staleness.stale && (
                <div
                  className="notice-box notice-warning"
                  style={{ marginBottom: "1rem" }}
                >
                  <AlertTriangle
                    size={18}
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  />
                  <span>
                    Reminder: Your public inventory page currently displays a
                    stale-data warning banner telling visitors to confirm stock
                    at the counter.
                  </span>
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.65rem",
                  marginBottom: "1.25rem",
                }}
              >
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    confirmInventoryPublished(
                      "Confirmed & published weekly stock update",
                    );
                    announce("Weekly stock update confirmed and timestamped.");
                  }}
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Confirm &amp; Publish Weekly Update
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    simulateStaleInventory(10);
                    announce(
                      "Simulated stale timestamp (10 days ago). Check /stock to see the warning banner.",
                    );
                  }}
                >
                  <RefreshCw size={16} aria-hidden="true" />
                  Simulate Stale (10 days ago)
                </button>
              </div>

              <div className="disclosure-card">
                <h3>Public Stock Display Toggles</h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.6rem",
                    marginTop: "0.5rem",
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      gap: "0.5rem",
                      alignItems: "center",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={store.profile.showQuantityPublicly}
                      onChange={(e) =>
                        setProfile({ showQuantityPublicly: e.target.checked })
                      }
                    />
                    Show exact unit quantity publicly on <code>/stock</code>
                  </label>
                  <label
                    style={{
                      display: "flex",
                      gap: "0.5rem",
                      alignItems: "center",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={store.profile.showMrpPublicly}
                      onChange={(e) =>
                        setProfile({ showMrpPublicly: e.target.checked })
                      }
                    />
                    Show indicative MRP publicly on <code>/stock</code>
                  </label>
                </div>
              </div>
            </section>
          )}

          {/* ── 9. QR Code & Counter Poster ───────────────────────────── */}
          {activeTab === "qr" && (
            <section
              id="panel-qr"
              role="tabpanel"
              aria-labelledby="tab-qr"
              className="admin-panel"
            >
              <h2>9. QR Code &amp; Counter Poster</h2>
              <p>
                Set your canonical production website URL so printed counter QR
                posters always point to the permanent address.
              </p>

              <div className="form-grid">
                <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="qr-site-url">
                    Canonical Website URL (<code>siteUrl</code>)
                  </label>
                  <input
                    id="qr-site-url"
                    type="url"
                    placeholder="https://your-pharmacy-domain.in"
                    value={store.profile.siteUrl}
                    onChange={(e) => setProfile({ siteUrl: e.target.value })}
                  />
                  <small>
                    Leave empty in Demo Mode to fall back to the current browser
                    origin. Set before printing permanent counter posters.
                  </small>
                </div>
              </div>

              <div
                className="disclosure-card"
                style={{ marginTop: "1rem", marginBottom: "1rem" }}
              >
                <strong>Resolved QR Destination URL:</strong>
                <div style={{ marginTop: "0.35rem", wordBreak: "break-all" }}>
                  <code>{resolvedQrUrl}</code>
                </div>
              </div>

              <Link href="/qr" className="btn">
                <QrCode size={16} aria-hidden="true" />
                Open QR Poster Generator (PNG / SVG / A4 Print &amp; PvPI ADR
                1800-180-3024)
              </Link>
            </section>
          )}

          {/* ── 10. Contact & Hours ───────────────────────────────────── */}
          {activeTab === "contact" && (
            <section
              id="panel-contact"
              role="tabpanel"
              aria-labelledby="tab-contact"
              className="admin-panel"
            >
              <h2>10. Contact &amp; Hours</h2>
              <p>
                Edit public premises details, opening hours, display contact
                labels, and grievance contact information.
              </p>

              <div className="form-grid">
                <div className="form-field" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="contact-address">Street Address</label>
                  <textarea
                    id="contact-address"
                    rows={2}
                    value={store.profile.address}
                    onChange={(e) => setProfile({ address: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="contact-area">Area / Locality</label>
                  <input
                    id="contact-area"
                    type="text"
                    value={store.profile.area}
                    onChange={(e) => setProfile({ area: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="contact-hours">Opening Hours</label>
                  <input
                    id="contact-hours"
                    type="text"
                    value={store.profile.hours}
                    onChange={(e) => setProfile({ hours: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="contact-phone">
                    Display Phone (label only in Demo)
                  </label>
                  <input
                    id="contact-phone"
                    type="text"
                    value={store.profile.displayPhone}
                    onChange={(e) =>
                      setProfile({ displayPhone: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="contact-email">Public Email</label>
                  <input
                    id="contact-email"
                    type="email"
                    value={store.profile.email}
                    onChange={(e) => setProfile({ email: e.target.value })}
                  />
                </div>
              </div>

              <h3 style={{ marginTop: "1.25rem" }}>Grievance Contact</h3>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="gr-name">Contact Name / Role</label>
                  <input
                    id="gr-name"
                    type="text"
                    value={grievance.name}
                    onChange={(e) =>
                      setProfile({
                        grievanceContact: { ...grievance, name: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="gr-phone">Phone</label>
                  <input
                    id="gr-phone"
                    type="text"
                    value={grievance.phone}
                    onChange={(e) =>
                      setProfile({
                        grievanceContact: {
                          ...grievance,
                          phone: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="gr-email">Email</label>
                  <input
                    id="gr-email"
                    type="email"
                    value={grievance.email}
                    onChange={(e) =>
                      setProfile({
                        grievanceContact: {
                          ...grievance,
                          email: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="gr-hours">Hours</label>
                  <input
                    id="gr-hours"
                    type="text"
                    value={grievance.hours}
                    onChange={(e) =>
                      setProfile({
                        grievanceContact: {
                          ...grievance,
                          hours: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>

              <p style={{ marginTop: "0.75rem", fontSize: "0.88rem" }}>
                Note: Live clickable <code>tel:</code> and WhatsApp links stay
                disabled while <code>phone</code> and <code>whatsapp</code> are
                blank in <code>shop.ts</code> so demo visitors never call a
                placeholder number.
              </p>
            </section>
          )}

          {/* ── 11. Branding & Logo ───────────────────────────────────── */}
          {activeTab === "branding" && (
            <section
              id="panel-branding"
              role="tabpanel"
              aria-labelledby="tab-branding"
              className="admin-panel"
            >
              <h2>11. Branding &amp; Logo</h2>
              <p>
                Preview your pharmacy logo and active theme palette. To change
                the global CSS theme colors for a new client, update{" "}
                <code>shop.palette</code> in <code>shop.ts</code> (and rebuild).
              </p>

              <div className="form-grid" style={{ alignItems: "end" }}>
                <div className="form-field">
                  <label htmlFor="brand-logo-url">Logo URL</label>
                  <input
                    id="brand-logo-url"
                    type="text"
                    placeholder="/demo-logo.svg"
                    value={store.profile.logoUrl}
                    onChange={(e) => setProfile({ logoUrl: e.target.value })}
                  />
                </div>
                <div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setProfile({ logoUrl: "/demo-logo.svg" })}
                  >
                    Reset to Demo Logo
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "1rem",
                  marginTop: "1.1rem",
                }}
              >
                <div
                  className="disclosure-card"
                  style={{ display: "flex", gap: "0.85rem", alignItems: "center" }}
                >
                  <PharmacyLogo
                    logoUrl={store.profile.logoUrl}
                    name={store.profile.name}
                    size={52}
                  />
                  <div>
                    <strong>Light surface preview</strong>
                    <div style={{ fontSize: "0.84rem" }}>
                      {store.profile.shortName ?? shop.shortName}
                    </div>
                  </div>
                </div>
                <div
                  className="disclosure-card"
                  style={{
                    display: "flex",
                    gap: "0.85rem",
                    alignItems: "center",
                    background: "#0F2430",
                    color: "#FFFFFF",
                  }}
                >
                  <PharmacyLogo
                    logoUrl={store.profile.logoUrl}
                    name={store.profile.name}
                    size={52}
                    inverted
                  />
                  <div>
                    <strong>Dark header/footer preview</strong>
                    <div style={{ fontSize: "0.84rem", opacity: 0.85 }}>
                      {store.profile.shortName ?? shop.shortName}
                    </div>
                  </div>
                </div>
              </div>

              <h3 style={{ marginTop: "1.4rem" }}>
                Brand Palette (<code>shop.ts</code> → <code>palette</code>)
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
                  gap: "0.75rem",
                  marginTop: "0.75rem",
                }}
              >
                {(
                  [
                    ["accent", palette.accent],
                    ["surface", palette.surface],
                    ["ink", palette.ink],
                    ["hairline", palette.hairline],
                    ["warm", palette.warm],
                  ] as const
                ).map(([label, hex]) => (
                  <div key={label} className="disclosure-card">
                    <div
                      aria-hidden="true"
                      style={{
                        height: "44px",
                        borderRadius: "6px",
                        background: hex,
                        border: "1px solid rgba(15,36,48,0.18)",
                        marginBottom: "0.5rem",
                      }}
                    />
                    <strong style={{ textTransform: "capitalize" }}>
                      {label}
                    </strong>
                    <div>
                      <code>{hex}</code>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── 12. Publication History ───────────────────────────────── */}
          {activeTab === "history" && (
            <section
              id="panel-history"
              role="tabpanel"
              aria-labelledby="tab-history"
              className="admin-panel"
            >
              <h2>12. Publication History</h2>
              <p>
                Reverse-chronological browser log of seed baseline, manual
                edits, CSV imports, and weekly stock confirmations.
              </p>

              <div className="table-wrap" style={{ marginTop: "1rem" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Source</th>
                      <th>Items</th>
                      <th>Summary</th>
                      <th>Actor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...store.publicationHistory]
                      .sort(
                        (a, b) =>
                          new Date(b.publishedAt).getTime() -
                          new Date(a.publishedAt).getTime(),
                      )
                      .map((entry) => (
                        <tr key={entry.id}>
                          <td>{formatDateTime(entry.publishedAt)}</td>
                          <td>
                            <span
                              className={
                                entry.source === "csv_import"
                                  ? "badge badge-hospital"
                                  : entry.source === "confirm"
                                    ? "badge badge-fresh"
                                    : entry.source === "manual"
                                      ? "badge badge-low-stock"
                                      : "badge badge-demo"
                              }
                            >
                              {entry.source}
                            </span>
                          </td>
                          <td>{entry.itemCount}</td>
                          <td>{entry.summary}</td>
                          <td>{entry.actor}</td>
                        </tr>
                      ))}
                    {store.publicationHistory.length === 0 && (
                      <tr>
                        <td colSpan={5}>{t.admin.historyEmpty}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ── 13. Licence Renewal Reminders ─────────────────────────── */}
          {activeTab === "reminders" && (
            <section
              id="panel-reminders"
              role="tabpanel"
              aria-labelledby="tab-reminders"
              className="admin-panel"
            >
              <h2>13. Licence Renewal Reminders</h2>
              <p>
                Automated browser-side status check for every configured drug
                licence (flags expired, ≤ 30 days urgent, ≤ 90 days upcoming, or
                missing dates).
              </p>

              <div className="table-wrap" style={{ marginTop: "1rem" }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Form</th>
                      <th>Licence Number</th>
                      <th>Valid Until</th>
                      <th>Status</th>
                      <th>Days Remaining</th>
                      <th>Recommended Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {licenceStatuses.map(
                      ({ licence, badgeClass, urgencyLabel, guidance, status }) => (
                        <tr key={licence.id}>
                          <td>
                            <strong>{licence.formType}</strong>
                            <div style={{ fontSize: "0.82rem" }}>
                              {licence.category}
                            </div>
                          </td>
                          <td>
                            <code>{licence.licenceNumber || "—"}</code>
                          </td>
                          <td>{licence.validUntil || "—"}</td>
                          <td>
                            <span className={badgeClass}>{urgencyLabel}</span>
                          </td>
                          <td>
                            {status.daysRemaining !== null
                              ? `${status.daysRemaining}d`
                              : "—"}
                          </td>
                          <td>{guidance}</td>
                        </tr>
                      ),
                    )}
                    {licenceStatuses.length === 0 && (
                      <tr>
                        <td colSpan={6}>
                          No licences found. Add licences in the Drug Licences
                          tab.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
