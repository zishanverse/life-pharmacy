"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, Globe } from "lucide-react";
import type { NavItem } from "@/lib/shop";
import { useLanguage } from "./language-provider";
import type { TranslationDictionary } from "@/lib/i18n";

function localizedLabel(item: NavItem, t: TranslationDictionary): string {
  switch (item.href) {
    case "/":
      return t.nav.home;
    case "/stock":
      return t.nav.medicines;
    case "/disclosures":
      return t.nav.disclosures;
    case "/qr":
      return t.nav.qrPoster;
    case "/order":
      return t.nav.orderGuide;
    case "/contact":
      return t.nav.contact;
    default:
      return item.label;
  }
}

export function MobileMenu({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const path = usePathname().replace(/\/$/, "") || "/";
  const { locale, toggleLocale, t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    function dismiss(event: Event) {
      const target = event.target;
      if (
        target instanceof Node &&
        !button.current?.contains(target) &&
        !panel.current?.contains(target)
      ) {
        setOpen(false);
      }
    }
    const desktop = window.matchMedia("(min-width: 1051px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      desktop.removeEventListener("change", close);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  const secondaryItems = [
    { href: "/pharmacists", label: t.nav.pharmacists },
    { href: "/hospital-prices", label: t.nav.hospitalPrices },
    { href: "/about", label: t.nav.about },
    { href: "/admin", label: t.nav.admin },
  ];

  return (
    <>
      <button
        ref={button}
        type="button"
        className="menu-button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? t.common.menuClose : "Menu"}
      </button>
      {open && (
        <nav
          ref={panel}
          id="mobile-nav"
          className="menu-panel"
          aria-label="Site"
          data-lenis-prevent
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="menu-link"
              aria-current={path === item.href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {localizedLabel(item, t)}
              <ChevronRight aria-hidden="true" size={18} />
            </Link>
          ))}
          <hr className="menu-divider" />
          {secondaryItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="menu-link menu-link--secondary"
              aria-current={path === item.href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
              <ChevronRight aria-hidden="true" size={18} />
            </Link>
          ))}
          <hr className="menu-divider" />
          <button
            type="button"
            className="menu-link menu-link--lang"
            onClick={() => {
              toggleLocale();
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Globe size={17} aria-hidden="true" />
              {locale === "en" ? "हिंदी में देखें (Hindi)" : "View in English"}
            </span>
            <strong style={{ fontSize: 13 }}>{locale === "en" ? "हिं" : "EN"}</strong>
          </button>
        </nav>
      )}
    </>
  );
}
