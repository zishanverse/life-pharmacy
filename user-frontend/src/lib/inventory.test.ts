import { describe, expect, it } from "vitest";
import { seedMedicines } from "../data/medicines";
import {
  computeInventorySummary,
  exportInventoryCsv,
  filterAndSortMedicines,
  isInventoryStale,
  parseCsvRfc4180,
  sanitizeCsvCell,
  stripProcurementPrices,
  validateInventoryCsv,
  type MedicineRecord,
} from "./inventory";

const SAMPLE_EXISTING: MedicineRecord[] = [
  {
    id: "ex-1",
    medicineName: "Paracetamol 500 mg Tablet",
    brandName: "DemoPara 500",
    genericName: "Paracetamol",
    manufacturer: "BharatCare Labs (Demo)",
    strength: "500 mg",
    dosageForm: "Tablet",
    packSize: "Strip of 15 tablets",
    pricingUnit: "Per strip",
    category: "Tablets & capsules",
    stockStatus: "in_stock",
    quantity: 40,
    mrp: 32.5,
    ptr: 22.8,
    ptc: 26.0,
    lastUpdated: "2026-12-29T10:00:00+05:30",
    isSample: true,
  },
];

describe("seedMedicines dataset integrity", () => {
  it("contains 50 clearly synthetic records across all 4 stock statuses", () => {
    expect(seedMedicines.length).toBe(50);
    expect(seedMedicines.every((m) => m.isSample === true)).toBe(true);

    const summary = computeInventorySummary(seedMedicines);
    expect(summary.total).toBe(50);
    expect(summary.inStock).toBeGreaterThan(0);
    expect(summary.lowStock).toBeGreaterThan(0);
    expect(summary.outOfStock).toBeGreaterThan(0);
    expect(summary.dataUnavailable).toBeGreaterThan(0);
    expect(summary.categories).toBe(6);
  });
});

describe("parseCsvRfc4180", () => {
  it("strips UTF-8 BOM, handles CRLF, quoted commas, and escaped quotes", () => {
    const csv =
      '\uFEFFname,note,price\r\n"Tab, 500mg","He said ""take after food""",32.50\r\n\r\n';
    const rows = parseCsvRfc4180(csv);
    expect(rows).toEqual([
      ["name", "note", "price"],
      ["Tab, 500mg", 'He said "take after food"', "32.50"],
    ]);
  });
});

describe("sanitizeCsvCell", () => {
  it("neutralizes spreadsheet formula prefixes", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeCsvCell("+1+2")).toBe("'+1+2");
    expect(sanitizeCsvCell("-100")).toBe("'-100");
    expect(sanitizeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });

  it("quotes cells containing commas, quotes, or newlines", () => {
    expect(sanitizeCsvCell('Strip, "10s"')).toBe('"Strip, ""10s"""');
  });
});

describe("validateInventoryCsv", () => {
  it("accepts valid rows and flags duplicates (existing & in-file)", () => {
    const csv = [
      "medicineName,genericName,strength,dosageForm,packSize,category,stockStatus,quantity,mrp,ptr,ptc",
      "Paracetamol 500 mg Tablet,Paracetamol,500 mg,Tablet,Strip of 15 tablets,Tablets & capsules,in_stock,50,32.5,22.8,26.0",
      "New Drug 10 mg,NewSalt,10 mg,Tablet,Strip of 10,Tablets & capsules,low_stock,4,100,70,80",
      "New Drug 10 mg,NewSalt,10 mg,Tablet,Strip of 10,Tablets & capsules,low_stock,4,100,70,80",
    ].join("\n");

    const result = validateInventoryCsv(csv, SAMPLE_EXISTING);
    expect(result.errors).toEqual([]);
    expect(result.totalRows).toBe(3);
    expect(result.validRows.length).toBe(3);
    expect(result.duplicates).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ row: 2, action: "update_existing" }),
        expect.objectContaining({ row: 4, action: "duplicate_in_file" }),
      ]),
    );
  });

  it("reports missing required fields, invalid stockStatus, and negative prices", () => {
    const csv = [
      "medicineName,genericName,category,stockStatus,quantity,mrp",
      ",Paracetamol,Tablets & capsules,in_stock,10,25",
      "BadStatus,Salt,Tablets & capsules,maybe_available,10,25",
      "NegPrice,Salt,Tablets & capsules,in_stock,-5,-12.5",
    ].join("\n");

    const result = validateInventoryCsv(csv, []);
    expect(result.validRows.length).toBe(0);
    expect(result.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ row: 2, field: "medicineName" }),
        expect.objectContaining({ row: 3, field: "stockStatus" }),
        expect.objectContaining({ row: 4, field: "quantity" }),
        expect.objectContaining({ row: 4, field: "mrp" }),
      ]),
    );
  });
});

describe("exportInventoryCsv", () => {
  const maliciousRow: MedicineRecord = {
    ...SAMPLE_EXISTING[0],
    medicineName: "=HYPERLINK(\"https://evil.example\")",
    manufacturer: "@evil",
  };

  it("strictly omits PTR and PTC columns when includeProcurementPrices is false", () => {
    const csv = exportInventoryCsv([maliciousRow], false);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    const rows = parseCsvRfc4180(csv);
    expect(rows[0]).not.toContain("ptr");
    expect(rows[0]).not.toContain("ptc");
    // Formula neutralization applied
    expect(rows[1][1].startsWith("'=")).toBe(true);
    expect(rows[1][4].startsWith("'@")).toBe(true);
  });

  it("includes PTR and PTC columns when includeProcurementPrices is true", () => {
    const csv = exportInventoryCsv([SAMPLE_EXISTING[0]], true);
    const rows = parseCsvRfc4180(csv);
    expect(rows[0]).toContain("ptr");
    expect(rows[0]).toContain("ptc");
  });
});

describe("isInventoryStale", () => {
  const now = new Date("2026-12-30T12:00:00Z");

  it("marks null/empty timestamps as stale", () => {
    expect(isInventoryStale(null, 7, now)).toEqual({
      stale: true,
      daysAgo: null,
    });
  });

  it("treats 6 days and exactly 7 days as fresh, and >7 days as stale", () => {
    const sixDaysAgo = new Date(
      now.getTime() - 6 * 24 * 60 * 60 * 1000,
    ).toISOString();
    const sevenDaysAgo = new Date(
      now.getTime() - 7 * 24 * 60 * 60 * 1000,
    ).toISOString();
    const eightDaysAgo = new Date(
      now.getTime() - 8 * 24 * 60 * 60 * 1000,
    ).toISOString();

    expect(isInventoryStale(sixDaysAgo, 7, now)).toEqual({
      stale: false,
      daysAgo: 6,
    });
    expect(isInventoryStale(sevenDaysAgo, 7, now)).toEqual({
      stale: false,
      daysAgo: 7,
    });
    expect(isInventoryStale(eightDaysAgo, 7, now)).toEqual({
      stale: true,
      daysAgo: 8,
    });
  });
});

describe("filterAndSortMedicines & stripProcurementPrices", () => {
  it("filters by search, category, and stockStatus and sorts by MRP", () => {
    const results = filterAndSortMedicines(seedMedicines, {
      search: "paracetamol",
      category: "Tablets & capsules",
      stockStatus: "in_stock",
      sortBy: "mrp",
      sortDir: "desc",
    });
    expect(results.length).toBe(2);
    expect(results[0].mrp!).toBeGreaterThanOrEqual(results[1].mrp!);
  });

  it("strips ptr and ptc without mutating original record", () => {
    const original = SAMPLE_EXISTING[0];
    const safe = stripProcurementPrices(original);
    expect(safe.ptr).toBeNull();
    expect(safe.ptc).toBeNull();
    expect(original.ptr).toBe(22.8);
    expect(original.ptc).toBe(26.0);
  });
});
