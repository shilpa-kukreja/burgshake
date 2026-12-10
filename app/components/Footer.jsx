"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
  Clock,
  ChevronDown,
} from "lucide-react";
import { api } from "../lib/api";

/* ─── Social icons ──────────────────────────────────── */
function InstagramIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function TwitterIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  );
}

/* ─── Static groups ────────────────────────────────── */
const SOCIALS = [
  { Icon: InstagramIcon, href: "@burgshakeofficial", label: "Instagram" },
  { Icon: FacebookIcon, href: "https://facebook.com", label: "Facebook" },
  // { Icon: TwitterIcon, href: "https://twitter.com", label: "Twitter" },
];

const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "Journal", href: "/blog" },
  { label: "Contact", href: "/contact" },
  { label: "My Account", href: "/account" },
];

const SUPPORT_LINKS = [
  { label: "My Orders", href: "/account" },
  { label: "Sign In", href: "/login" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  // { label: "Admin", href: "/admin/login" },
];

/* ─── Mobile accordion group ───────────────────────── */
function FooterGroup({ title, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-neutral-200/70 lg:border-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left lg:cursor-default lg:py-0 lg:pointer-events-none"
      >
        <h4 className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-neutral-400">
          {title}
        </h4>
        <ChevronDown
          className={`h-4 w-4 text-neutral-400 transition-transform duration-300 lg:hidden ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out lg:!max-h-none lg:!opacity-100 ${
          open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="pb-4 lg:pb-0">{children}</div>
      </div>
    </div>
  );
}

/* ─── Component ────────────────────────────────────── */
export default function Footer() {
  const [categories, setCategories] = useState([]);

  /* Fetch live menu categories once */
  useEffect(() => {
    let live = true;
    api
      .getCategories()
      .then((res) => {
        if (!live) return;
        const raw = res.data?.categories || res.data || [];
        const list = raw
          .filter((c) => c.isActive !== false)
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          .slice(0, 5)
          .map((c) => ({ label: c.name, href: `/menu?category=${c.slug}` }));
        setCategories(list);
      })
      .catch(() => {
        /* Silent — the menu group just won't render if this fails */
        if (live) setCategories([]);
      });
    return () => {
      live = false;
    };
  }, []);

  return (
    <footer className="relative overflow-hidden border-t border-gray-200 bg-[#FFF6EC]">
      {/* ── Main footer ─────────────────────────────── */}
      <div className="relative mx-auto max-w-7xl px-6 pt-10 lg:px-10 lg:pt-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-16">
          {/* ── Brand column ────────────────────────── */}
          <div className="lg:col-span-4">
            <Link href="/" className="group flex shrink-0 items-center">
              <img
                src="/logo.png"
                alt="Burgshake"
                className="h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>

            <p className="mt-5 max-w-sm text-[14px] leading-[1.7] text-neutral-500">
              BurgShake brings together juicy, flavour-packed burgers, creamy
              thick shakes, and crispy golden fries for the ultimate
              comfort-food experience.
            </p>

            {/* Static open badge */}
            <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-emerald-300 bg-emerald-500 px-3 py-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-200 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
              </span>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-white">
                Opening Hours: 11:00 AM – 11:00 PM
              </span>
            </div>

            {/* Socials */}
            <div className="mt-7 flex items-center gap-2">
              {SOCIALS.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-500 hover:text-white hover:shadow-[0_8px_20px_-8px_rgba(249,115,22,0.5)]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* ── Explore ─────────────────────────────── */}
          <div className="lg:col-span-2">
            <FooterGroup title="Explore">
              <ul className="space-y-3 lg:mt-5">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-neutral-700 transition-colors duration-300 hover:text-brand-600"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterGroup>
          </div>

          {/* ── Menu (live categories) ──────────────── */}
          <div className="lg:col-span-2">
            <FooterGroup title="Menu">
              <ul className="space-y-3 lg:mt-5">
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <li key={cat.href}>
                      <Link
                        href={cat.href}
                        className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium capitalize text-neutral-700 transition-colors duration-300 hover:text-brand-600"
                      >
                        {cat.label}
                        <ArrowUpRight className="h-3 w-3 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))
                ) : (
                  <li>
                    <Link
                      href="/menu"
                      className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-neutral-700 transition-colors duration-300 hover:text-brand-600"
                    >
                      Full Menu
                      <ArrowUpRight className="h-3 w-3 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                )}
              </ul>
            </FooterGroup>
          </div>

          {/* ── Support ─────────────────────────────── */}
          <div className="lg:col-span-2">
            <FooterGroup title="Support">
              <ul className="space-y-3 lg:mt-5">
                {SUPPORT_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-neutral-700 transition-colors duration-300 hover:text-brand-600"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterGroup>
          </div>

          {/* ── Visit ───────────────────────────────── */}
          <div className="lg:col-span-2">
            <FooterGroup title="Visit Us">
              <ul className="space-y-4 lg:mt-5">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                  <span className="text-[13px] leading-[1.55] text-neutral-600">
                    AG-34, Spectrum Mall Phase-2, Sector-75, Noida
                  </span>
                </li>
                <li>
                  <a
                    href="tel:+919318483764"
                    className="flex items-center gap-2.5 text-[13px] font-medium text-neutral-700 transition-colors hover:text-brand-600"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                    +91 9318483764
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:hello@burgshake.com"
                    className="flex items-center gap-2.5 text-[13px] font-medium text-neutral-700 transition-colors hover:text-brand-600"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                    hello@burgshake.com
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                  <span className="text-[13px] leading-[1.55] text-neutral-600">
                    Every day
                    <br />
                    11:00 AM – 11:00 PM
                  </span>
                </li>
              </ul>
            </FooterGroup>
          </div>
        </div>
      </div>

     {/* ── Bottom bar ──────────────────────────────── */}
<div className="relative mx-auto mt-8 max-w-7xl px-6 py-6 lg:border-t lg:border-neutral-200/70 lg:px-10">
  <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
    <p className="text-[12px] font-medium text-neutral-500">
      © {new Date().getFullYear()} BurgShake. Made for burger lovers and
      shake enthusiasts.
    </p>

    <div className="flex items-center gap-5 text-[12px] font-medium text-neutral-500">
      <Link
        href="/terms"
        className="transition-colors hover:text-brand-600"
      >
        Terms
      </Link>
      <span className="h-3 w-px bg-neutral-300" />
      <Link
        href="/privacy"
        className="transition-colors hover:text-brand-600"
      >
        Privacy
      </Link>
      <span className="h-3 w-px bg-neutral-300" />
      <Link
        href="/contact"
        className="transition-colors hover:text-brand-600"
      >
        Support
      </Link>
    </div>
  </div>
</div>
    </footer>
  );
}