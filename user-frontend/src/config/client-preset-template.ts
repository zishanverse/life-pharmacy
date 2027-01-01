/**
 * Client Onboarding Preset Template (BLANK — zero fabricated credentials)
 *
 * Copy the values below into `user-frontend/shop.ts` (between SHOP-DATA-START
 * and SHOP-DATA-END) when launching a real pharmacy client site.
 *
 * Legend:
 * - [REQUIRED]                     Must be verified and supplied by the pharmacy owner.
 * - [OPTIONAL]                     Leave blank if unavailable or not applicable.
 * - [CONFIRM WITH DRUG INSPECTOR]  Verify scope/format with the local UP FSDA / Drug Inspector.
 *
 * IMPORTANT:
 * Never attach placeholder licence numbers, fake pharmacist registrations,
 * sample avatars, or synthetic stock records to a real pharmacy or phone number.
 */

import type {
  PharmacistProfile,
  PharmacyLicence,
  PharmacyType,
  PriceListDocument,
} from "../../shop";

export const clientPresetTemplate = {
  // [REQUIRED] Set to false ONLY when real verified client data is installed.
  demoMode: false,

  // [REQUIRED] [CONFIRM WITH DRUG INSPECTOR]
  // "RETAIL" for standalone medical stores; "HOSPITAL" for hospital / in-patient pharmacies
  // (HOSPITAL mode enables mandatory 5-column PTR/PTC disclosures per UP FSDA Order 838 Pt 3).
  pharmacyType: "RETAIL" as PharmacyType,

  // [REQUIRED] Legal/registered trading name matching the Drug Licence certificate.
  name: "",
  // [REQUIRED] Short label for header/bottle/compact displays.
  shortName: "",
  // [OPTIONAL] Short descriptor, e.g. "Retail Pharmacy" or "Hospital Pharmacy".
  kind: "",
  // [OPTIONAL] One-sentence storefront tagline.
  tagline: "",

  // [OPTIONAL] Path under `public/` (e.g. "/client-logo.svg") or verified HTTPS URL.
  logoUrl: "",

  // [REQUIRED before printing permanent QR posters] Canonical HTTPS URL with no trailing slash.
  siteUrl: "",
  // [OPTIONAL] Leave empty in production once `siteUrl` is configured.
  qrDemoFallbackUrl: "",

  // [REQUIRED] Exact licensed premises address as printed on Form 20 / Form 21.
  address: "",
  // [REQUIRED] Locality + city label for headers/search metadata.
  area: "",
  // [REQUIRED] Actual counter opening hours.
  hours: "",

  // [REQUIRED] 10-digit Indian phone number (digits only or "+91 XXXXX XXXXX").
  phone: "",
  // [OPTIONAL] Publicly formatted phone text shown on pages.
  displayPhone: "",
  // [OPTIONAL] 10-digit WhatsApp Business number; leave blank to fall back to `phone`.
  whatsapp: "",
  // [OPTIONAL] Public store enquiry email.
  email: "",
  // [OPTIONAL] Verified Google Maps Place URL.
  mapsUrl: "",

  // [REQUIRED] Consumer / grievance escalation contact.
  grievanceContact: {
    name: "",
    phone: "",
    email: "",
    hours: "",
  },

  // [REQUIRED] All active drug licences (Form 20 / Form 21; include 20B / 21B only if held).
  // [CONFIRM WITH DRUG INSPECTOR] Redact personal IDs, signatures, and sensitive fields before uploading scans.
  licences: [
    // Example structure (replace with verified certificate values):
    // {
    //   id: "lic-client-20",
    //   formType: "FORM 20",
    //   label: "Retail Drug Licence — Non-Biological",
    //   licenceNumber: "", // [REQUIRED] Exact number printed on Form 20
    //   holderName: "", // [REQUIRED] Exact proprietor / firm name
    //   premisesAddress: "", // [REQUIRED] Exact premises address
    //   issuedBy: "FSDA Uttar Pradesh", // [REQUIRED] Licensing authority name
    //   validFrom: "YYYY-MM-DD", // [REQUIRED]
    //   validUntil: "YYYY-MM-DD", // [REQUIRED] Retention/validity end date
    //   category: "RETAIL", // "RETAIL" | "WHOLESALE" | "HOSPITAL"
    //   isSample: false,
    //   documentPreviewNote: "Sensitive fields redacted before public upload.",
    //   documentUrl: "", // [OPTIONAL] URL to redacted PDF/image scan
    // },
  ] as PharmacyLicence[],

  // [REQUIRED] All appointed registered pharmacists.
  // [CONFIRM WITH DRUG INSPECTOR] Confirm whether shift/assistant pharmacists must also be listed.
  pharmacists: [
    // Example structure (replace with verified council registration + WRITTEN photo consent):
    // {
    //   id: "ph-client-1",
    //   name: "", // [REQUIRED] Full name matching State Pharmacy Council certificate
    //   registrationNumber: "", // [REQUIRED] UPPC / State Pharmacy Council registration no.
    //   qualification: "", // [OPTIONAL] e.g. "B.Pharm" or "D.Pharm"
    //   role: "Registered Pharmacist", // [REQUIRED]
    //   dutyHours: "", // [REQUIRED] Actual counter duty hours
    //   photoUrl: "", // [REQUIRED only with written consent — never publish without consent]
    //   photoConsentConfirmed: false, // [REQUIRED] Set true ONLY after signed consent is archived
    //   isSample: false,
    // },
  ] as PharmacistProfile[],

  inventorySettings: {
    // [CONFIRM WITH DRUG INSPECTOR] Weekly cadence = 7 days.
    staleAfterDays: 7,
    // [OPTIONAL] Set true only if the owner chooses to publish exact unit counts publicly.
    showQuantityPublicly: false,
    // [OPTIONAL] Indicative MRP only; actual batch MRP on pack prevails.
    showMrpPublicly: true,
    defaultPageSize: 12,
  },

  hospitalSettings: {
    // [REQUIRED for HOSPITAL pharmacies per UP FSDA Order 838 Pt 3]
    enablePriceListInHospitalMode: true,
    // [CONFIRM WITH DRUG INSPECTOR] Keep false for standalone retail stores unless locally required.
    allowRetailProcurementPrices: false,
    // [OPTIONAL] Verified manufacturer/importer or DPCO Form-V reference PDFs.
    priceListDocuments: [] as PriceListDocument[],
  },

  // Official Pharmacovigilance Programme of India (PvPI) details — keep unchanged unless IPC/CDSCO updates them.
  adrReporting: {
    helpline: "1800-180-3024",
    phoneHref: "tel:18001803024",
    officialPdfUrl:
      "https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadCircularFile/ADR%20QR%20Code.pdf",
    portalUrl: "https://www.adrmsipc.in",
    ipcUrl: "https://www.ipc.gov.in",
    email: "pvpi.ipc@gov.in",
    circularRef: "CDSCO File No. PSUR-13011(14)/3/2025-eoffice (20 Nov 2025)",
  },

  // [OPTIONAL] Storefront categories shown on Home & Inventory filter.
  stock: [
    "Tablets & capsules",
    "Syrups & liquids",
    "Baby & maternal care",
    "Health devices",
    "Chronic care (Rx)",
    "First aid & OTC",
  ],

  // [OPTIONAL] Leave empty unless verified teleconsultation specialists are offered.
  specialities: [] as {
    name: string;
    detail: string;
  }[],

  // [OPTIONAL] Brand palette (Clinical Teal defaults — adjust per client branding).
  palette: {
    accent: "#0B4F6C",
    surface: "#FFFFFF",
    ink: "#0F2430",
    hairline: "#D4E5EA",
    warm: "#B87B3E",
  },
};
