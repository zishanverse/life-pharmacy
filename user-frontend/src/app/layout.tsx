import type { Metadata, Viewport } from "next";
import "@fontsource/anton/latin.css";
import "@fontsource-variable/dm-sans";
import { isSet, phoneIsSet, shop } from "@/lib/shop";
import { LanguageProvider } from "@/components/language-provider";
import { DemoStoreProvider } from "@/components/demo-store-provider";
import { DemoBanner } from "@/components/demo-banner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const canonicalBase = isSet(shop.siteUrl)
  ? shop.siteUrl.trim().replace(/\/+$/, "")
  : undefined;

export const metadata: Metadata = {
  ...(canonicalBase ? { metadataBase: new URL(canonicalBase) } : {}),
  title: {
    default: `${shop.name} — ${shop.kind}`,
    template: `${shop.name} — %s`,
  },
  description: shop.tagline,
  openGraph: {
    title: `${shop.name} — ${shop.kind}`,
    description: shop.tagline,
    type: "website",
    siteName: shop.name,
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: `${shop.name} — ${shop.kind}`,
    description: shop.tagline,
  },
};

export const viewport: Viewport = {
  themeColor: shop.palette.accent,
};

/* Colour tokens from the shop block, as custom properties. */
const paletteStyle = `
  :root {
    --accent: ${shop.palette.accent};
    --surface: ${shop.palette.surface};
    --ink: ${shop.palette.ink};
    --hairline: ${shop.palette.hairline};
    --warm: ${shop.palette.warm};
  }
`;

function buildPharmacyJsonLd() {
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: shop.name,
    description: shop.tagline,
  };
  if (canonicalBase) {
    jsonLd.url = `${canonicalBase}/`;
  }
  if (isSet(shop.address)) {
    jsonLd.address = {
      "@type": "PostalAddress",
      streetAddress: shop.address,
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    };
  }
  if (phoneIsSet) {
    jsonLd.telephone = `+91${shop.phone.replace(/\D/g, "")}`;
  }
  if (isSet(shop.hours)) {
    jsonLd.openingHours = shop.hours;
  }
  // Escape '<' to prevent breaking out of the inline script element.
  return JSON.stringify(jsonLd).replace(/</g, "\\u003c");
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = buildPharmacyJsonLd();

  return (
    <html lang="en">
      <body>
        <style>{paletteStyle}</style>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
        <LanguageProvider>
          <DemoStoreProvider>
            <a className="skip-link" href="#main">
              Skip to main content
            </a>
            <DemoBanner />
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter />
          </DemoStoreProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
