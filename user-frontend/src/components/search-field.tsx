"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLanguage } from "./language-provider";

interface SearchFieldProps {
  /** The 10-digit WhatsApp number, or null while unset / in Demo Mode. */
  whatsappNumber: string | null;
  shopName: string;
}

/**
 * Dual-purpose search field: navigates straight to the live medicine catalogue
 * (`/stock?q=...`) AND offers a safe WhatsApp enquiry link only when a valid
 * 10-digit number is configured.
 */
export function SearchField({ whatsappNumber, shopName }: SearchFieldProps) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState(useSearchParams().get("q") ?? "");
  const [note, setNote] = useState<string | null>(null);
  const hasValidWa =
    typeof whatsappNumber === "string" && /^\d{10}$/.test(whatsappNumber);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const medicine = query.trim();
    if (medicine.length === 0) {
      setNote(
        locale === "hi"
          ? "कृपया पहले दवा का नाम या जेनेरिक सॉल्ट लिखें।"
          : "Type a medicine name or generic salt first.",
      );
      return;
    }
    router.push(`/stock?q=${encodeURIComponent(medicine)}`);
  }

  function handleWhatsAppEnquiry() {
    const medicine = query.trim();
    if (medicine.length === 0) {
      setNote(
        locale === "hi"
          ? "पूछताछ से पहले दवा का नाम लिखें।"
          : "Type a medicine name before preparing an enquiry.",
      );
      return;
    }
    if (!hasValidWa) {
      setNote(
        locale === "hi"
          ? `डेमो मोड में WhatsApp उपलब्ध नहीं है। आपका संदेश: नमस्ते ${shopName}, क्या ${medicine} स्टॉक में उपलब्ध है?`
          : `WhatsApp is unavailable in Demo Mode. Enquiry text: Hello ${shopName}, do you have ${medicine} in stock?`,
      );
      return;
    }
    const text = encodeURIComponent(
      `Hello ${shopName}, do you have ${medicine} in stock?`,
    );
    window.open(
      `https://wa.me/91${whatsappNumber}?text=${text}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  const catalogueHref = query.trim()
    ? `/stock?q=${encodeURIComponent(query.trim())}`
    : "/stock";

  return (
    <form className="search" onSubmit={handleSubmit}>
      <label className="label" htmlFor="medicine-query">
        {locale === "hi" ? "दवा, ब्रांड या जेनेरिक सॉल्ट" : "Medicine, brand, or generic salt"}
      </label>
      <div className="search-row">
        <input
          id="medicine-query"
          type="text"
          autoComplete="off"
          value={query}
          placeholder={t.inventory.searchPlaceholder}
          onChange={(event) => {
            setQuery(event.target.value);
            setNote(null);
          }}
          aria-describedby={note ? "search-note" : undefined}
        />
        <button type="submit" className="btn">
          {t.common.search}
        </button>
      </div>
      <div className="actions" style={{ marginTop: 18 }}>
        <Link href={catalogueHref} className="btn btn-secondary btn-sm">
          {t.home.ctaMedicines}
        </Link>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={handleWhatsAppEnquiry}
        >
          {hasValidWa
            ? locale === "hi"
              ? "WhatsApp पर पूछें"
              : "Check on WhatsApp"
            : locale === "hi"
              ? "पूछताछ संदेश तैयार करें"
              : "Prepare enquiry note"}
        </button>
      </div>
      {note && (
        <p id="search-note" className="search-note notice-box notice-info" role="status">
          {note}
        </p>
      )}
    </form>
  );
}
