import type { MetadataRoute } from "next";
import { isSet, shop } from "@/lib/shop";
import { DEMO_SEED_PUBLISHED_AT } from "@/data/medicines";

export const dynamic = "force-static";

const PUBLIC_ROUTES: {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/stock/", changeFrequency: "daily", priority: 0.9 },
  { path: "/disclosures/", changeFrequency: "monthly", priority: 0.9 },
  { path: "/pharmacists/", changeFrequency: "monthly", priority: 0.8 },
  { path: "/qr/", changeFrequency: "monthly", priority: 0.7 },
  { path: "/order/", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact/", changeFrequency: "monthly", priority: 0.7 },
  { path: "/visit/", changeFrequency: "monthly", priority: 0.6 },
  { path: "/near-me/", changeFrequency: "monthly", priority: 0.6 },
  { path: "/search/", changeFrequency: "weekly", priority: 0.6 },
  { path: "/hospital-prices/", changeFrequency: "monthly", priority: 0.5 },
  { path: "/about/", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy/", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms/", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = isSet(shop.siteUrl)
    ? shop.siteUrl.trim().replace(/\/+$/, "")
    : shop.qrDemoFallbackUrl.replace(/\/+$/, "");

  const lastModified = new Date(DEMO_SEED_PUBLISHED_AT);

  return PUBLIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${baseUrl}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
