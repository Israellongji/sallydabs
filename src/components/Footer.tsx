import Link from "next/link";
import Image from "next/image";
import { Instagram, Leaf, MessageCircle, Mail, MapPin } from "lucide-react";
import { INSTAGRAM_URL } from "@/lib/defaults";

export function Footer() {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348000000000";

  return (
    <footer className="mt-auto border-t border-[#e5d9c6] bg-[#162819] text-[#F5EFE6]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-white p-0.5">
                <Image
                  src="/images/logo.jpg"
                  alt="SallyDabs Logo"
                  fill
                  className="object-contain"
                  sizes="48px"
                />
              </div>
              <div>
                <p className="font-serif-display text-2xl font-bold text-white">
                  SallyDabs
                </p>
                <p className="text-xs uppercase tracking-widest text-[#E6A83A]">
                  Nature&apos;s Pure Dabino Foods
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#d7e2d8]">
              Crafted with love by Salome Best (Sally). Our 100% natural Date Syrup and
              Certified Organic Dates Powder contain zero refined sugar, zero additives,
              and zero preservatives — just pure sun-ripened dates.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#E6A83A]">
              <Leaf className="h-3.5 w-3.5" />
              100% Natural Phoenix dactylifera (Dabino)
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#E6A83A]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#d7e2d8]">
              <li>
                <Link href="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/order" className="hover:text-white transition">
                  Order Syrup &amp; Powder
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  About Us &amp; CEO
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition">
                  Product Gallery
                </Link>
              </li>
              <li>
                <Link href="/news" className="hover:text-white transition">
                  News &amp; Recipes
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition">
                  Business Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#E6A83A]">
              Connect With Sally
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#d7e2d8]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E6A83A]" />
                <span>Nationwide Delivery across Nigeria</span>
              </li>
              <li>
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    "Hello SallyDabs! I would like to enquire about Date Syrup & Date Powder."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#a7f3b8] hover:text-white transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#f6c478] hover:text-white transition"
                >
                  <Instagram className="h-4 w-4" />
                  Instagram (@tf_natures_foods)
                </a>
              </li>
              <li>
                <Link
                  href="/order"
                  className="inline-flex items-center gap-2 hover:text-white transition"
                >
                  <Mail className="h-4 w-4 text-[#E6A83A]" />
                  Direct Order Request
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#a9b9ab] sm:flex-row">
          <p>
            © {new Date().getFullYear()} SallyDabs (Nature&apos;s Foods). Founded by
            Salome Best.
          </p>
          <p>Pure Dates &amp; Water Only • Gluten Free • No Added Sugar</p>
        </div>
      </div>
    </footer>
  );
}
