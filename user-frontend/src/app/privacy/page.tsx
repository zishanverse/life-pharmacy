"use client";

import Link from "next/link";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";

export default function PrivacyPage() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <div className="disclosure-hero">
          <p className="label">{t.nav.privacy}</p>
          <h1>{t.pages.privacyTitle}</h1>
          <p className="lede">{t.pages.privacySubtitle}</p>
        </div>

        <article className="disclosure-card legal-prose">
          {locale === "hi" ? (
            <>
              <h2>1. डेटा न्यूनता (Data Minimization)</h2>
              <p>
                {store.profile.name} की यह वेबसाइट केवल सार्वजनिक जानकारी और प्रकटीकरण प्रदर्शित करने के लिए बनाई गई है। इसमें कोई खाता पंजीकरण, भुगतान गेटवे, ट्रैकिंग प्रोफ़ाइलिंग या विज्ञापन पिक्सेल शामिल नहीं हैं।
              </p>

              <h2>2. पर्ची (Prescription) अपलोड या रोगी डेटा नहीं</h2>
              <p>
                यह वेबसाइट किसी भी प्रकार की चिकित्सकीय पर्ची (Rx), आधार संख्या, रोगी का स्वास्थ्य रिकॉर्ड या व्यक्तिगत पहचान संख्या एकत्र नहीं करती है।
              </p>

              <h2>3. डेमो मोड और ब्राउज़र localStorage</h2>
              <p>
                डेमो मोड में भाषा चयन (<code>pharmacy-locale</code>) और डेमो एडमिन में किए गए अस्थायी संपादन (<code>pharmacy-demo-store-v1</code>) केवल आपके अपने ब्राउज़र के <code>localStorage</code> में सहेजे जाते हैं। वे किसी बाहरी सर्वर पर नहीं भेजे जाते।
              </p>

              <h2>4. WhatsApp पूछताछ लिंक</h2>
              <p>
                जब वास्तविक स्टोर का WhatsApp नंबर सक्रिय हो, तब पूछताछ लिंक केवल WhatsApp खोलते हैं और वे WhatsApp की गोपनीयता नीति के अधीन होते हैं। डेमो मोड में WhatsApp नंबर खाली रखा गया है ताकि किसी अनजान व्यक्ति को संदेश न जाए।
              </p>

              <h2>5. प्रोडक्शन लॉन्च पर बदलाव</h2>
              <p>
                लाइव उपयोग के लिए सर्वर-साइड प्रमाणीकरण, डेटाबेस, सुरक्षित बैकअप और अद्यतन गोपनीयता संपर्क विवरण जोड़े जाने चाहिए। कृपया किसी भी वास्तविक कर्मचारी की फ़ोटो बिना लिखित सहमति के प्रकाशित न करें।
              </p>
            </>
          ) : (
            <>
              <h2>1. Data minimization</h2>
              <p>
                This website for {store.profile.name} is an informational and
                regulatory-disclosure interface. It does not require visitor
                accounts, run payment checkouts, build medical profiles, or load
                advertising trackers.
              </p>

              <h2>2. No prescription uploads or patient records</h2>
              <p>
                Visitors must never upload prescriptions, Aadhaar numbers, lab
                reports, or personal health records here. Prescription checks
                and medicine dispensing occur strictly in person at the pharmacy
                counter.
              </p>

              <h2>3. Demo Mode &amp; browser localStorage</h2>
              <p>
                While running in Demo Mode, your selected language (
                <code>pharmacy-locale</code>) and any temporary edits made in
                the Demo Admin dashboard (<code>pharmacy-demo-store-v1</code>)
                are stored strictly inside your own browser&apos;s{" "}
                <code>localStorage</code>. Nothing is transmitted to a backend
                server or database.
              </p>

              <h2>4. WhatsApp enquiry note</h2>
              <p>
                When a live pharmacy configures a real WhatsApp number, clicking
                an enquiry link redirects you to WhatsApp under WhatsApp&apos;s
                own privacy policy. In Demo Mode, phone and WhatsApp fields are
                intentionally left blank so visitors cannot accidentally contact
                a stranger.
              </p>

              <h2>5. Staff consent &amp; redaction</h2>
              <p>
                Before live publication, pharmacy owners must redact sensitive
                fields from Drug Licence scans and obtain written consent before
                displaying any real pharmacist&apos;s photograph.
              </p>
            </>
          )}

          <div className="actions" style={{ marginTop: "24px" }}>
            <Link className="btn btn-secondary btn-sm" href="/terms">
              {t.nav.terms}
            </Link>
            <Link className="btn btn-ghost btn-sm" href="/disclosures">
              {t.nav.disclosures}
            </Link>
            <Link className="btn btn-ghost btn-sm" href="/contact">
              {t.nav.contact}
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
