import { shop } from "../../shop";

export { shop };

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

/** `tel:` link from the block’s phone field. */
export function telHref(phone: string = shop.phone): string {
  return `tel:+91${normaliseNumber(phone)}`;
}

/** `https://wa.me/…` link with a prefilled message. */
export function waHref(
  message: string,
  number: string = isSet(shop.whatsapp) ? shop.whatsapp : shop.phone,
): string {
  const digits = normaliseNumber(number);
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

export interface NavItem {
  href: string;
  /** Full label for the mobile menu. */
  label: string;
  /** Short label for the desktop header row. */
  short: string;
}

export const navItems: NavItem[] = [
  { href: "/search", label: "Find a medicine", short: "Search" },
  { href: "/order", label: "How to order", short: "Order" },
  { href: "/visit", label: "Timings and location", short: "Visit" },
  { href: "/stock", label: "Products", short: "Products" },
  { href: "/near-me", label: "Delivery", short: "Delivery" },
  ...(hasTeleconsultation
    ? [
        {
          href: "/teleconsultation",
          label: "Teleconsultation",
          short: "Teleconsult",
        },
      ]
    : []),
  { href: "/contact", label: "Contact", short: "Contact" },
];
