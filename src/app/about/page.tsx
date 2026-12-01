import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Heart, Leaf, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CeoPortraitSwitcher } from "@/components/CeoPortraitSwitcher";
import { getBusinessSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About SallyDabs & CEO Salome Best (Sally)",
  description:
    "Learn how Salome Best (popularly known as Sally) founded SallyDabs to bring 100% natural Dabino Date Syrup and Date Powder to Nigerian homes.",
};

export default async function AboutPage() {
  const settings = await getBusinessSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-[#eadfce] bg-gradient-to-b from-[#FDFBF7] to-[#F6EFE4] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
                  Our Heritage &amp; Name
                </span>
                <h1 className="font-serif-display mt-2 text-4xl font-bold text-[#1F1610] sm:text-5xl">
                  From &ldquo;Sally&rdquo; + &ldquo;Dabino&rdquo; Came{" "}
                  <span className="text-[#155724]">SallyDabs</span>.
                </h1>
                <p className="mt-5 text-base leading-relaxed text-[#5c4e43]">
                  <strong>SallyDabs (Nature&apos;s Foods)</strong> was born out of a
                  simple kitchen conviction: families deserve rich, delicious sweetness
                  without refined white sugar, chemical preservatives, or hidden syrups.
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#5c4e43]">
                  Combining the founder&apos;s beloved nickname <strong>Sally</strong>{" "}
                  with <strong>Dabino</strong> — the rich Hausa name for whole dates —
                  every bottle of our Date Syrup and every pouch of our Date Powder
                  carries that promise of purity.
                </p>
              </div>
              <div className="lg:col-span-6">
                <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#e3d4be] shadow-xl">
                  <Image
                    src="/images/dates-harvest.jpg"
                    alt="Sun-ripened dates and pure date syrup"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 600px"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT THE CEO */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 rounded-[2rem] border border-[#e3d4be] bg-white p-6 shadow-md sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <CeoPortraitSwitcher
                primarySrc={settings.ceo_image_url || "/images/sally1.jpg"}
                secondarySrc="/images/sally2.jpg"
                alt="Salome Best (Sally), CEO of SallyDabs"
                className="aspect-[3/4] w-full rounded-2xl border border-[#e3d4be] bg-[#f8f3ea] shadow-sm"
                sizes="(max-width: 1024px) 100vw, 440px"
              />
            </div>

            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#155724]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#155724]">
                About The Founder &amp; CEO
              </span>
              <h2 className="font-serif-display mt-4 text-3xl font-bold text-[#1F1610] sm:text-4xl">
                {settings.ceo_name || "Salome Best (Sally)"}
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#C87D20]">
                Founder &amp; Chief Executive Officer, SallyDabs (Nature&apos;s Foods)
              </p>

              <p className="mt-5 text-base leading-relaxed text-[#4a3b30]">
                {settings.ceo_bio}
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#4a3b30]">
                Known warmly to customers, friends, and community partners as{" "}
                <strong>Sally</strong>, Salome Best personally oversees ingredient
                sourcing, hygienic processing, and batch quality control. Her goal is to
                make pure Nigerian-crafted Date Syrup and Date Powder a trusted staple in
                every pantry — from baby meals and family breakfasts to artisan bakeries.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#eadfce] bg-[#FDFBF7] p-4">
                  <Leaf className="h-5 w-5 text-[#155724]" />
                  <p className="mt-2 text-sm font-bold text-[#1F1610]">100% Natural</p>
                  <p className="text-xs text-[#645549]">Only whole Dabino dates &amp; water</p>
                </div>
                <div className="rounded-2xl border border-[#eadfce] bg-[#FDFBF7] p-4">
                  <ShieldCheck className="h-5 w-5 text-[#155724]" />
                  <p className="mt-2 text-sm font-bold text-[#1F1610]">Batch Tested</p>
                  <p className="text-xs text-[#645549]">Hygienic sealed packaging</p>
                </div>
                <div className="rounded-2xl border border-[#eadfce] bg-[#FDFBF7] p-4">
                  <Heart className="h-5 w-5 text-[#C87D20]" />
                  <p className="mt-2 text-sm font-bold text-[#1F1610]">Family First</p>
                  <p className="text-xs text-[#645549]">Safe for kids &amp; wellness diets</p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/order"
                  className="inline-flex items-center gap-2 rounded-full bg-[#155724] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0e3d19]"
                >
                  Order From SallyDabs
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 rounded-full border border-[#dfd2be] px-6 py-3 text-sm font-semibold text-[#1F1610] hover:bg-[#f6efe4]"
                >
                  <Award className="h-4 w-4 text-[#C87D20]" />
                  Explore Gallery
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
