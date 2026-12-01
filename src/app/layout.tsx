import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";
import { INSTAGRAM_URL } from "@/lib/defaults";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sallydabs.com";

export const viewport: Viewport = {
  themeColor: "#155724",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SallyDabs | 100% Pure Organic Date Syrup & Date Powder (Dabino)",
    template: "%s | SallyDabs — Nature's Foods",
  },
  description:
    "Discover 100% pure, additive-free Organic Date Syrup and Date Powder (Dabino) crafted by Salome Best (Sally). No added sugar, no preservatives. Order bottles and powder packs online across Nigeria.",
  keywords: [
    "SallyDabs",
    "Date Syrup Nigeria",
    "Date Powder Nigeria",
    "Dabino Syrup",
    "Dabino Powder",
    "Organic Natural Sweetener",
    "Nature's Foods Date Syrup",
    "Salome Best",
    "Sugar alternative Nigeria",
    "Phoenix dactylifera syrup",
  ],
  authors: [{ name: "Salome Best (Sally)", url: `${siteUrl}/about` }],
  creator: "SallyDabs (Nature's Foods)",
  publisher: "SallyDabs (Nature's Foods)",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: siteUrl,
    siteName: "SallyDabs — Nature's Foods",
    title: "SallyDabs | 100% Pure Organic Date Syrup & Date Powder (Dabino)",
    description:
      "Pure unrefined Nigerian Date Syrup & Date Powder crafted by Salome Best. Zero additives, zero preservatives. Place your order online today!",
    images: [
      {
        url: "/images/og-whatsapp.jpg",
        width: 1200,
        height: 630,
        alt: "SallyDabs Pure Organic Date Syrup and Date Powder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SallyDabs | 100% Pure Organic Date Syrup & Date Powder",
    description:
      "Order pure organic Date Syrup bottles and Date Powder packs directly from SallyDabs.",
    images: ["/images/og-whatsapp.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    name: "SallyDabs (Nature's Foods)",
    description:
      "100% Pure Organic Date Syrup & Date Powder (Dabino) — crafted with zero additives or refined sugar.",
    url: siteUrl,
    logo: `${siteUrl}/icons/icon-512.png`,
    image: `${siteUrl}/images/og-whatsapp.jpg`,
    founder: {
      "@type": "Person",
      name: "Salome Best",
      alternateName: "Sally",
      jobTitle: "Founder & CEO",
    },
    servesCuisine: "Organic Natural Sweeteners",
    areaServed: "NG",
    sameAs: [INSTAGRAM_URL],
  };

  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FDFBF7] text-[#1F1610]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
