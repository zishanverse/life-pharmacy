"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { shop } from "@/lib/shop";

const photos: Record<string, string> = {
  "Tablets & capsules": "tablets",
  "Syrups & liquids": "shop",
  Syrups: "shop",
  "Baby & maternal care": "baby",
  "Baby care": "baby",
  "Health devices": "devices",
  "Chronic care (Rx)": "tablets",
  "First aid & OTC": "devices",
};

export function Categories({ limit }: { limit?: number }) {
  const items = typeof limit === "number" ? shop.stock.slice(0, limit) : shop.stock;

  return (
    <div className="cards">
      {items.map((item) => (
        <Link key={item} href={"/stock?category=" + encodeURIComponent(item)}>
          <div
            aria-hidden="true"
            style={{
              backgroundImage: "url(/" + (photos[item] || "shop") + ".webp)",
            }}
          />
          {item}
          <ArrowUpRight aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}
