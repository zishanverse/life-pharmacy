"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Phone,
  Printer,
  ShieldAlert,
} from "lucide-react";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";
import { PharmacyLogo } from "@/components/pharmacy-logo";
import { getPublicOrigin, isSet, shop } from "@/lib/shop";

const noopSubscribe = () => () => {};
const getClientOrigin = () =>
  typeof window !== "undefined" && window.location?.origin
    ? window.location.origin
    : shop.qrDemoFallbackUrl;
const getServerOrigin = () => shop.qrDemoFallbackUrl;

interface QrResult {
  url: string;
  png: string;
  svg: string;
  error: boolean;
}

function safeFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "pharmacy"
  );
}

export default function QrPage() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();
  const browserOrigin = useSyncExternalStore(
    noopSubscribe,
    getClientOrigin,
    getServerOrigin,
  );

  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [qrState, setQrState] = useState<QrResult | null>(null);

  const configuredSiteUrl = store.profile.siteUrl.trim().replace(/\/+$/, "");
  const defaultUrl =
    isSet(configuredSiteUrl) && /^https?:\/\//i.test(configuredSiteUrl)
      ? getPublicOrigin(configuredSiteUrl)
      : browserOrigin;
  const targetUrl = customUrl ?? defaultUrl;
  const trimmedUrl = targetUrl.trim();

  useEffect(() => {
    if (!trimmedUrl) {
      return;
    }

    let active = true;
    const options: QRCode.QRCodeToDataURLOptions = {
      errorCorrectionLevel: "H",
      margin: 4,
      width: 1024,
      color: {
        dark: "#0F2430",
        light: "#FFFFFF",
      },
    };

    Promise.all([
      QRCode.toDataURL(trimmedUrl, options),
      QRCode.toString(trimmedUrl, {
        type: "svg",
        errorCorrectionLevel: "H",
        margin: 4,
        color: {
          dark: "#0F2430",
          light: "#FFFFFF",
        },
      }),
    ])
      .then(([png, svg]) => {
        if (!active) return;
        setQrState({ url: trimmedUrl, png, svg, error: false });
      })
      .catch(() => {
        if (!active) return;
        setQrState({ url: trimmedUrl, png: "", svg: "", error: true });
      });

    return () => {
      active = false;
    };
  }, [trimmedUrl]);

  const currentQr = trimmedUrl && qrState?.url === trimmedUrl ? qrState : null;
  const pngDataUrl = currentQr?.png ?? "";
  const svgMarkup = currentQr?.svg ?? "";
  const qrError = !trimmedUrl
    ? locale === "hi"
      ? "कृपया एक मान्य वेबसाइट URL दर्ज करें।"
      : "Enter a valid website URL to generate the QR code."
    : currentQr?.error
      ? locale === "hi"
        ? "QR कोड बनाने में समस्या हुई। कृपया URL जाँचें।"
        : "Could not generate QR code. Please check the URL format."
      : null;

  function downloadPng() {
    if (!pngDataUrl) return;
    const a = document.createElement("a");
    a.href = pngDataUrl;
    a.download = `${safeFilename(store.profile.name)}-qr-1024.png`;
    a.click();
  }

  function downloadSvg() {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeFilename(store.profile.name)}-qr.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <div className="disclosure-hero print-hidden">
          <p className="label">{t.nav.qrPoster}</p>
          <h1>{t.qr.title}</h1>
          <p className="lede">{t.qr.subtitle}</p>
        </div>

        {/* URL Config Controls (hidden when printing) */}
        <div className="disclosure-card print-hidden" style={{ marginBottom: "24px" }}>
          <label
            htmlFor="qr-destination-url"
            style={{ display: "block", fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}
          >
            {t.qr.destinationUrlLabel}
          </label>
          <div className="search-row" style={{ gap: "10px", flexWrap: "wrap" }}>
            <input
              id="qr-destination-url"
              type="url"
              value={targetUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://your-pharmacy-domain.in"
              style={{ flex: "1 1 320px" }}
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => window.print()}
              disabled={!pngDataUrl}
            >
              <Printer size={15} /> {t.qr.printPoster}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={downloadPng}
              disabled={!pngDataUrl}
            >
              <Download size={15} /> {t.qr.downloadPng}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={downloadSvg}
              disabled={!svgMarkup}
            >
              <Download size={15} /> {t.qr.downloadSvg}
            </button>
          </div>
          <p style={{ fontSize: "13px", color: "#4A6270", marginTop: "8px" }}>
            {store.profile.siteUrl
              ? locale === "hi"
                ? "स्टोर प्रोफ़ाइल के सत्यापित प्रोडक्शन URL का उपयोग किया गया है।"
                : "Using the canonical production URL configured in Store Profile."
              : locale === "hi"
                ? "डेमो में siteUrl सेट नहीं है, इसलिए अभी ब्राउज़र origin दिखाया जा रहा है। प्रिंट से पहले अपना स्थायी प्रोडक्शन URL दर्ज करें।"
                : "No canonical siteUrl is saved yet — previewing with your current browser origin. Enter your final live domain before printing permanent counter posters."}
          </p>
        </div>

        <div className="qr-grid">
          {/* Card 1: Printable Pharmacy Website QR Poster */}
          <article className="poster-card print-poster">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
              <PharmacyLogo
                logoUrl={store.profile.logoUrl}
                name={store.profile.name}
                size={46}
              />
              <div style={{ textAlign: "left" }}>
                <h2 style={{ margin: 0, fontSize: "22px", color: "#0F2430" }}>
                  {store.profile.name}
                </h2>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#0B4F6C", fontWeight: 600 }}>
                  {t.qr.storePosterHeading}
                </p>
              </div>
            </div>

            {shop.demoMode && (
              <div
                className="notice-box notice-warning"
                style={{ marginTop: "14px", padding: "8px 12px", fontSize: "12px" }}
              >
                <strong>
                  {locale === "hi"
                    ? "डेमो पोस्टर — लाइव काउंटर पर उपयोग से पहले वास्तविक URL व विवरण भरें"
                    : "DEMO POSTER — Replace with verified live URL & details before counter use"}
                </strong>
              </div>
            )}

            <div
              style={{
                margin: "20px auto",
                width: "260px",
                height: "260px",
                background: "#FFFFFF",
                border: "2px solid #0F2430",
                borderRadius: "16px",
                display: "grid",
                placeItems: "center",
                padding: "10px",
              }}
            >
              {qrError ? (
                <p style={{ color: "#991b1b", fontSize: "13px", textAlign: "center", margin: 0 }}>
                  {qrError}
                </p>
              ) : pngDataUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={pngDataUrl}
                  alt={`QR code linking to ${targetUrl}`}
                  width={236}
                  height={236}
                  style={{ display: "block", width: "100%", height: "100%" }}
                />
              ) : (
                <span style={{ fontSize: "13px", color: "#4A6270" }}>
                  {t.common.loading}
                </span>
              )}
            </div>

            <p
              style={{
                fontFamily: "monospace",
                fontSize: "13px",
                wordBreak: "break-all",
                color: "#0F2430",
                fontWeight: 700,
                margin: "8px 0 12px",
              }}
            >
              {targetUrl || "—"}
            </p>

            <div
              style={{
                textAlign: "left",
                background: "#f4f8fa",
                border: "1px solid #d4e5ea",
                borderRadius: "12px",
                padding: "12px 14px",
                fontSize: "13px",
                display: "grid",
                gap: "8px",
              }}
            >
              <p style={{ margin: 0 }}>
                <strong>EN:</strong> {t.qr.scanInstructionsEn}
              </p>
              <p style={{ margin: 0 }}>
                <strong>हिं:</strong> {t.qr.scanInstructionsHi}
              </p>
            </div>

            <p style={{ marginTop: "14px", fontSize: "13px", color: "#3f5562" }}>
              <strong>{locale === "hi" ? "समय:" : "Hours:"}</strong>{" "}
              {store.profile.hours}
            </p>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#4A6270" }}>
              {store.profile.address}
            </p>
          </article>

          {/* Card 2: SEPARATE Official PvPI ADR Reporting Poster Card */}
          <article className="adr-card print-hidden">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <span className="badge badge-mandatory">
                {t.qr.adrPosterBadge}
              </span>
              <ShieldAlert size={22} />
            </div>

            <h2 style={{ margin: "12px 0 8px", fontSize: "22px" }}>
              {t.qr.adrPosterHeading}
            </h2>
            <p style={{ margin: 0, fontSize: "15px" }}>
              {t.qr.adrPosterSubtitle}
            </p>

            <div className="notice-box notice-warning" style={{ marginTop: "16px" }}>
              <div style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
                <p style={{ margin: 0, fontSize: "13px" }}>
                  <strong>
                    {locale === "hi"
                      ? "इसे फ़ार्मेसी वेबसाइट QR कोड से भ्रमित न करें। यहाँ कोई अनौपचारिक ADR QR तैयार नहीं किया जाता — CDSCO/IPC से मूल अपरिवर्तित पोस्टर डाउनलोड करें।"
                      : "Do NOT confuse with the pharmacy website QR code. No unofficial ADR QR is generated here — download the official unaltered poster from CDSCO/IPC."}
                  </strong>
                </p>
              </div>
            </div>

            <div className="rows" style={{ marginTop: "16px", maxWidth: "none" }}>
              <div className="row" style={{ paddingBlock: "10px" }}>
                <span className="row-label">{t.qr.adrHelplineLabel}</span>
                <a
                  className="link"
                  href={shop.adrReporting.phoneHref}
                  style={{ fontWeight: 700, fontSize: "17px" }}
                >
                  <Phone size={15} style={{ verticalAlign: "middle", marginRight: "6px" }} />
                  {shop.adrReporting.helpline}
                </a>
              </div>
              <div className="row" style={{ paddingBlock: "10px" }}>
                <span className="row-label">{t.qr.adrEmailLabel}</span>
                <a className="link" href={`mailto:${shop.adrReporting.email}`}>
                  {shop.adrReporting.email}
                </a>
              </div>
              <div className="row" style={{ paddingBlock: "10px" }}>
                <span className="row-label">IPC Website</span>
                <a
                  className="link"
                  href={shop.adrReporting.ipcUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  www.ipc.gov.in <ExternalLink size={12} style={{ verticalAlign: "middle" }} />
                </a>
              </div>
              <div className="row" style={{ paddingBlock: "10px" }}>
                <span className="row-label">{t.qr.adrPortalLabel}</span>
                <a
                  className="link"
                  href={shop.adrReporting.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  www.adrmsipc.in <ExternalLink size={12} style={{ verticalAlign: "middle" }} />
                </a>
              </div>
              <div className="row" style={{ paddingBlock: "10px" }}>
                <span className="row-label">{t.qr.adrCircularLabel}</span>
                <span style={{ fontSize: "13px" }}>{shop.adrReporting.circularRef}</span>
              </div>
            </div>

            <div className="actions" style={{ marginTop: "18px" }}>
              <a
                className="btn btn-sm"
                href={shop.adrReporting.officialPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.qr.adrDownloadOfficialPdf} <ExternalLink size={14} />
              </a>
              <Link className="btn btn-secondary btn-sm" href="/disclosures">
                {t.nav.disclosures}
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
