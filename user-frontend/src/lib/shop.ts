import {
  shop,
  type LicenceFormType,
  type PharmacistProfile,
  type PharmacyLicence,
  type PharmacyType,
  type PriceListDocument,
} from "../../shop";

export { shop };
export type {
  LicenceFormType,
  PharmacistProfile,
  PharmacyLicence,
  PharmacyType,
  PriceListDocument,
};

/**
 * A value from the shop block is “set” once the operator pastes something
 * real into it. The shipped placeholders all begin with “your”, so that
 * is the test. Unknown values render as dashed slots on the page.
 */
export function isSet(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && !/^your\b/i.test(trimmed);
}

/** Normalises a typed number to bare digits: “+91 98765 43210” → “9876543210”. */
export function normaliseNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits;
}

const phoneDigits = normaliseNumber(shop.phone);
const whatsappDigits = normaliseNumber(
  isSet(shop.whatsapp) ? shop.whatsapp : shop.phone,
);

export const phoneIsSet = /^\d{10}$/.test(phoneDigits);
export const whatsappIsSet = /^\d{10}$/.test(whatsappDigits);
export const addressIsSet = isSet(shop.address);
export const areaIsSet = isSet(shop.area);
export const hoursIsSet = isSet(shop.hours);

/** The 10-digit WhatsApp number for the client bundle, or null while unset. */
export const waNumber = whatsappIsSet ? whatsappDigits : null;

/** `tel:` link from the block’s phone field (empty string when unset). */
export function telHref(phone: string = shop.phone): string {
  const digits = normaliseNumber(phone);
  return digits.length > 0 ? `tel:+91${digits}` : "";
}

/** `https://wa.me/…` link with a prefilled message (empty string when unset). */
export function waHref(
  message: string,
  number: string = isSet(shop.whatsapp) ? shop.whatsapp : shop.phone,
): string {
  const digits = normaliseNumber(number);
  if (digits.length === 0) return "";
  return `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`;
}

/** Google Maps link for the shop, preferring a verified Place URL when set. */
export function mapsHref(): string {
  if (
    "mapsUrl" in shop &&
    typeof shop.mapsUrl === "string" &&
    isSet(shop.mapsUrl)
  ) {
    return shop.mapsUrl;
  }
  const query = `${shop.name}, ${shop.address}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export const hasTeleconsultation = shop.specialities.length > 0;

export function isHospitalMode(
  type: PharmacyType = shop.pharmacyType,
): boolean {
  return type === "HOSPITAL";
}

/**
 * Procurement prices (PTR/PTC) are strictly hidden in retail mode unless
 * explicitly enabled by policy for a verified demo/hospital context.
 */
export function canShowProcurementPrices(
  type: PharmacyType,
  allowRetail: boolean = shop.hospitalSettings.allowRetailProcurementPrices,
): boolean {
  return type === "HOSPITAL" || Boolean(allowRetail);
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats a numeric amount in Indian Rupees, returning "—" for empty/invalid values. */
export function formatInr(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "—";
  }
  return inrFormatter.format(value);
}

export type LicenceRenewalState =
  | "valid"
  | "expiring_soon"
  | "expired"
  | "missing";

export interface LicenceRenewalStatus {
  state: LicenceRenewalState;
  label: string;
  daysRemaining: number | null;
  needsAttention: boolean;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Evaluates a licence validity date (YYYY-MM-DD or ISO timestamp) against `now`.
 * - Missing / unparseable -> "missing"
 * - Past validity date (< 0 days remaining) -> "expired"
 * - Within 90 days (0..90 days remaining) -> "expiring_soon"
 * - More than 90 days remaining -> "valid"
 */
export function getLicenceRenewalStatus(
  validUntil: string | undefined,
  now: Date = new Date(),
): LicenceRenewalStatus {
  if (!validUntil || !validUntil.trim()) {
    return {
      state: "missing",
      label: "Validity date missing",
      daysRemaining: null,
      needsAttention: true,
    };
  }

  const parsed = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(validUntil.trim())
      ? `${validUntil.trim()}T23:59:59Z`
      : validUntil.trim(),
  );

  if (Number.isNaN(parsed.getTime())) {
    return {
      state: "missing",
      label: "Invalid validity date",
      daysRemaining: null,
      needsAttention: true,
    };
  }

  const nowUtcMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const expiryUtcMidnight = Date.UTC(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
  );
  const daysRemaining = Math.floor(
    (expiryUtcMidnight - nowUtcMidnight) / MS_PER_DAY,
  );

  if (daysRemaining < 0) {
    return {
      state: "expired",
      label: `Expired ${Math.abs(daysRemaining)}d ago`,
      daysRemaining,
      needsAttention: true,
    };
  }

  if (daysRemaining <= 90) {
    return {
      state: "expiring_soon",
      label: `Expiring in ${daysRemaining}d`,
      daysRemaining,
      needsAttention: true,
    };
  }

  return {
    state: "valid",
    label: "Valid",
    daysRemaining,
    needsAttention: false,
  };
}

/** Resolves the public origin used for canonical links and QR posters. */
export function getPublicOrigin(siteUrl: string = shop.siteUrl): string {
  const trimmed = siteUrl.trim().replace(/\/+$/, "");
  if (isSet(trimmed) && /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return shop.qrDemoFallbackUrl;
}

export interface NavItem {
  href: string;
  /** Full label for the mobile menu. */
  label: string;
  /** Short label for the desktop header row. */
  short: string;
}

export const navItems: NavItem[] = [
  { href: "/", label: "Home", short: "Home" },
  { href: "/stock", label: "Medicines", short: "Medicines" },
  { href: "/disclosures", label: "Disclosures", short: "Disclosures" },
  { href: "/qr", label: "QR Poster", short: "QR Poster" },
  { href: "/order", label: "Order Guide", short: "Order Guide" },
  { href: "/contact", label: "Contact", short: "Contact" },
];
