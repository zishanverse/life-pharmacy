import { describe, expect, it } from "vitest";
import {
  canShowProcurementPrices,
  formatInr,
  getLicenceRenewalStatus,
  isHospitalMode,
  isSet,
  mapsHref,
  normaliseNumber,
  phoneIsSet,
  shop,
  telHref,
  waHref,
  waNumber,
  whatsappIsSet,
} from "./shop";

describe("demo shop defaults", () => {
  it("ships clearly labelled fictional demo data with empty phone/whatsapp/mapsUrl", () => {
    expect(shop.demoMode).toBe(true);
    expect(shop.pharmacyType).toBe("RETAIL");
    expect(shop.name).toContain("Demo");
    expect(shop.phone).toBe("");
    expect(shop.whatsapp).toBe("");
    expect(shop.mapsUrl).toBe("");
    expect(phoneIsSet).toBe(false);
    expect(whatsappIsSet).toBe(false);
    expect(waNumber).toBeNull();
    expect(shop.licences.every((l) => l.isSample)).toBe(true);
    expect(
      shop.pharmacists.every(
        (p) => p.isSample && p.photoConsentConfirmed === false,
      ),
    ).toBe(true);
    expect(shop.adrReporting.helpline).toBe("1800-180-3024");
  });
});

describe("isSet", () => {
  it("marks the shipped placeholders as unset", () => {
    expect(isSet("Your shop address")).toBe(false);
    expect(isSet("your locality")).toBe(false);
    expect(isSet("your timings")).toBe(false);
    expect(isSet("your number")).toBe(false);
    expect(isSet("  ")).toBe(false);
    expect(isSet("")).toBe(false);
  });

  it("marks real pasted values as set", () => {
    expect(isSet("Gomti Nagar, Lucknow 226010")).toBe(true);
    expect(isSet("Open daily, 8 AM – 10 PM")).toBe(true);
  });
});

describe("normaliseNumber", () => {
  it("keeps a bare 10-digit number", () => {
    expect(normaliseNumber("8595729548")).toBe("8595729548");
  });

  it("strips spaces, dashes and a leading +91", () => {
    expect(normaliseNumber("+91 85957 29548")).toBe("8595729548");
    expect(normaliseNumber("+91 98765 43210")).toBe("9876543210");
    expect(normaliseNumber("98765-43210")).toBe("9876543210");
  });

  it("leaves placeholder text with no digits", () => {
    expect(normaliseNumber("your number")).toBe("");
  });
});

describe("telHref", () => {
  it("returns empty string when default demo phone is unset", () => {
    expect(telHref()).toBe("");
  });

  it("builds a tel link with the country code when given a phone", () => {
    expect(telHref("9876543210")).toBe("tel:+919876543210");
    expect(telHref("+91 98765 43210")).toBe("tel:+919876543210");
  });
});

describe("waHref", () => {
  it("returns empty string when default demo whatsapp is unset", () => {
    expect(waHref("Hello")).toBe("");
  });

  it("builds a wa.me link with an encoded message", () => {
    expect(waHref("Hello, do you have this in stock?", "9876543210")).toBe(
      "https://wa.me/919876543210?text=" +
        encodeURIComponent("Hello, do you have this in stock?"),
    );
  });

  it("normalises a passed number before building the link", () => {
    const href = waHref("Hello", "+91 98765 43210");
    expect(href.startsWith("https://wa.me/919876543210?text=")).toBe(true);
  });
});

describe("mapsHref", () => {
  it("falls back to a Google Maps search URL when mapsUrl is empty in demo mode", () => {
    const href = mapsHref();
    expect(href.startsWith("https://www.google.com/maps/search/?api=1&query=")).toBe(
      true,
    );
    expect(href).toContain(encodeURIComponent(shop.name));
  });
});

describe("hospital mode & procurement price privacy", () => {
  it("detects hospital mode accurately", () => {
    expect(isHospitalMode("RETAIL")).toBe(false);
    expect(isHospitalMode("HOSPITAL")).toBe(true);
  });

  it("hides PTR/PTC in retail mode unless explicitly allowed", () => {
    expect(canShowProcurementPrices("RETAIL")).toBe(false);
    expect(canShowProcurementPrices("RETAIL", false)).toBe(false);
    expect(canShowProcurementPrices("RETAIL", true)).toBe(true);
    expect(canShowProcurementPrices("HOSPITAL", false)).toBe(true);
  });
});

describe("formatInr", () => {
  it("formats Indian Rupee amounts with 2 decimals", () => {
    expect(formatInr(32.5)).toContain("32.50");
    expect(formatInr(1299)).toContain("1,299.00");
    expect(formatInr(0)).toContain("0.00");
  });

  it("returns em dash for null, undefined, or NaN", () => {
    expect(formatInr(null)).toBe("—");
    expect(formatInr(undefined)).toBe("—");
    expect(formatInr(Number.NaN)).toBe("—");
  });
});

describe("getLicenceRenewalStatus", () => {
  const fixedNow = new Date("2026-12-30T12:00:00Z");

  it("returns missing when date is empty or invalid", () => {
    expect(getLicenceRenewalStatus("", fixedNow).state).toBe("missing");
    expect(getLicenceRenewalStatus(undefined, fixedNow).state).toBe("missing");
    expect(getLicenceRenewalStatus("not-a-date", fixedNow).state).toBe("missing");
  });

  it("returns expired when validity date is in the past", () => {
    const status = getLicenceRenewalStatus("2026-12-20", fixedNow);
    expect(status.state).toBe("expired");
    expect(status.needsAttention).toBe(true);
    expect(status.daysRemaining).toBe(-10);
  });

  it("returns expiring_soon when within 90 days", () => {
    const status = getLicenceRenewalStatus("2027-02-15", fixedNow);
    expect(status.state).toBe("expiring_soon");
    expect(status.needsAttention).toBe(true);
    expect(status.daysRemaining).toBeGreaterThanOrEqual(0);
    expect(status.daysRemaining).toBeLessThanOrEqual(90);
  });

  it("returns valid when more than 90 days remain", () => {
    const status = getLicenceRenewalStatus("2030-03-31", fixedNow);
    expect(status.state).toBe("valid");
    expect(status.needsAttention).toBe(false);
    expect(status.daysRemaining).toBeGreaterThan(90);
  });
});
