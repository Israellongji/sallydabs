"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag, ShieldCheck, Instagram } from "lucide-react";
import { INSTAGRAM_URL } from "@/lib/defaults";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/order", label: "Order Syrup & Powder" },
  { href: "/about", label: "About & CEO" },
  { href: "/gallery", label: "Gallery" },
  { href: "/news", label: "News" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#eadfce] bg-[#FDFBF7]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-11 w-11 overflow-hidden rounded-xl border border-[#e3d4be] bg-white shadow-sm">
            <Image
              src="/images/logo.jpg"
              alt="SallyDabs Nature's Logo"
              fill
              className="object-contain p-0.5"
              sizes="44px"
              priority
            />
          </div>
          <div className="leading-tight">
            <span className="font-serif-display text-xl font-bold tracking-tight text-[#155724] block">
              SallyDabs
            </span>
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#9A5E14]">
              Nature&apos;s Dabino Foods
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-[#155724] font-semibold underline decoration-[#C87D20] decoration-2 underline-offset-8"
                    : "text-[#4a3b30] hover:text-[#155724]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow SallyDabs on Instagram"
            title="Follow @tf_natures_foods on Instagram"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#dfd2be] text-[#5a4a3d] transition hover:border-[#C87D20] hover:text-[#C87D20]"
          >
            <Instagram className="h-4 w-4" />
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd2be] px-3.5 py-2 text-xs font-semibold text-[#5a4a3d] transition hover:border-[#155724] hover:text-[#155724]"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </Link>
          <Link
            href="/order"
            className="inline-flex items-center gap-2 rounded-full bg-[#155724] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0e3d19]"
          >
            <ShoppingBag className="h-4 w-4" />
            Place Order
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle Menu"
          className="inline-flex items-center justify-center rounded-lg border border-[#e3d4be] p-2 text-[#1F1610] md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#eadfce] bg-[#FDFBF7] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  pathname === link.href
                    ? "bg-[#155724]/10 text-[#155724] font-semibold"
                    : "text-[#3a2e25]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-[#eadfce] pt-3">
              <Link
                href="/order"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full bg-[#155724] px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Place Order
              </Link>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dfd2be] text-[#5a4a3d]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="rounded-full border border-[#dfd2be] px-4 py-2.5 text-sm font-semibold text-[#5a4a3d]"
              >
                Admin
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
