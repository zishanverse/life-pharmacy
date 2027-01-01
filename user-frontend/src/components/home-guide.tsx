"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { waNumber } from "@/lib/shop";
import { useLanguage } from "./language-provider";

const questionsEn: [string, string][] = [
  [
    "Can I check a medicine that isn’t listed?",
    "Yes. Use the medicine catalogue to search by brand, generic salt, or manufacturer. For items not listed yet, check availability directly at the pharmacy counter.",
  ],
  [
    "Are prices shown on this site final?",
    "No. Any MRP shown online is indicative only. The actual batch MRP printed on the medicine pack prevails at the counter during dispensing.",
  ],
  [
    "Can I order or upload prescriptions online?",
    "No. This website is strictly informational — there is no cart, checkout, payment gateway, or prescription upload. Please bring a valid prescription to the counter for Schedule H/H1/X medicines.",
  ],
  [
    "How do I verify the pharmacy’s licences and pharmacists?",
    "Visit the Disclosures page to view licence details (with sensitive fields redacted before upload), registered pharmacist roster, duty hours, and grievance officer contact.",
  ],
];

const questionsHi: [string, string][] = [
  [
    "क्या मैं उस दवा की जाँच कर सकता हूँ जो सूची में नहीं है?",
    "हाँ। ब्रांड, जेनेरिक सॉल्ट या निर्माता से खोजने के लिए दवा सूची का उपयोग करें। जो दवा सूची में नहीं है, उसकी उपलब्धता सीधे काउंटर पर जाँचें।",
  ],
  [
    "क्या वेबसाइट पर दिखने वाला मूल्य अंतिम है?",
    "नहीं। ऑनलाइन दिखाया गया MRP केवल सांकेतिक है। दवा के पैक पर छपा वास्तविक बैच MRP ही काउंटर पर मान्य होगा।",
  ],
  [
    "क्या मैं ऑनलाइन ऑर्डर या पर्ची अपलोड कर सकता हूँ?",
    "नहीं। यह वेबसाइट केवल जानकारी के लिए है — इसमें कोई कार्ट, चेकआउट, भुगतान या पर्ची अपलोड नहीं है। शेड्यूल H/H1/X दवाओं के लिए वैध पर्ची काउंटर पर लाएँ।",
  ],
  [
    "मैं फ़ार्मेसी के लाइसेंस और फ़ार्मासिस्ट कैसे सत्यापित करूँ?",
    "लाइसेंस विवरण, पंजीकृत फ़ार्मासिस्ट सूची, ड्यूटी समय और शिकायत संपर्क देखने के लिए प्रकटीकरण पृष्ठ देखें।",
  ],
];

export function HomeGuide() {
  const { locale, t } = useLanguage();
  const questions = locale === "hi" ? questionsHi : questionsEn;

  return (
    <>
      <section className="guide">
        <div className="shell info">
          <div className="shop-photo" aria-hidden="true" />
          <div>
            <p className="label">{t.nav.orderGuide}</p>
            <h2>{t.home.howItWorksHeading}</h2>
            <ol>
              <li>
                <span>
                  <strong>{t.home.step1Title}</strong> — {t.home.step1Body}
                </span>
              </li>
              <li>
                <span>
                  <strong>{t.home.step2Title}</strong> — {t.home.step2Body}
                </span>
              </li>
              <li>
                <span>
                  <strong>{t.home.step3Title}</strong> — {t.home.step3Body}
                </span>
              </li>
            </ol>
            <div className="actions" style={{ marginTop: 18 }}>
              <Link className="btn" href="/order">
                {t.nav.orderGuide} <ArrowUpRight aria-hidden="true" />
              </Link>
              <Link className="btn btn-secondary" href="/disclosures">
                {t.nav.disclosures}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="shell questions">
        <div>
          <p className="label">
            {locale === "hi" ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently asked questions"}
          </p>
          <h2>{locale === "hi" ? "आने से पहले" : "Before you visit"}</h2>
          <Link href="/contact" className="link">
            {t.nav.contact} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div>
          {questions.map(([title, answer]) => (
            <details key={title} name="orders">
              <summary>
                {title}
                <Plus aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
          {!waNumber && (
            <details name="orders">
              <summary>
                {locale === "hi"
                  ? "क्या डेमो मोड में WhatsApp पूछताछ सक्रिय है?"
                  : "Is WhatsApp enquiry active in Demo Mode?"}
                <Plus aria-hidden="true" />
              </summary>
              <p>
                {locale === "hi"
                  ? "नहीं। डेमो मोड में वास्तविक फ़ोन और WhatsApp नंबर खाली रखे गए हैं ताकि कोई अनजान व्यक्ति को संदेश न जाए। आप फिर भी लाइव दवा सूची में उपलब्धता खोज सकते हैं।"
                  : "No. Real phone and WhatsApp numbers are intentionally blank in Demo Mode so visitors never message a stranger. You can still browse and filter the live demo medicine catalogue."}
              </p>
            </details>
          )}
        </div>
      </section>
    </>
  );
}
