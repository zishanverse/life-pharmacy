"use client";

import Link from "next/link";
import { useDemoStore } from "@/components/demo-store-provider";
import { useLanguage } from "@/components/language-provider";

export default function TermsPage() {
  const { store } = useDemoStore();
  const { locale, t } = useLanguage();

  return (
    <section className="section disclosure-page">
      <div className="shell">
        <div className="disclosure-hero">
          <p className="label">{t.nav.terms}</p>
          <h1>{t.pages.termsTitle}</h1>
          <p className="lede">{t.pages.termsSubtitle}</p>
        </div>

        <article className="disclosure-card legal-prose">
          {locale === "hi" ? (
            <>
              <h2>1. केवल सूचना एवं प्रकटीकरण</h2>
              <p>
                {store.profile.name} की यह वेबसाइट केवल फ़ार्मेसी जानकारी, सांकेतिक स्टॉक स्थिति और विनियामक प्रकटीकरण देखने के लिए है। यह वेबसाइट ऑनलाइन दवा बिक्री, कार्ट, चेकआउट, होम डिलीवरी ऑर्डर बुकिंग, चिकित्सकीय परामर्श या स्वचालित दवा बदलाव की सेवा नहीं देती।
              </p>

              <h2>2. सांकेतिक स्टॉक व MRP</h2>
              <p>
                दवा उपलब्धता और MRP केवल सांकेतिक हैं और रीयल-टाइम स्टॉक की गारंटी नहीं देते। काउंटर पर पैक पर मुद्रित वास्तविक बैच MRP और पंजीकृत फ़ार्मासिस्ट द्वारा की गई पुष्टि ही अंतिम होगी।
              </p>

              <h2>3. पर्ची-आधारित (Schedule H/H1/X) दवाइयाँ</h2>
              <p>
                शेड्यूल H, H1 और X श्रेणी की दवाओं का वितरण केवल काउंटर पर वैध चिकित्सकीय पर्ची के सत्यापन के बाद ही किया जाएगा।
              </p>

              <h2>4. डेमो अस्वीकरण</h2>
              <p>
                डेमो मोड में दिखाए गए सभी लाइसेंस नंबर, फ़ार्मासिस्ट नाम/चित्र, मूल्य और स्टॉक संख्याएँ पूर्णतः काल्पनिक हैं। यह टेम्पलेट किसी भी सरकारी अनुमोदन या कानूनी अनुपालन प्रमाणन का दावा नहीं करता।
              </p>

              <h2>5. विनियामक अनिश्चितताएँ</h2>
              <p>
                UP FSDA आदेश 838 और परिपत्र 3208 के कुछ विवरण आधिकारिक रूप से असत्यापित हैं और खुदरा PTR/PTC की प्रयोज्यता तथा लागू होने की तिथि पर स्थानीय ड्रग इंस्पेक्टर से पुष्टि आवश्यक है। विस्तृत सूची{" "}
                <Link className="link" href="/disclosures">
                  प्रकटीकरण पेज
                </Link>{" "}
                पर उपलब्ध है।
              </p>
            </>
          ) : (
            <>
              <h2>1. Information &amp; disclosure only</h2>
              <p>
                This website for {store.profile.name} is provided solely for
                public information, indicative stock visibility, and disclosure
                tooling. It does not offer online sales, shopping carts,
                checkout, medical diagnosis, prescription uploads, or automated
                drug substitution.
              </p>

              <h2>2. Indicative stock &amp; MRP</h2>
              <p>
                Listed availability statuses and indicative MRPs are not
                real-time guarantees. Actual stock, batch validity, and the MRP
                printed on the physical pack at the counter always prevail.
              </p>

              <h2>3. Prescription medicines &amp; patient safety</h2>
              <p>
                Schedule H, H1, and X medicines are dispensed strictly against a
                valid prescription inspected at the pharmacy counter. Always
                consult a qualified doctor or registered pharmacist before
                starting, stopping, or changing any medicine.
              </p>

              <h2>4. Demo disclaimer</h2>
              <p>
                While Demo Mode is active, all pharmacy details, licence
                numbers, pharmacist names/illustrations, prices, and stock
                counts are fictional sample data. This software template is not
                government approved or legally certified.
              </p>

              <h2>5. Regulatory uncertainties</h2>
              <p>
                Certain aspects of UP FSDA Order 838 and Circular 3208 remain
                unverified from primary official government portals, including
                standalone retail PTR/PTC applicability and local enforcement
                deadlines. See the full notes on the{" "}
                <Link className="link" href="/disclosures">
                  Disclosures page
                </Link>{" "}
                and confirm locally with the Drug Inspector before production
                use.
              </p>
            </>
          )}

          <div className="actions" style={{ marginTop: "24px" }}>
            <Link className="btn btn-secondary btn-sm" href="/privacy">
              {t.nav.privacy}
            </Link>
            <Link className="btn btn-ghost btn-sm" href="/disclosures">
              {t.nav.disclosures}
            </Link>
            <Link className="btn btn-ghost btn-sm" href="/stock">
              {t.nav.medicines}
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
