import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  GraduationCap,
  Instagram,
  ShieldCheck,
  Snowflake,
  Sparkles,
} from "lucide-react";
import { INSTAGRAM_URL } from "@/lib/defaults";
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
                  <strong>SallyDabs (Nature&apos;s Foods)</strong> is a Nigerian health
                  food store trusted by <strong>over 200 happy customers</strong>{" "}
                  enjoying healthier living with 100% natural, infant-friendly, and
                  diabetic-friendly Date Syrup and Date Powder.
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#5c4e43]">
                  The story began in <strong>Jos, Plateau State</strong>, when Salome
                  Best&apos;s cousin — who lived in Kano with her husband and was visiting
                  Jos to wean her baby — introduced her to the <em>dabino</em> business.
                  Because her cousin&apos;s main focus was her makeup business, she never
                  pursued dates full-time. Sally recognized the nutritional science behind
                  pure <em>Phoenix dactylifera</em> processing and poured her heart into
                  building SallyDabs to serve community health.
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
                Born and raised in <strong>Jos, Plateau State</strong>, Salome Best
                earned her <strong>Bachelor&apos;s degree in Biochemistry</strong> from
                the <strong>University of Jos</strong> and went on to obtain a{" "}
                <strong>Master&apos;s degree in Biotechnology</strong> from the{" "}
                <strong>Nigerian Defence Academy (NDA), Kaduna</strong>. Today, she
                serves as a dedicated staff member at <strong>Nestlé</strong> while
                pouring her heart into SallyDabs — balancing her career and business with
                grace as a strong, God-fearing leader and proud member of{" "}
                <strong>Koinonia Global Ministry</strong>.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#4a3b30]">
                Outside the lab and kitchen, Sally has a warm love for classic{" "}
                <strong>gold jewelry</strong> and cherishes family deeply — holding a
                special bond with her dear cousin sister <strong>Pamela</strong>, whom she
                loves like her own self.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#eadfce] bg-[#FDFBF7] p-4">
                  <GraduationCap className="h-5 w-5 text-[#155724]" />
                  <p className="mt-2 text-sm font-bold text-[#1F1610]">
                    Biochemistry &amp; Biotech
                  </p>
                  <p className="text-xs text-[#645549]">
                    B.Sc. UniJos &amp; M.Sc. NDA Kaduna
                  </p>
                </div>
                <div className="rounded-2xl border border-[#eadfce] bg-[#FDFBF7] p-4">
                  <ShieldCheck className="h-5 w-5 text-[#155724]" />
                  <p className="mt-2 text-sm font-bold text-[#1F1610]">
                    200+ Happy Customers
                  </p>
                  <p className="text-xs text-[#645549]">
                    Infant &amp; diabetic-friendly purity
                  </p>
                </div>
                <div className="rounded-2xl border border-[#eadfce] bg-[#FDFBF7] p-4">
                  <Sparkles className="h-5 w-5 text-[#C87D20]" />
                  <p className="mt-2 text-sm font-bold text-[#1F1610]">
                    Faith &amp; Purpose
                  </p>
                  <p className="text-xs text-[#645549]">
                    Koinonia Global Ministry &amp; Nestlé
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#bcd4c0] bg-[#edf6ee] p-4 text-xs text-[#155724]">
                <Snowflake className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Storage Caution:</strong> Our Date Syrup contains zero
                  preservatives. Once the seal is opened, keep it refrigerated or frozen
                  in a cold environment.
                </span>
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
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#dfd2be] px-6 py-3 text-sm font-semibold text-[#9A5E14] hover:bg-[#fdf7ec]"
                >
                  <Instagram className="h-4 w-4" />
                  @tf_natures_foods
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
