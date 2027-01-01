// ── SHOP-DATA-START ─────────────────────
// Reusable pharmacy template configuration — active default is a
// clearly fictional DEMONSTRATION pharmacy ("Arogya Kendra Pharmacy (Demo)").
//
// IMPORTANT: Never attach fabricated licences, fake pharmacist registrations,
// or sample illustrations to a real pharmacy or real phone number.
// Real client details replace this entire block during onboarding.
// (Prior verified Life Pharmacy data is preserved in git commit 110d24c.)

export type PharmacyType = "RETAIL" | "HOSPITAL";

export type LicenceFormType = "FORM 20" | "FORM 21" | "FORM 20B" | "FORM 21B";

export interface PharmacyLicence {
  id: string;
  formType: LicenceFormType;
  label: string;
  licenceNumber: string;
  holderName: string;
  premisesAddress: string;
  issuedBy: string;
  validFrom: string;
  validUntil: string;
  category: "RETAIL" | "WHOLESALE" | "HOSPITAL";
  isSample: boolean;
  documentPreviewNote: string;
  documentUrl: string;
}

export interface PharmacistProfile {
  id: string;
  name: string;
  registrationNumber: string;
  qualification: string;
  role: string;
  dutyHours: string;
  photoUrl: string;
  photoConsentConfirmed: boolean;
  isSample: boolean;
}

export interface PriceListDocument {
  id: string;
  title: string;
  publisher: string;
  effectiveDate: string;
  documentUrl: string;
  isSample: boolean;
  note: string;
}

export const shop = {
  demoMode: true,
  pharmacyType: "RETAIL" as PharmacyType,
  name: "Arogya Kendra Pharmacy (Demo)",
  shortName: "Arogya Kendra",
  kind: "Retail Pharmacy · Sales Demo",
  tagline:
    "Everyday medicines, transparent disclosures, and trusted local pharmacy care.",
  logoUrl: "/demo-logo.svg",
  // Leave empty until the pharmacy's verified production canonical URL is set.
  siteUrl: "",
  qrDemoFallbackUrl: "https://example-pharmacy-demo.invalid",
  address:
    "Shop 12 (Sample Premises), Demo Health Arcade, Gomti Nagar, Lucknow, Uttar Pradesh 226010",
  area: "Gomti Nagar, Lucknow (Sample Area)",
  hours: "Open daily, 8 AM – 10 PM (Sample)",
  // Keep phone & whatsapp empty in demo mode so visitors never call or message a stranger.
  phone: "",
  displayPhone: "+91 00000 00000 (Demo)",
  whatsapp: "",
  email: "demo@example-pharmacy.invalid",
  // Leave empty in demo mode so search fallback / demo notice applies.
  mapsUrl: "",
  grievanceContact: {
    name: "Sample Store Manager (Demo)",
    phone: "+91 00000 00000 (Demo)",
    email: "grievance@example-pharmacy.invalid",
    hours: "Mon–Sat, 10 AM – 6 PM (Sample)",
  },
  licences: [
    {
      id: "lic-demo-20",
      formType: "FORM 20",
      label: "Retail Drug Licence — Non-Biological (Sample)",
      licenceNumber: "UP-LKO-DEMO-20-00001",
      holderName: "Sample Licence Holder (Demo)",
      premisesAddress:
        "Shop 12 (Sample Premises), Demo Health Arcade, Gomti Nagar, Lucknow, Uttar Pradesh 226010",
      issuedBy: "FSDA Uttar Pradesh (Sample Authority Label)",
      validFrom: "2025-04-01",
      validUntil: "2030-03-31",
      category: "RETAIL",
      isSample: true,
      documentPreviewNote:
        "Sensitive fields redacted before public upload (Sample placeholder — no scan uploaded).",
      documentUrl: "",
    },
    {
      id: "lic-demo-21",
      formType: "FORM 21",
      label: "Retail Drug Licence — Biological & Schedule C/C1 (Sample)",
      licenceNumber: "UP-LKO-DEMO-21-00001",
      holderName: "Sample Licence Holder (Demo)",
      premisesAddress:
        "Shop 12 (Sample Premises), Demo Health Arcade, Gomti Nagar, Lucknow, Uttar Pradesh 226010",
      issuedBy: "FSDA Uttar Pradesh (Sample Authority Label)",
      validFrom: "2025-04-01",
      validUntil: "2030-03-31",
      category: "RETAIL",
      isSample: true,
      documentPreviewNote:
        "Sensitive fields redacted before public upload (Sample placeholder — no scan uploaded).",
      documentUrl: "",
    },
  ] as PharmacyLicence[],
  pharmacists: [
    {
      id: "ph-demo-1",
      name: "Dr. Aarav Sharma (Sample)",
      registrationNumber: "UPPC-DEMO-00001",
      qualification: "B.Pharm (Sample)",
      role: "Chief Registered Pharmacist",
      dutyHours: "Mon–Sat, 8 AM – 4 PM (Sample)",
      photoUrl: "/demo-pharmacist-1.svg",
      photoConsentConfirmed: false,
      isSample: true,
    },
    {
      id: "ph-demo-2",
      name: "Ms. Meera Verma (Sample)",
      registrationNumber: "UPPC-DEMO-00002",
      qualification: "D.Pharm (Sample)",
      role: "Registered Duty Pharmacist",
      dutyHours: "Daily, 4 PM – 10 PM (Sample)",
      photoUrl: "/demo-pharmacist-2.svg",
      photoConsentConfirmed: false,
      isSample: true,
    },
  ] as PharmacistProfile[],
  inventorySettings: {
    staleAfterDays: 7,
    showQuantityPublicly: false,
    showMrpPublicly: true,
    defaultPageSize: 12,
  },
  hospitalSettings: {
    enablePriceListInHospitalMode: true,
    allowRetailProcurementPrices: false,
    priceListDocuments: [
      {
        id: "doc-demo-1",
        title: "Sample Manufacturer Price List Index (Demo)",
        publisher: "Illustrative Manufacturer / Importer",
        effectiveDate: "2026-10-01",
        documentUrl: "",
        isSample: true,
        note: "Replace with verified DPCO / Form-V or manufacturer/importer PDF.",
      },
    ] as PriceListDocument[],
  },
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
  stock: [
    "Tablets & capsules",
    "Syrups & liquids",
    "Baby & maternal care",
    "Health devices",
    "Chronic care (Rx)",
    "First aid & OTC",
  ],
  specialities: [] as {
    name: string;
    detail: string;
  }[],
  palette: {
    accent: "#0B4F6C",
    surface: "#FFFFFF",
    ink: "#0F2430",
    hairline: "#D4E5EA",
    warm: "#B87B3E",
  },
};
// ── SHOP-DATA-END ───────────────────────
