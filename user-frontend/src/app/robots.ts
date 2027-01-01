import type { MetadataRoute } from "next";
import { isSet, shop } from "@/lib/shop";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const origin = isSet(shop.siteUrl)
    ? shop.siteUrl.trim().replace(/\/+$/, "")
    : "";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/admin/",
    },
    ...(origin ? { sitemap: `${origin}/sitemap.xml` } : {}),
  };
}
