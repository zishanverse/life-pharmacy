export type Locale = "en" | "hi";

export interface TranslationDictionary {
  common: {
    demoBanner: string;
    demoDataBadge: string;
    mandatoryBadge: string;
    unverifiedBadge: string;
    sampleBadge: string;
    freshBadge: string;
    staleBadge: string;
    skipToContent: string;
    menuOpen: string;
    menuClose: string;
    print: string;
    download: string;
    reset: string;
    save: string;
    cancel: string;
    edit: string;
    delete: string;
    add: string;
    search: string;
    clearFilters: string;
    loading: string;
    notSet: string;
    externalLinkNote: string;
    languageToggle: string;
  };
  nav: {
    home: string;
    medicines: string;
    disclosures: string;
    qrPoster: string;
    orderGuide: string;
    contact: string;
    about: string;
    pharmacists: string;
    hospitalPrices: string;
    admin: string;
    visit: string;
    nearMe: string;
    search: string;
    privacy: string;
    terms: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaMedicines: string;
    ctaDisclosures: string;
    ctaQrPoster: string;
    trustLicences: string;
    trustPharmacists: string;
    trustInventory: string;
    trustAdr: string;
    categoriesHeading: string;
    categoriesSubheading: string;
    disclosurePreviewHeading: string;
    disclosurePreviewSubheading: string;
    howItWorksHeading: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
    safetyNotice: string;
  };
  footer: {
    regulatoryNote: string;
    demoDisclaimer: string;
    noOnlineSalesNotice: string;
    adrLine: string;
    linksHeading: string;
    complianceHeading: string;
    contactHeading: string;
    rights: string;
  };
  disclosures: {
    title: string;
    subtitle: string;
    licencesHeading: string;
    licencesNote: string;
    licenceNumberLabel: string;
    holderLabel: string;
    premisesLabel: string;
    issuedByLabel: string;
    validityLabel: string;
    documentLabel: string;
    redactedNote: string;
    renewalValid: string;
    renewalExpiringSoon: string;
    renewalExpired: string;
    renewalMissing: string;
    pharmacistsHeading: string;
    pharmacistsNote: string;
    registrationLabel: string;
    qualificationLabel: string;
    dutyHoursLabel: string;
    consentPending: string;
    grievanceHeading: string;
    grievanceName: string;
    grievancePhone: string;
    grievanceEmail: string;
    grievanceHours: string;
    adrHeading: string;
    adrNote: string;
  };
  inventory: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    allStatuses: string;
    sortLabel: string;
    sortName: string;
    sortGeneric: string;
    sortManufacturer: string;
    sortMrp: string;
    sortStatus: string;
    sortUpdated: string;
    statusLabels: {
      in_stock: string;
      low_stock: string;
      out_of_stock: string;
      data_unavailable: string;
    };
    columns: {
      medicine: string;
      generic: string;
      manufacturer: string;
      pack: string;
      status: string;
      mrp: string;
      quantity: string;
      updated: string;
    };
    freshBannerTitle: string;
    staleBannerTitle: string;
    staleBannerBody: string;
    lastPublishedLabel: string;
    neverPublished: string;
    resultsCount: string;
    emptyTitle: string;
    emptyBody: string;
    prevPage: string;
    nextPage: string;
    pageOf: string;
    mrpDisclaimer: string;
    unavailableNote: string;
    noOrderingNote: string;
  };
  hospitalPrices: {
    title: string;
    subtitle: string;
    retailGuardTitle: string;
    retailGuardBody: string;
    hospitalActiveBadge: string;
    columns: {
      genericBrand: string;
      strengthFormPack: string;
      ptr: string;
      ptc: string;
      mrp: string;
    };
    docsHeading: string;
    docsNote: string;
    effectiveDate: string;
    publisher: string;
    noDocUploaded: string;
    disclaimer: string;
  };
  qr: {
    title: string;
    subtitle: string;
    storePosterHeading: string;
    storePosterNote: string;
    scanInstructionsEn: string;
    scanInstructionsHi: string;
    destinationUrlLabel: string;
    printPoster: string;
    downloadPng: string;
    downloadSvg: string;
    adrPosterHeading: string;
    adrPosterBadge: string;
    adrPosterSubtitle: string;
    adrHelplineLabel: string;
    adrPortalLabel: string;
    adrEmailLabel: string;
    adrCircularLabel: string;
    adrDownloadOfficialPdf: string;
    adrSeparateNotice: string;
  };
  pages: {
    contactTitle: string;
    contactSubtitle: string;
    visitTitle: string;
    visitSubtitle: string;
    orderTitle: string;
    orderSubtitle: string;
    nearMeTitle: string;
    nearMeSubtitle: string;
    aboutTitle: string;
    aboutSubtitle: string;
    privacyTitle: string;
    privacySubtitle: string;
    termsTitle: string;
    termsSubtitle: string;
  };
  admin: {
    title: string;
    subtitle: string;
    demoWarningTitle: string;
    demoWarningBody: string;
    tabs: {
      overview: string;
      inventory: string;
      importExport: string;
      profile: string;
      licences: string;
      pharmacists: string;
      hospital: string;
      history: string;
    };
    actions: {
      addMedicine: string;
      exportPublicCsv: string;
      exportHospitalCsv: string;
      downloadTemplate: string;
      importCsv: string;
      confirmFresh: string;
      simulateStale: string;
      resetDemo: string;
      toggleHospitalMode: string;
      togglePublicQty: string;
      togglePublicMrp: string;
    };
    importPreviewTitle: string;
    validRowsLabel: string;
    errorsLabel: string;
    duplicatesLabel: string;
    applyImport: string;
    historyEmpty: string;
    localOnlyNote: string;
  };
}

export const translations: Record<Locale, TranslationDictionary> = {
  en: {
    common: {
      demoBanner:
        "Sales Demo Mode — Fictional pharmacy profile, sample disclosures, and illustrative medicine data. Changes persist only in your browser.",
      demoDataBadge: "DEMO DATA",
      mandatoryBadge: "Mandatory",
      unverifiedBadge: "Unverified",
      sampleBadge: "Sample",
      freshBadge: "Fresh",
      staleBadge: "Stale (>7 days)",
      skipToContent: "Skip to main content",
      menuOpen: "Open menu",
      menuClose: "Close menu",
      print: "Print",
      download: "Download",
      reset: "Reset",
      save: "Save",
      cancel: "Cancel",
      edit: "Edit",
      delete: "Delete",
      add: "Add",
      search: "Search",
      clearFilters: "Clear filters",
      loading: "Loading…",
      notSet: "Not set in demo",
      externalLinkNote: "Opens in a new tab",
      languageToggle: "हिंदी",
    },
    nav: {
      home: "Home",
      medicines: "Medicines",
      disclosures: "Disclosures",
      qrPoster: "QR Poster",
      orderGuide: "Order Guide",
      contact: "Contact",
      about: "About",
      pharmacists: "Pharmacists",
      hospitalPrices: "Hospital Prices",
      admin: "Demo Admin",
      visit: "Visit",
      nearMe: "Near Me",
      search: "Search",
      privacy: "Privacy",
      terms: "Terms",
    },
    home: {
      eyebrow: "Transparent local pharmacy showcase",
      heroTitle: "Everyday medicines, clear disclosures, and trusted counter care.",
      heroSubtitle:
        "Explore indicative stock availability, licence & pharmacist disclosures, printable QR posters, and official patient-safety reporting links.",
      ctaMedicines: "Browse Medicines",
      ctaDisclosures: "View Disclosures",
      ctaQrPoster: "QR Posters",
      trustLicences: "Drug Licence Display",
      trustPharmacists: "Registered Pharmacists",
      trustInventory: "Dated Stock Status",
      trustAdr: "PvPI ADR Helpline",
      categoriesHeading: "Browse by category",
      categoriesSubheading:
        "Indicative pharmacy stock across six everyday health categories.",
      disclosurePreviewHeading: "Regulatory transparency by design",
      disclosurePreviewSubheading:
        "Built so customers and inspectors can verify key disclosures quickly — without dark patterns or fabricated claims.",
      howItWorksHeading: "How this counter works",
      step1Title: "Check indicative availability",
      step1Body:
        "Search the live demo catalogue by brand, generic salt, manufacturer, or category and review the publication date.",
      step2Title: "Verify pharmacy disclosures",
      step2Body:
        "Inspect licence details (redacted scans), registered pharmacist profiles, duty hours, and grievance contact details.",
      step3Title: "Visit the counter with your prescription",
      step3Body:
        "This site does not sell medicines online or process payments. Final dispensing and counselling happen at the pharmacy counter.",
      safetyNotice:
        "No online ordering, checkout, prescription uploads, or medical advice are provided on this website. Always consult a qualified doctor or registered pharmacist.",
    },
    footer: {
      regulatoryNote:
        "Built for transparent pharmacy disclosures, dated inventory visibility, and patient-safety reporting links.",
      demoDisclaimer:
        "Demonstration template only. All sample licences, pharmacist records, prices, and stock counts are fictional.",
      noOnlineSalesNotice:
        "No online sales, cart, checkout, or automated substitution. Schedule H/H1/X medicines require a valid prescription at the counter.",
      adrLine: "Report suspected adverse drug reactions (PvPI): 1800-180-3024",
      linksHeading: "Explore",
      complianceHeading: "Compliance & Safety",
      contactHeading: "Counter Details",
      rights: "All rights reserved.",
    },
    disclosures: {
      title: "Pharmacy Disclosures",
      subtitle:
        "Public licence records, registered pharmacist roster, grievance officer contact, and adverse drug reaction reporting details.",
      licencesHeading: "Drug Licences (Forms 20 / 21)",
      licencesNote:
        "Placeholder sample numbers are displayed below in Demo Mode. Replace with verified FSDA Uttar Pradesh licence details before launch.",
      licenceNumberLabel: "Licence Number",
      holderLabel: "Licence Holder",
      premisesLabel: "Licensed Premises",
      issuedByLabel: "Issuing Authority",
      validityLabel: "Validity",
      documentLabel: "Redacted Document",
      redactedNote: "Sensitive fields redacted before public upload.",
      renewalValid: "Valid",
      renewalExpiringSoon: "Expiring Soon",
      renewalExpired: "Expired",
      renewalMissing: "Date Missing",
      pharmacistsHeading: "Registered Pharmacists",
      pharmacistsNote:
        "Sample silhouettes are shown below with explicit consent pending flags. Never publish real staff photos without confirmed consent.",
      registrationLabel: "Registration No.",
      qualificationLabel: "Qualification",
      dutyHoursLabel: "Duty Hours",
      consentPending: "Photo consent pending",
      grievanceHeading: "Grievance & Consumer Contact",
      grievanceName: "Contact Person",
      grievancePhone: "Phone",
      grievanceEmail: "Email",
      grievanceHours: "Hours",
      adrHeading: "Adverse Drug Reaction (ADR) Reporting",
      adrNote:
        "Official Pharmacovigilance Programme of India (PvPI) channels for reporting suspected medicine side effects.",
    },
    inventory: {
      title: "Medicine Availability",
      subtitle:
        "Search indicative stock status across brand names, generic salts, manufacturers, and categories.",
      searchPlaceholder: "Search by medicine, brand, generic, or manufacturer…",
      allCategories: "All categories",
      allStatuses: "All statuses",
      sortLabel: "Sort by",
      sortName: "Medicine name",
      sortGeneric: "Generic salt",
      sortManufacturer: "Manufacturer",
      sortMrp: "MRP",
      sortStatus: "Stock status",
      sortUpdated: "Last updated",
      statusLabels: {
        in_stock: "In stock",
        low_stock: "Low stock",
        out_of_stock: "Out of stock",
        data_unavailable: "Data unavailable",
      },
      columns: {
        medicine: "Medicine / Brand",
        generic: "Generic Name",
        manufacturer: "Manufacturer",
        pack: "Pack / Unit",
        status: "Status",
        mrp: "MRP",
        quantity: "Qty",
        updated: "Updated",
      },
      freshBannerTitle: "Inventory recently confirmed",
      staleBannerTitle: "Inventory update overdue (>7 days)",
      staleBannerBody:
        "This stock list has not been re-confirmed within the 7-day freshness window. Please verify availability directly at the counter.",
      lastPublishedLabel: "Last published",
      neverPublished: "Not yet published",
      resultsCount: "medicines found",
      emptyTitle: "No matching medicines",
      emptyBody: "Try clearing filters or searching by generic salt name.",
      prevPage: "Previous",
      nextPage: "Next",
      pageOf: "Page",
      mrpDisclaimer:
        "Indicative MRP only — actual batch MRP printed on the pack prevails at the counter.",
      unavailableNote:
        "\"Data unavailable\" means stock status has not been reported recently and does not mean out of stock.",
      noOrderingNote:
        "Information-only listing. No cart, online ordering, or prescription upload.",
    },
    hospitalPrices: {
      title: "Hospital Price List",
      subtitle:
        "Illustrative manufacturer/importer price-list view for Hospital Pharmacy Mode only (PTR, PTC, and MRP).",
      retailGuardTitle: "Protected in Retail Pharmacy Mode",
      retailGuardBody:
        "Procurement rates (PTR and PTC) are intentionally hidden while the site is in Retail Mode. Switch to Hospital Mode in Demo Admin to preview this view.",
      hospitalActiveBadge: "Hospital Mode Active",
      columns: {
        genericBrand: "Generic / Brand",
        strengthFormPack: "Strength / Form / Pack",
        ptr: "PTR",
        ptc: "PTC",
        mrp: "MRP",
      },
      docsHeading: "Reference Price-List Documents",
      docsNote:
        "Attach verified manufacturer/importer or DPCO Form-V reference PDFs before production launch.",
      effectiveDate: "Effective Date",
      publisher: "Publisher",
      noDocUploaded: "No PDF uploaded (demo placeholder)",
      disclaimer:
        "Sample prices shown for layout demonstration only. Verify live PTR/PTC/MRP against printed invoices and official manufacturer lists.",
    },
    qr: {
      title: "Printable QR Posters",
      subtitle:
        "Generate a counter QR poster linking visitors to this pharmacy page, plus a separate official PvPI ADR reporting poster.",
      storePosterHeading: "Pharmacy Disclosures & Stock QR Poster",
      storePosterNote:
        "Place at the counter or entrance so customers can check indicative availability and disclosures on their phone.",
      scanInstructionsEn:
        "Scan with your phone camera to view pharmacy disclosures, registered pharmacists, and indicative medicine stock.",
      scanInstructionsHi:
        "फ़ार्मेसी विवरण, पंजीकृत फ़ार्मासिस्ट और दवाओं की सांकेतिक उपलब्धता देखने के लिए अपने फ़ोन कैमरे से स्कैन करें।",
      destinationUrlLabel: "Destination URL",
      printPoster: "Print Poster",
      downloadPng: "Download PNG",
      downloadSvg: "Download SVG",
      adrPosterHeading: "Official PvPI ADR Reporting Poster",
      adrPosterBadge: "Separate Official Poster",
      adrPosterSubtitle:
        "Report any suspected adverse drug reaction (side effect) directly to the Pharmacovigilance Programme of India (PvPI).",
      adrHelplineLabel: "Toll-Free Helpline",
      adrPortalLabel: "Official Reporting Portal",
      adrEmailLabel: "PvPI Email",
      adrCircularLabel: "CDSCO Circular Reference",
      adrDownloadOfficialPdf: "Open Official CDSCO ADR QR PDF",
      adrSeparateNotice:
        "Keep the official CDSCO/PvPI ADR QR poster displayed separately from the pharmacy's own promotional or website QR poster.",
    },
    pages: {
      contactTitle: "Contact & Grievance",
      contactSubtitle:
        "Counter details, hours, demo contact placeholders, and grievance escalation contact.",
      visitTitle: "Visit the Counter",
      visitSubtitle:
        "Sample premises address, operating hours, and directions fallback.",
      orderTitle: "How Counter Dispensing Works",
      orderSubtitle:
        "This website is informational only — learn how to check stock and visit the pharmacy safely.",
      nearMeTitle: "Service Area & Walk-In Info",
      nearMeSubtitle:
        "Local walk-in pharmacy coverage details (no live courier claims in Demo Mode).",
      aboutTitle: "About This Template",
      aboutSubtitle:
        "A transparent, bilingual pharmacy showcase built for Uttar Pradesh retail and hospital pharmacies.",
      privacyTitle: "Privacy Notice",
      privacySubtitle:
        "How data is handled in Demo Mode (browser localStorage only) and what changes for production.",
      termsTitle: "Terms & Medical Disclaimer",
      termsSubtitle:
        "Important notices about illustrative pricing, stock freshness, and prescription-only medicines.",
    },
    admin: {
      title: "Demo Admin Dashboard",
      subtitle:
        "Edit demo store details, manage sample inventory, import/export safe RFC-4180 CSV files, and preview Retail vs Hospital Mode.",
      demoWarningTitle: "Browser-Local Demo — No Real Authentication",
      demoWarningBody:
        "Do NOT enter real passwords, Aadhaar numbers, patient data, or unredacted licence scans here. All edits persist only in this browser's localStorage. Production launches require server-side authentication and a database.",
      tabs: {
        overview: "Overview",
        inventory: "Inventory",
        importExport: "CSV Import / Export",
        profile: "Store Profile",
        licences: "Licences",
        pharmacists: "Pharmacists",
        hospital: "Hospital Mode",
        history: "History",
      },
      actions: {
        addMedicine: "Add Medicine",
        exportPublicCsv: "Export Retail CSV (No PTR/PTC)",
        exportHospitalCsv: "Export Hospital CSV (With PTR/PTC)",
        downloadTemplate: "Download CSV Template",
        importCsv: "Select CSV File",
        confirmFresh: "Confirm Inventory Fresh Now",
        simulateStale: "Simulate Stale (>7 Days)",
        resetDemo: "Reset All Demo Data",
        toggleHospitalMode: "Hospital Pharmacy Mode",
        togglePublicQty: "Show Exact Quantity Publicly",
        togglePublicMrp: "Show Indicative MRP Publicly",
      },
      importPreviewTitle: "CSV Import Validation Preview",
      validRowsLabel: "Valid rows",
      errorsLabel: "Errors",
      duplicatesLabel: "Duplicates",
      applyImport: "Apply Valid Rows to Demo Store",
      historyEmpty: "No publication actions logged yet.",
      localOnlyNote: "Stored locally in browser memory / localStorage only.",
    },
  },
  hi: {
    common: {
      demoBanner:
        "सेल्स डेमो मोड — काल्पनिक फ़ार्मेसी प्रोफ़ाइल, नमूना प्रकटीकरण और उदाहरणात्मक दवा डेटा। सभी बदलाव केवल आपके ब्राउज़र में सहेजे जाते हैं।",
      demoDataBadge: "डेमो डेटा",
      mandatoryBadge: "अनिवार्य",
      unverifiedBadge: "असत्यापित",
      sampleBadge: "नमूना",
      freshBadge: "ताज़ा",
      staleBadge: "पुराना (>7 दिन)",
      skipToContent: "मुख्य सामग्री पर जाएँ",
      menuOpen: "मेनू खोलें",
      menuClose: "मेनू बंद करें",
      print: "प्रिंट करें",
      download: "डाउनलोड करें",
      reset: "रीसेट करें",
      save: "सहेजें",
      cancel: "रद्द करें",
      edit: "संपादित करें",
      delete: "हटाएँ",
      add: "जोड़ें",
      search: "खोजें",
      clearFilters: "फ़िल्टर साफ़ करें",
      loading: "लोड हो रहा है…",
      notSet: "डेमो में सेट नहीं है",
      externalLinkNote: "नए टैब में खुलता है",
      languageToggle: "English",
    },
    nav: {
      home: "होम",
      medicines: "दवाइयाँ",
      disclosures: "प्रकटीकरण",
      qrPoster: "QR पोस्टर",
      orderGuide: "ऑर्डर गाइड",
      contact: "संपर्क",
      about: "परिचय",
      pharmacists: "फ़ार्मासिस्ट",
      hospitalPrices: "अस्पताल मूल्य",
      admin: "डेमो एडमिन",
      visit: "पता व समय",
      nearMe: "सेवा क्षेत्र",
      search: "खोज",
      privacy: "गोपनीयता",
      terms: "शर्तें",
    },
    home: {
      eyebrow: "पारदर्शी स्थानीय फ़ार्मेसी प्रदर्शन",
      heroTitle: "रोज़मर्रा की दवाइयाँ, स्पष्ट प्रकटीकरण और विश्वसनीय काउंटर सेवा।",
      heroSubtitle:
        "सांकेतिक स्टॉक उपलब्धता, लाइसेंस एवं फ़ार्मासिस्ट विवरण, प्रिंट करने योग्य QR पोस्टर और आधिकारिक रोगी-सुरक्षा रिपोर्टिंग लिंक देखें।",
      ctaMedicines: "दवाइयाँ देखें",
      ctaDisclosures: "प्रकटीकरण देखें",
      ctaQrPoster: "QR पोस्टर",
      trustLicences: "ड्रग लाइसेंस विवरण",
      trustPharmacists: "पंजीकृत फ़ार्मासिस्ट",
      trustInventory: "दिनांकित स्टॉक स्थिति",
      trustAdr: "PvPI ADR हेल्पलाइन",
      categoriesHeading: "श्रेणी अनुसार देखें",
      categoriesSubheading:
        "छह रोज़मर्रा की स्वास्थ्य श्रेणियों में सांकेतिक फ़ार्मेसी स्टॉक।",
      disclosurePreviewHeading: "पारदर्शी विनियामक विवरण",
      disclosurePreviewSubheading:
        "ग्राहक और निरीक्षक मुख्य विवरण आसानी से जाँच सकें — बिना किसी भ्रामक दावे के।",
      howItWorksHeading: "यह काउंटर कैसे काम करता है",
      step1Title: "सांकेतिक उपलब्धता जाँचें",
      step1Body:
        "ब्रांड, जेनेरिक नाम, निर्माता या श्रेणी से डेमो सूची खोजें और प्रकाशन तिथि देखें।",
      step2Title: "फ़ार्मेसी विवरण सत्यापित करें",
      step2Body:
        "लाइसेंस विवरण (संपादित स्कैन), पंजीकृत फ़ार्मासिस्ट प्रोफ़ाइल, ड्यूटी समय और शिकायत संपर्क देखें।",
      step3Title: "पर्ची के साथ काउंटर पर आएँ",
      step3Body:
        "इस वेबसाइट पर ऑनलाइन बिक्री या भुगतान नहीं होता। अंतिम वितरण और परामर्श फ़ार्मेसी काउंटर पर ही होता है।",
      safetyNotice:
        "इस वेबसाइट पर ऑनलाइन ऑर्डर, भुगतान, पर्ची अपलोड या चिकित्सकीय सलाह उपलब्ध नहीं है। हमेशा योग्य डॉक्टर या पंजीकृत फ़ार्मासिस्ट से परामर्श लें।",
    },
    footer: {
      regulatoryNote:
        "पारदर्शी फ़ार्मेसी प्रकटीकरण, दिनांकित स्टॉक जानकारी और रोगी-सुरक्षा रिपोर्टिंग के लिए निर्मित।",
      demoDisclaimer:
        "यह केवल प्रदर्शन टेम्पलेट है। सभी नमूना लाइसेंस, फ़ार्मासिस्ट रिकॉर्ड, कीमतें और स्टॉक संख्याएँ काल्पनिक हैं।",
      noOnlineSalesNotice:
        "ऑनलाइन बिक्री, कार्ट, चेकआउट या स्वचालित दवा बदलाव उपलब्ध नहीं है। शेड्यूल H/H1/X दवाओं के लिए वैध पर्ची आवश्यक है।",
      adrLine: "दवा के संदिग्ध दुष्प्रभाव की रिपोर्ट करें (PvPI): 1800-180-3024",
      linksHeading: "एक्सप्लोर करें",
      complianceHeading: "अनुपालन एवं सुरक्षा",
      contactHeading: "काउंटर विवरण",
      rights: "सर्वाधिकार सुरक्षित।",
    },
    disclosures: {
      title: "फ़ार्मेसी प्रकटीकरण",
      subtitle:
        "सार्वजनिक लाइसेंस विवरण, पंजीकृत फ़ार्मासिस्ट सूची, शिकायत अधिकारी संपर्क और दुष्प्रभाव रिपोर्टिंग जानकारी।",
      licencesHeading: "ड्रग लाइसेंस (फ़ॉर्म 20 / 21)",
      licencesNote:
        "डेमो मोड में नीचे नमूना लाइसेंस नंबर दिखाए गए हैं। लाइव उपयोग से पहले सत्यापित FSDA उत्तर प्रदेश विवरण दर्ज करें।",
      licenceNumberLabel: "लाइसेंस नंबर",
      holderLabel: "लाइसेंस धारक",
      premisesLabel: "लाइसेंस प्राप्त परिसर",
      issuedByLabel: "जारीकर्ता प्राधिकरण",
      validityLabel: "वैधता अवधि",
      documentLabel: "संपादित दस्तावेज़",
      redactedNote: "सार्वजनिक अपलोड से पहले संवेदनशील जानकारी छिपाई जाती है।",
      renewalValid: "वैध",
      renewalExpiringSoon: "जल्द समाप्त होने वाला",
      renewalExpired: "समाप्त",
      renewalMissing: "तिथि अनुपलब्ध",
      pharmacistsHeading: "पंजीकृत फ़ार्मासिस्ट",
      pharmacistsNote:
        "सहमति लंबित होने के कारण नीचे नमूना चित्र दिखाए गए हैं। बिना स्पष्ट सहमति के वास्तविक फ़ोटो प्रकाशित न करें।",
      registrationLabel: "पंजीकरण संख्या",
      qualificationLabel: "योग्यता",
      dutyHoursLabel: "ड्यूटी समय",
      consentPending: "फ़ोटो सहमति लंबित",
      grievanceHeading: "शिकायत एवं उपभोक्ता संपर्क",
      grievanceName: "संपर्क व्यक्ति",
      grievancePhone: "फ़ोन",
      grievanceEmail: "ईमेल",
      grievanceHours: "समय",
      adrHeading: "प्रतिकूल दवा प्रतिक्रिया (ADR) रिपोर्टिंग",
      adrNote:
        "दवा के संदिग्ध दुष्प्रभावों की रिपोर्ट करने के लिए भारत सरकार के PvPI आधिकारिक माध्यम।",
    },
    inventory: {
      title: "दवा उपलब्धता सूची",
      subtitle:
        "ब्रांड नाम, जेनेरिक सॉल्ट, निर्माता और श्रेणी के आधार पर सांकेतिक स्टॉक स्थिति खोजें।",
      searchPlaceholder: "दवा, ब्रांड, जेनेरिक या निर्माता से खोजें…",
      allCategories: "सभी श्रेणियाँ",
      allStatuses: "सभी स्थितियाँ",
      sortLabel: "क्रमबद्ध करें",
      sortName: "दवा का नाम",
      sortGeneric: "जेनेरिक सॉल्ट",
      sortManufacturer: "निर्माता",
      sortMrp: "MRP",
      sortStatus: "स्टॉक स्थिति",
      sortUpdated: "अंतिम अपडेट",
      statusLabels: {
        in_stock: "स्टॉक में उपलब्ध",
        low_stock: "सीमित स्टॉक",
        out_of_stock: "स्टॉक समाप्त",
        data_unavailable: "डेटा अनुपलब्ध",
      },
      columns: {
        medicine: "दवा / ब्रांड",
        generic: "जेनेरिक नाम",
        manufacturer: "निर्माता",
        pack: "पैक / इकाई",
        status: "स्थिति",
        mrp: "MRP",
        quantity: "मात्रा",
        updated: "अपडेट",
      },
      freshBannerTitle: "स्टॉक सूची हाल ही में सत्यापित",
      staleBannerTitle: "स्टॉक अपडेट लंबित (>7 दिन)",
      staleBannerBody:
        "इस स्टॉक सूची की पिछले 7 दिनों में पुनः पुष्टि नहीं हुई है। कृपया काउंटर पर सीधे उपलब्धता की पुष्टि करें।",
      lastPublishedLabel: "अंतिम प्रकाशन",
      neverPublished: "अभी प्रकाशित नहीं",
      resultsCount: "दवाइयाँ मिलीं",
      emptyTitle: "कोई मिलती हुई दवा नहीं मिली",
      emptyBody: "कृपया फ़िल्टर साफ़ करें या जेनेरिक नाम से खोजें।",
      prevPage: "पिछला",
      nextPage: "अगला",
      pageOf: "पृष्ठ",
      mrpDisclaimer:
        "केवल सांकेतिक MRP — पैक पर छपा वास्तविक बैच MRP ही काउंटर पर मान्य होगा।",
      unavailableNote:
        "\"डेटा अनुपलब्ध\" का अर्थ है कि स्टॉक स्थिति हाल ही में दर्ज नहीं हुई है; इसका अर्थ स्टॉक समाप्त होना नहीं है।",
      noOrderingNote:
        "केवल जानकारी हेतु सूची। कार्ट, ऑनलाइन ऑर्डर या पर्ची अपलोड उपलब्ध नहीं है।",
    },
    hospitalPrices: {
      title: "अस्पताल मूल्य सूची",
      subtitle:
        "केवल अस्पताल फ़ार्मेसी मोड हेतु उदाहरणात्मक निर्माता/आयातक मूल्य सूची (PTR, PTC और MRP)।",
      retailGuardTitle: "खुदरा फ़ार्मेसी मोड में सुरक्षित रूप से छिपा हुआ",
      retailGuardBody:
        "रिटेल मोड में खरीद मूल्य (PTR और PTC) जानबूझकर छिपाए जाते हैं। पूर्वावलोकन के लिए डेमो एडमिन में हॉस्पिटल मोड चालू करें।",
      hospitalActiveBadge: "हॉस्पिटल मोड सक्रिय",
      columns: {
        genericBrand: "जेनेरिक / ब्रांड",
        strengthFormPack: "शक्ति / रूप / पैक",
        ptr: "PTR",
        ptc: "PTC",
        mrp: "MRP",
      },
      docsHeading: "संदर्भ मूल्य-सूची दस्तावेज़",
      docsNote:
        "प्रोडक्शन लॉन्च से पहले सत्यापित निर्माता/आयातक या DPCO फ़ॉर्म-V PDF अपलोड करें।",
      effectiveDate: "प्रभावी तिथि",
      publisher: "प्रकाशक",
      noDocUploaded: "कोई PDF अपलोड नहीं (डेमो प्लेसहोल्डर)",
      disclaimer:
        "ये मूल्य केवल प्रदर्शन के लिए नमूना हैं। वास्तविक PTR/PTC/MRP की पुष्टि इनवॉइस और आधिकारिक निर्माता सूची से करें।",
    },
    qr: {
      title: "प्रिंट करने योग्य QR पोस्टर",
      subtitle:
        "इस फ़ार्मेसी पेज का काउंटर QR पोस्टर और अलग से आधिकारिक PvPI ADR रिपोर्टिंग पोस्टर तैयार करें।",
      storePosterHeading: "फ़ार्मेसी प्रकटीकरण एवं स्टॉक QR पोस्टर",
      storePosterNote:
        "इसे काउंटर या प्रवेश द्वार पर लगाएँ ताकि ग्राहक अपने फ़ोन पर उपलब्धता और विवरण देख सकें।",
      scanInstructionsEn:
        "Scan with your phone camera to view pharmacy disclosures, registered pharmacists, and indicative medicine stock.",
      scanInstructionsHi:
        "फ़ार्मेसी विवरण, पंजीकृत फ़ार्मासिस्ट और दवाओं की सांकेतिक उपलब्धता देखने के लिए अपने फ़ोन कैमरे से स्कैन करें।",
      destinationUrlLabel: "गंतव्य URL",
      printPoster: "पोस्टर प्रिंट करें",
      downloadPng: "PNG डाउनलोड करें",
      downloadSvg: "SVG डाउनलोड करें",
      adrPosterHeading: "आधिकारिक PvPI ADR रिपोर्टिंग पोस्टर",
      adrPosterBadge: "अलग आधिकारिक पोस्टर",
      adrPosterSubtitle:
        "किसी भी संदिग्ध दवा दुष्प्रभाव की रिपोर्ट सीधे भारत के फ़ार्माकोविजिलेंस प्रोग्राम (PvPI) को करें।",
      adrHelplineLabel: "टोल-फ्री हेल्पलाइन",
      adrPortalLabel: "आधिकारिक रिपोर्टिंग पोर्टल",
      adrEmailLabel: "PvPI ईमेल",
      adrCircularLabel: "CDSCO परिपत्र संदर्भ",
      adrDownloadOfficialPdf: "आधिकारिक CDSCO ADR QR PDF खोलें",
      adrSeparateNotice:
        "आधिकारिक CDSCO/PvPI ADR QR पोस्टर को फ़ार्मेसी के अपने वेबसाइट या प्रचार QR पोस्टर से अलग प्रदर्शित करें।",
    },
    pages: {
      contactTitle: "संपर्क एवं शिकायत",
      contactSubtitle:
        "काउंटर विवरण, कार्य समय, डेमो संपर्क प्लेसहोल्डर और शिकायत निवारण संपर्क।",
      visitTitle: "काउंटर पर आएँ",
      visitSubtitle: "नमूना परिसर का पता, खुलने का समय और दिशा-निर्देश।",
      orderTitle: "काउंटर से दवा प्राप्त करने की प्रक्रिया",
      orderSubtitle:
        "यह वेबसाइट केवल सूचना के लिए है — जानें कि स्टॉक कैसे जाँचें और सुरक्षित रूप से काउंटर पर आएँ।",
      nearMeTitle: "सेवा क्षेत्र व वॉक-इन जानकारी",
      nearMeSubtitle:
        "स्थानीय वॉक-इन फ़ार्मेसी कवरेज विवरण (डेमो मोड में कोई लाइव डिलीवरी दावा नहीं)।",
      aboutTitle: "इस टेम्पलेट के बारे में",
      aboutSubtitle:
        "उत्तर प्रदेश के खुदरा और अस्पताल फ़ार्मेसियों के लिए बनाया गया पारदर्शी, द्विभाषी प्रदर्शन।",
      privacyTitle: "गोपनीयता सूचना",
      privacySubtitle:
        "डेमो मोड में डेटा कैसे सहेजा जाता है (केवल ब्राउज़र localStorage) और प्रोडक्शन में क्या बदलता है।",
      termsTitle: "शर्तें और चिकित्सकीय अस्वीकरण",
      termsSubtitle:
        "उदाहरणात्मक मूल्य, स्टॉक ताज़गी और पर्ची-आधारित दवाओं से जुड़ी महत्वपूर्ण सूचनाएँ।",
    },
    admin: {
      title: "डेमो एडमिन डैशबोर्ड",
      subtitle:
        "डेमो स्टोर विवरण बदलें, नमूना इन्वेंट्री प्रबंधित करें, सुरक्षित RFC-4180 CSV आयात/निर्यात करें और रिटेल बनाम हॉस्पिटल मोड देखें।",
      demoWarningTitle: "ब्राउज़र-लोकल डेमो — वास्तविक लॉगिन सुरक्षा नहीं",
      demoWarningBody:
        "कृपया यहाँ वास्तविक पासवर्ड, आधार नंबर, रोगी डेटा या बिना संपादित लाइसेंस स्कैन दर्ज न करें। सभी बदलाव केवल इस ब्राउज़र के localStorage में रहते हैं।",
      tabs: {
        overview: "सारांश",
        inventory: "इन्वेंट्री",
        importExport: "CSV आयात / निर्यात",
        profile: "स्टोर प्रोफ़ाइल",
        licences: "लाइसेंस",
        pharmacists: "फ़ार्मासिस्ट",
        hospital: "हॉस्पिटल मोड",
        history: "इतिहास",
      },
      actions: {
        addMedicine: "दवा जोड़ें",
        exportPublicCsv: "रिटेल CSV निर्यात (PTR/PTC रहित)",
        exportHospitalCsv: "हॉस्पिटल CSV निर्यात (PTR/PTC सहित)",
        downloadTemplate: "CSV टेम्पलेट डाउनलोड करें",
        importCsv: "CSV फ़ाइल चुनें",
        confirmFresh: "स्टॉक को अभी ताज़ा पुष्टि करें",
        simulateStale: "पुराना स्टॉक (>7 दिन) दिखाएँ",
        resetDemo: "सभी डेमो डेटा रीसेट करें",
        toggleHospitalMode: "हॉस्पिटल फ़ार्मेसी मोड",
        togglePublicQty: "सटीक मात्रा सार्वजनिक दिखाएँ",
        togglePublicMrp: "सांकेतिक MRP सार्वजनिक दिखाएँ",
      },
      importPreviewTitle: "CSV आयात सत्यापन पूर्वावलोकन",
      validRowsLabel: "वैध पंक्तियाँ",
      errorsLabel: "त्रुटियाँ",
      duplicatesLabel: "डुप्लीकेट",
      applyImport: "वैध पंक्तियाँ डेमो स्टोर में लागू करें",
      historyEmpty: "अभी कोई प्रकाशन गतिविधि दर्ज नहीं है।",
      localOnlyNote: "केवल ब्राउज़र मेमोरी / localStorage में सहेजा जाता है।",
    },
  },
};
