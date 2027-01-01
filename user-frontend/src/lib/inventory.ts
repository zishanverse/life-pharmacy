import type {
  PharmacistProfile,
  PharmacyLicence,
  PharmacyType,
  PriceListDocument,
} from "./shop";
import { shop } from "./shop";

export type StockStatus =
  | "in_stock"
  | "low_stock"
  | "out_of_stock"
  | "data_unavailable";

export const VALID_STOCK_STATUSES: readonly StockStatus[] = [
  "in_stock",
  "low_stock",
  "out_of_stock",
  "data_unavailable",
] as const;

export interface MedicineRecord {
  id: string;
  medicineName: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  pricingUnit: string;
  category: string;
  stockStatus: StockStatus;
  quantity: number | null;
  mrp: number | null;
  ptr: number | null;
  ptc: number | null;
  lastUpdated: string;
  scheduleNote?: string;
  isSample?: boolean;
}

export interface PublicationLogEntry {
  id: string;
  publishedAt: string;
  source: "seed" | "manual" | "csv_import" | "confirm";
  summary: string;
  actor: string;
  itemCount: number;
}

export interface DemoStoreState {
  profile: Partial<typeof shop> & {
    name: string;
    pharmacyType: PharmacyType;
    address: string;
    area: string;
    hours: string;
    displayPhone: string;
    email: string;
    siteUrl: string;
    logoUrl: string;
    tagline: string;
    allowRetailProcurementPrices: boolean;
    showQuantityPublicly: boolean;
    showMrpPublicly: boolean;
  };
  licences: PharmacyLicence[];
  pharmacists: PharmacistProfile[];
  priceListDocuments: PriceListDocument[];
  medicines: MedicineRecord[];
  lastPublishedAt: string | null;
  publicationHistory: PublicationLogEntry[];
}

export interface StalenessResult {
  stale: boolean;
  daysAgo: number | null;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Checks whether the published inventory timestamp is stale.
 * Strictly `> staleAfterDays` (default 7 days) is stale; exactly 7 days is fresh.
 */
export function isInventoryStale(
  lastPublishedAt: string | null | undefined,
  staleAfterDays: number = shop.inventorySettings.staleAfterDays,
  now: Date = new Date(),
): StalenessResult {
  if (!lastPublishedAt || !lastPublishedAt.trim()) {
    return { stale: true, daysAgo: null };
  }
  const parsed = new Date(lastPublishedAt);
  if (Number.isNaN(parsed.getTime())) {
    return { stale: true, daysAgo: null };
  }
  const diffMs = now.getTime() - parsed.getTime();
  const daysAgo = Math.max(0, Math.floor(diffMs / MS_PER_DAY));
  const exactDays = diffMs / MS_PER_DAY;
  return {
    stale: exactDays > staleAfterDays,
    daysAgo,
  };
}

/**
 * RFC-4180 CSV cell sanitizer with spreadsheet formula-injection neutralization.
 * Prefixes cells beginning with =, +, -, @, tab, or CR with a single quote
 * so Excel/Sheets never execute attacker-controlled formulas.
 */
export function sanitizeCsvCell(
  val: string | number | null | undefined,
): string {
  if (val === null || val === undefined) {
    return "";
  }
  let text = String(val);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/**
 * Parses RFC-4180 CSV text into rows of string cells.
 * Handles UTF-8 BOM, CRLF/LF/CR newlines, quoted fields, and escaped quotes ("").
 * Trims trailing completely empty lines.
 */
export function parseCsvRfc4180(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (input[i + 1] === "\n") {
        i++;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  // Push final field/row if anything remains or the line had commas
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  // Remove completely blank trailing or interior rows
  return rows.filter((cells) => cells.some((c) => c.trim().length > 0));
}

export interface CsvValidationError {
  row: number;
  field: string;
  message: string;
}

export interface CsvDuplicateEntry {
  row: number;
  key: string;
  action: "update_existing" | "duplicate_in_file";
}

export interface CsvValidationResult {
  validRows: MedicineRecord[];
  errors: CsvValidationError[];
  duplicates: CsvDuplicateEntry[];
  totalRows: number;
}

function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

function medicineDuplicateKey(item: {
  medicineName: string;
  strength: string;
  dosageForm: string;
  packSize: string;
}): string {
  return [
    item.medicineName.trim().toLowerCase(),
    item.strength.trim().toLowerCase(),
    item.dosageForm.trim().toLowerCase(),
    item.packSize.trim().toLowerCase(),
  ].join("|");
}

function slugifyId(input: string, index: number): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return `csv-${base || "item"}-${index}`;
}

function parseOptionalNumber(
  raw: string,
  row: number,
  field: string,
  errors: CsvValidationError[],
  opts: { integer?: boolean } = {},
): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Reject values starting with spreadsheet formulas explicitly
  if (/^[=@\t\r]/.test(trimmed)) {
    errors.push({ row, field, message: "Invalid numeric value" });
    return null;
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    errors.push({ row, field, message: `Must be a valid number (got "${trimmed}")` });
    return null;
  }
  if (num < 0) {
    errors.push({ row, field, message: "Cannot be negative" });
    return null;
  }
  if (opts.integer && !Number.isInteger(num)) {
    errors.push({ row, field, message: "Must be a whole number" });
    return null;
  }
  return num;
}

function parseStockStatus(raw: string): StockStatus | null {
  const normalized = raw
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  if ((VALID_STOCK_STATUSES as readonly string[]).includes(normalized)) {
    return normalized as StockStatus;
  }
  return null;
}

const HEADER_ALIASES: Record<string, keyof MedicineRecord> = {
  id: "id",
  medicinename: "medicineName",
  name: "medicineName",
  brandname: "brandName",
  brand: "brandName",
  genericname: "genericName",
  generic: "genericName",
  composition: "genericName",
  manufacturer: "manufacturer",
  company: "manufacturer",
  strength: "strength",
  dosageform: "dosageForm",
  form: "dosageForm",
  packsize: "packSize",
  pack: "packSize",
  pricingunit: "pricingUnit",
  unit: "pricingUnit",
  category: "category",
  stockstatus: "stockStatus",
  status: "stockStatus",
  quantity: "quantity",
  qty: "quantity",
  mrp: "mrp",
  ptr: "ptr",
  ptc: "ptc",
  lastupdated: "lastUpdated",
  updatedat: "lastUpdated",
  schedulenote: "scheduleNote",
  schedule: "scheduleNote",
};

/**
 * Validates an uploaded inventory CSV against schema rules and existing records.
 * Row numbers in errors/duplicates are 1-indexed spreadsheet rows (header = row 1, first data row = row 2).
 */
export function validateInventoryCsv(
  text: string,
  existing: MedicineRecord[] = [],
): CsvValidationResult {
  const rows = parseCsvRfc4180(text);
  if (rows.length === 0) {
    return {
      validRows: [],
      errors: [{ row: 1, field: "file", message: "CSV file is empty" }],
      duplicates: [],
      totalRows: 0,
    };
  }

  const headerCells = rows[0];
  const columnMap = new Map<keyof MedicineRecord, number>();
  headerCells.forEach((cell, idx) => {
    const mapped = HEADER_ALIASES[normalizeHeader(cell)];
    if (mapped && !columnMap.has(mapped)) {
      columnMap.set(mapped, idx);
    }
  });

  const requiredHeaders: (keyof MedicineRecord)[] = [
    "medicineName",
    "genericName",
    "category",
    "stockStatus",
  ];
  const missingHeaders = requiredHeaders.filter((h) => !columnMap.has(h));
  if (missingHeaders.length > 0) {
    return {
      validRows: [],
      errors: missingHeaders.map((field) => ({
        row: 1,
        field,
        message: `Missing required column header "${field}"`,
      })),
      duplicates: [],
      totalRows: Math.max(0, rows.length - 1),
    };
  }

  const existingByKey = new Map<string, MedicineRecord>();
  for (const item of existing) {
    existingByKey.set(medicineDuplicateKey(item), item);
  }

  const seenInFile = new Set<string>();
  const validRows: MedicineRecord[] = [];
  const errors: CsvValidationError[] = [];
  const duplicates: CsvDuplicateEntry[] = [];
  const dataRows = rows.slice(1);
  const nowIso = new Date().toISOString();

  dataRows.forEach((cells, dataIdx) => {
    const rowNum = dataIdx + 2;
    const rowErrors: CsvValidationError[] = [];
    const get = (field: keyof MedicineRecord): string => {
      const idx = columnMap.get(field);
      return idx !== undefined && idx < cells.length ? cells[idx].trim() : "";
    };

    const medicineName = get("medicineName");
    const brandName = get("brandName") || medicineName;
    const genericName = get("genericName");
    const manufacturer = get("manufacturer") || "—";
    const strength = get("strength");
    const dosageForm = get("dosageForm");
    const packSize = get("packSize");
    const pricingUnit = get("pricingUnit") || packSize || "Per pack";
    const category = get("category");
    const rawStatus = get("stockStatus");
    const scheduleNote = get("scheduleNote");
    const rawUpdated = get("lastUpdated");

    if (!medicineName) {
      rowErrors.push({
        row: rowNum,
        field: "medicineName",
        message: "Medicine name is required",
      });
    }
    if (!genericName) {
      rowErrors.push({
        row: rowNum,
        field: "genericName",
        message: "Generic name is required",
      });
    }
    if (!category) {
      rowErrors.push({
        row: rowNum,
        field: "category",
        message: "Category is required",
      });
    }

    const stockStatus = parseStockStatus(rawStatus);
    if (!stockStatus) {
      rowErrors.push({
        row: rowNum,
        field: "stockStatus",
        message: `Invalid stock status "${rawStatus}". Use: ${VALID_STOCK_STATUSES.join(", ")}`,
      });
    }

    const quantity = parseOptionalNumber(
      get("quantity"),
      rowNum,
      "quantity",
      rowErrors,
      { integer: true },
    );
    const mrp = parseOptionalNumber(get("mrp"), rowNum, "mrp", rowErrors);
    const ptr = parseOptionalNumber(get("ptr"), rowNum, "ptr", rowErrors);
    const ptc = parseOptionalNumber(get("ptc"), rowNum, "ptc", rowErrors);

    let lastUpdated = nowIso;
    if (rawUpdated) {
      const parsedDate = new Date(rawUpdated);
      if (Number.isNaN(parsedDate.getTime())) {
        rowErrors.push({
          row: rowNum,
          field: "lastUpdated",
          message: `Invalid date "${rawUpdated}"`,
        });
      } else {
        lastUpdated = parsedDate.toISOString();
      }
    }

    const key = medicineDuplicateKey({
      medicineName,
      strength,
      dosageForm,
      packSize,
    });

    let matchedExisting: MedicineRecord | undefined;
    if (medicineName) {
      if (seenInFile.has(key)) {
        duplicates.push({
          row: rowNum,
          key,
          action: "duplicate_in_file",
        });
      } else {
        seenInFile.add(key);
        matchedExisting = existingByKey.get(key);
        if (matchedExisting) {
          duplicates.push({
            row: rowNum,
            key,
            action: "update_existing",
          });
        }
      }
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
      return;
    }

    validRows.push({
      id:
        get("id") ||
        matchedExisting?.id ||
        slugifyId(medicineName, dataIdx + 1),
      medicineName,
      brandName,
      genericName,
      manufacturer,
      strength,
      dosageForm,
      packSize,
      pricingUnit,
      category,
      stockStatus: stockStatus!,
      quantity,
      mrp,
      ptr,
      ptc,
      lastUpdated,
      ...(scheduleNote ? { scheduleNote } : {}),
      isSample: false,
    });
  });

  return {
    validRows,
    errors,
    duplicates,
    totalRows: dataRows.length,
  };
}

const RETAIL_CSV_HEADERS = [
  "id",
  "medicineName",
  "brandName",
  "genericName",
  "manufacturer",
  "strength",
  "dosageForm",
  "packSize",
  "pricingUnit",
  "category",
  "stockStatus",
  "quantity",
  "mrp",
  "lastUpdated",
  "scheduleNote",
] as const;

const HOSPITAL_CSV_HEADERS = [
  "id",
  "medicineName",
  "brandName",
  "genericName",
  "manufacturer",
  "strength",
  "dosageForm",
  "packSize",
  "pricingUnit",
  "category",
  "stockStatus",
  "quantity",
  "mrp",
  "ptr",
  "ptc",
  "lastUpdated",
  "scheduleNote",
] as const;

/**
 * Exports medicines as UTF-8 BOM RFC-4180 CSV with formula-injection protection.
 * Strictly omits PTR and PTC columns when `includeProcurementPrices` is false.
 */
export function exportInventoryCsv(
  rows: MedicineRecord[],
  includeProcurementPrices: boolean,
): string {
  const headers = includeProcurementPrices
    ? HOSPITAL_CSV_HEADERS
    : RETAIL_CSV_HEADERS;

  const lines: string[] = [headers.join(",")];
  for (const row of rows) {
    const cells = headers.map((header) => sanitizeCsvCell(row[header]));
    lines.push(cells.join(","));
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

/** Builds a downloadable starter CSV template with one clearly marked sample row. */
export function buildCsvTemplate(includeProcurementPrices: boolean): string {
  const sampleRow: MedicineRecord = {
    id: "sample-1",
    medicineName: "Paracetamol 500 mg (Sample)",
    brandName: "DemoPara 500",
    genericName: "Paracetamol",
    manufacturer: "Sample Pharma Pvt Ltd",
    strength: "500 mg",
    dosageForm: "Tablet",
    packSize: "Strip of 15 tablets",
    pricingUnit: "Per strip",
    category: "Tablets & capsules",
    stockStatus: "in_stock",
    quantity: 40,
    mrp: 32.5,
    ptr: includeProcurementPrices ? 22.8 : null,
    ptc: includeProcurementPrices ? 26.0 : null,
    lastUpdated: "2026-12-29T10:00:00+05:30",
    scheduleNote: "OTC",
    isSample: true,
  };
  return exportInventoryCsv([sampleRow], includeProcurementPrices);
}

/** Returns a safe public retail view with procurement prices (PTR/PTC) removed. */
export function stripProcurementPrices(row: MedicineRecord): MedicineRecord {
  return {
    ...row,
    ptr: null,
    ptc: null,
  };
}

export type MedicineSortField =
  | "name"
  | "generic"
  | "manufacturer"
  | "mrp"
  | "status"
  | "updated";

export interface MedicineFilterOptions {
  search?: string;
  category?: string;
  stockStatus?: StockStatus | "all" | "";
  sortBy?: MedicineSortField;
  sortDir?: "asc" | "desc";
}

const STATUS_SORT_ORDER: Record<StockStatus, number> = {
  in_stock: 0,
  low_stock: 1,
  out_of_stock: 2,
  data_unavailable: 3,
};

/** Filters and sorts medicines cleanly without mutating the source array. */
export function filterAndSortMedicines(
  rows: MedicineRecord[],
  opts: MedicineFilterOptions = {},
): MedicineRecord[] {
  const query = (opts.search ?? "").trim().toLowerCase();
  const category = (opts.category ?? "").trim();
  const stockStatus = opts.stockStatus ?? "";
  const sortBy = opts.sortBy ?? "name";
  const sortDir = opts.sortDir ?? "asc";
  const dir = sortDir === "desc" ? -1 : 1;

  const filtered = rows.filter((item) => {
    if (category && category !== "all" && item.category !== category) {
      return false;
    }
    if (stockStatus && stockStatus !== "all" && item.stockStatus !== stockStatus) {
      return false;
    }
    if (query) {
      const haystack = [
        item.medicineName,
        item.brandName,
        item.genericName,
        item.manufacturer,
        item.strength,
        item.category,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "generic":
        return a.genericName.localeCompare(b.genericName) * dir;
      case "manufacturer":
        return a.manufacturer.localeCompare(b.manufacturer) * dir;
      case "mrp": {
        const av = a.mrp;
        const bv = b.mrp;
        if (av === null && bv === null) return 0;
        if (av === null) return 1;
        if (bv === null) return -1;
        return (av - bv) * dir;
      }
      case "status":
        return (
          (STATUS_SORT_ORDER[a.stockStatus] - STATUS_SORT_ORDER[b.stockStatus]) *
          dir
        );
      case "updated": {
        const at = new Date(a.lastUpdated).getTime();
        const bt = new Date(b.lastUpdated).getTime();
        return (at - bt) * dir;
      }
      case "name":
      default:
        return a.medicineName.localeCompare(b.medicineName) * dir;
    }
  });
}

export interface InventorySummary {
  total: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
  dataUnavailable: number;
  categories: number;
  lastUpdated: string | null;
}

/** Computes summary counts across all inventory records. */
export function computeInventorySummary(
  rows: MedicineRecord[],
): InventorySummary {
  const categorySet = new Set<string>();
  let inStock = 0;
  let lowStock = 0;
  let outOfStock = 0;
  let dataUnavailable = 0;
  let latestMs = -Infinity;
  let lastUpdated: string | null = null;

  for (const row of rows) {
    categorySet.add(row.category);
    if (row.stockStatus === "in_stock") inStock++;
    else if (row.stockStatus === "low_stock") lowStock++;
    else if (row.stockStatus === "out_of_stock") outOfStock++;
    else if (row.stockStatus === "data_unavailable") dataUnavailable++;

    const ms = new Date(row.lastUpdated).getTime();
    if (!Number.isNaN(ms) && ms > latestMs) {
      latestMs = ms;
      lastUpdated = row.lastUpdated;
    }
  }

  return {
    total: rows.length,
    inStock,
    lowStock,
    outOfStock,
    dataUnavailable,
    categories: categorySet.size,
    lastUpdated,
  };
}
