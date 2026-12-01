import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Heart,
  Leaf,
  ShoppingBag,
  Snowflake,
  Baby,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CeoPortraitSwitcher } from "@/components/CeoPortraitSwitcher";
import { VideoGallerySection } from "@/components/VideoGallerySection";
import { DEFAULT_VIDEOS } from "@/lib/defaults";
import {
  getBusinessSettings,
  getPublicGallery,
  getPublicNews,
  getPublicProducts,
} from "@/lib/data";
import { formatDateShort, formatNaira } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, gallery, news, settings] = await Promise.all([
    getPublicProducts(),
    getPublicGallery(),
    getPublicNews(),
    getBusinessSettings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[#eadfce] bg-gradient-to-b from-[#FDFBF7] via-[#FBF5EA] to-[#F6EFE4]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d6c5ab] bg-white/85 px-4 py-1.5 text-xs font-semibold text-[#155724] shadow-sm">
                <Leaf className="h-3.5 w-3.5 text-[#C87D20]" />
                Health Food Store • 200+ Happy Customers • Infant &amp; Diabetic Friendly
              </div>

              <h1 className="font-serif-display mt-6 text-4xl font-bold leading-[1.12] tracking-tight text-[#1F1610] sm:text-5xl lg:text-6xl">
                Nature&apos;s Golden Sweetness,{" "}
                <span className="text-[#155724]">Crafted Purely</span> From Whole Dates.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5a4b3f] sm:text-lg">
                Welcome to <strong>SallyDabs</strong> — a trusted Nigerian health food
                store trusted by <strong>over 200 happy customers</strong> for 100% pure{" "}
                <em>Date Syrup</em> and <em>Date Powder (Dabino)</em>. Infant and
                diabetic friendly, naturally low-glycemic, and crafted by Biochemist
                &amp; Biotechnologist <strong>Salome Best (Sally)</strong>.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/order"
                  className="inline-flex items-center gap-2 rounded-full bg-[#155724] px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#0e3d19]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Order Syrup &amp; Powder
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-[#cfbda2] bg-white px-6 py-3.5 text-sm font-semibold text-[#1F1610] transition hover:border-[#155724] hover:text-[#155724]"
                >
                  Meet CEO Salome Best
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#e5d8c5] pt-6">
                <div>
                  <p className="font-serif-display text-2xl font-bold text-[#155724]">
                    200+
                  </p>
                  <p className="text-xs text-[#645549]">Happy Healthy Customers</p>
                </div>
                <div>
                  <p className="font-serif-display text-2xl font-bold text-[#C87D20]">
                    46–55
                  </p>
                  <p className="text-xs text-[#645549]">Low Glycemic Index</p>
                </div>
                <div>
                  <p className="font-serif-display text-2xl font-bold text-[#155724]">
                    100%
                  </p>
                  <p className="text-xs text-[#645549]">Natural &amp; Preservative-Free</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative">
                <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-[#e3d4be] shadow-2xl">
                  <Image
                    src="/images/hero-drizzle.jpg"
                    alt="Golden SallyDabs Date Syrup drizzled over warm pancakes and whole dates"
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 640px"
                  />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:absolute sm:-bottom-7 sm:left-6 sm:right-6 sm:mt-0">
                  <div className="flex items-center gap-3 rounded-2xl border border-[#eadfce] bg-white/95 p-3 shadow-lg backdrop-blur">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src="/images/syrup-jars-dates.jpg"
                        alt="Nature's Date Syrup Glass Jars"
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#155724]">Date Syrup</p>
                      <p className="text-[11px] text-[#645549]">
                        500g Jars &amp; 100ml Bottles
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl border border-[#eadfce] bg-white/95 p-3 shadow-lg backdrop-blur">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src="/images/date-powder-pouch.jpg"
                        alt="Nature's Certified Organic Dates Powder"
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#C87D20]">Date Powder</p>
                      <p className="text-[11px] text-[#645549]">
                        500g Certified Organic Pouch
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCTS SHOWCASE */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
                Our Pure Pantry Line
              </span>
              <h2 className="font-serif-display mt-2 text-3xl font-bold text-[#1F1610] sm:text-4xl">
                Choose Date Syrup, Date Powder, or Both
              </h2>
            </div>
            <Link
              href="/order"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#155724] hover:underline"
            >
              Customize bottle &amp; pack quantities
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#eadfce] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#f8f3ea]">
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 320px"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C87D20]">
                    {product.unit_label}
                  </span>
                  <h3 className="font-serif-display mt-1 text-lg font-bold text-[#1F1610]">
                    {product.name}
                  </h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-[#645549]">
                    {product.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#f2eadc] pt-4">
                    <span className="text-lg font-bold text-[#155724]">
                      {formatNaira(product.price_ngn)}
                    </span>
                    <Link
                      href="/order"
                      className="rounded-full bg-[#155724] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0e3d19]"
                    >
                      Order Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* WHY SALLYDABS + GLYCEMIC COMPARISON & WELLNESS */}
        <section className="border-y border-[#eadfce] bg-[#F6EFE4]/70 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="grid grid-cols-2 gap-4 lg:col-span-6">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[#e3d4be] shadow-md">
                  <Image
                    src="/images/date-powder-bowl.jpg"
                    alt="Fine Organic Date Powder in ceramic bowl"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 50vw, 300px"
                  />
                </div>
                <div className="relative mt-8 aspect-[4/5] overflow-hidden rounded-3xl border border-[#e3d4be] shadow-md">
                  <Image
                    src="/images/syrup-nutrition-label.jpg"
                    alt="Nature's Date Syrup Back Nutrition Label"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 50vw, 300px"
                  />
                </div>
              </div>

              <div className="lg:col-span-6">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
                  The Smart Sweetener Comparison
                </span>
                <h2 className="font-serif-display mt-2 text-3xl font-bold text-[#1F1610] sm:text-4xl">
                  Lowest Glycemic Index &amp; Rich Whole-Food Fiber
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#5c4e43] sm:text-base">
                  Unlike refined white sugar or even honey, pure Date Syrup carries a{" "}
                  <strong>lower Glycemic Index (46–55)</strong> alongside natural{" "}
                  <strong>potassium, magnesium, zinc, and dietary fiber</strong> — making
                  it gentle, infant-friendly, and diabetic-friendly with a smooth, rich
                  natural flavor.
                </p>

                {/* Glycemic Comparison Cards */}
                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between rounded-2xl border-2 border-[#155724] bg-white p-4 shadow-sm">
                    <div>
                      <p className="text-sm font-bold text-[#155724]">
                        SallyDabs Date Syrup &amp; Powder
                      </p>
                      <p className="text-xs text-[#5c4e43]">
                        Potassium • Magnesium • Zinc • Rich in Dietary Fiber
                      </p>
                    </div>
                    <span className="rounded-full bg-[#155724] px-3.5 py-1 text-xs font-bold text-white">
                      GI 46 – 55 (Lowest)
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-[#e5d8c5] bg-white/80 p-3.5">
                    <div>
                      <p className="text-sm font-semibold text-[#1F1610]">Honey</p>
                      <p className="text-xs text-[#7c6a5b]">No dietary fiber</p>
                    </div>
                    <span className="rounded-full bg-[#f6efe4] px-3 py-1 text-xs font-semibold text-[#9A5E14]">
                      GI 55 – 58
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-[#e5d8c5] bg-white/80 p-3.5">
                    <div>
                      <p className="text-sm font-semibold text-[#1F1610]">
                        Refined White Sugar
                      </p>
                      <p className="text-xs text-[#7c6a5b]">
                        Empty calories • Zero fiber or minerals
                      </p>
                    </div>
                    <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                      GI 65 (Highest)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Targeted Health & Family Benefits */}
            <div>
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
                  Science-Backed Everyday Nourishment
                </span>
                <h2 className="font-serif-display mt-2 text-3xl font-bold text-[#1F1610]">
                  Designed For Every Stage of Family Wellness
                </h2>
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-3">
                <div className="rounded-3xl border border-[#e5d8c5] bg-white p-6 shadow-sm">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#155724]/10 text-[#155724]">
                    <Baby className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif-display mt-4 text-xl font-bold text-[#1F1610]">
                    Infant &amp; Diabetic Friendly
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5c4e43] sm:text-sm">
                    With a gentle glycemic index of 46–55 and whole-fruit dietary fiber,
                    our syrup and powder naturally sweeten baby cereals, pap (ogi),
                    smoothies, and daily meals without harsh sugar spikes.
                  </p>
                </div>

                <div className="rounded-3xl border border-[#e5d8c5] bg-white p-6 shadow-sm">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C87D20]/15 text-[#9A5E14]">
                    <Heart className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif-display mt-4 text-xl font-bold text-[#1F1610]">
                    Maternal &amp; Pregnancy Care
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#5c4e43]">
                    <li>• <strong>Dietary Fiber:</strong> Helps relieve pregnancy-related constipation naturally.</li>
                    <li>• <strong>Folate &amp; Vitamin K:</strong> Supports fetal brain, spinal cord &amp; bone development.</li>
                    <li>• <strong>Natural Iron:</strong> Helps nourish blood health and combat pregnancy anemia.</li>
                    <li>• <strong>Late-Pregnancy Support:</strong> Traditionally valued for supporting natural uterine tone &amp; smoother labor.</li>
                  </ul>
                </div>

                <div className="rounded-3xl border border-[#e5d8c5] bg-white p-6 shadow-sm">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#155724]/10 text-[#155724]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif-display mt-4 text-xl font-bold text-[#1F1610]">
                    Men&apos;s Reproductive Nourishment
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5c4e43] sm:text-sm">
                    The male body produces around 1,500 sperm cells every second, making
                    quality cellular nutrition vital. Dates are naturally rich in{" "}
                    <strong>Magnesium and Zinc</strong> — essential mineral cofactors
                    for healthy spermatogenesis — made effortless and affordable in our
                    daily syrup and powder.
                  </p>
                </div>
              </div>

              {/* Storage Caution Callout */}
              <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#bcd4c0] bg-[#edf6ee] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <Snowflake className="mt-0.5 h-5 w-5 shrink-0 text-[#155724]" />
                  <div>
                    <p className="text-sm font-bold text-[#155724]">
                      Freshness &amp; Storage Caution: Keep Cold Once Opened
                    </p>
                    <p className="mt-0.5 text-xs text-[#2b4c30]">
                      Because SallyDabs Date Syrup is 100% natural with{" "}
                      <strong>zero preservatives</strong>, please keep your jar or
                      squeeze bottle <strong>refrigerated or frozen</strong> once the
                      seal is opened.
                    </p>
                  </div>
                </div>
                <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#155724] shadow-sm">
                  <Users className="h-3.5 w-3.5 text-[#C87D20]" />
                  200+ Happy Customers
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CEO SPOTLIGHT */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="overflow-hidden rounded-[2rem] border border-[#e3d4be] bg-[#162819] text-white shadow-xl">
            <div className="grid items-center lg:grid-cols-12">
              <div className="relative aspect-[4/4] sm:aspect-[4/3] lg:col-span-5 lg:aspect-auto lg:h-full min-h-[380px]">
                <CeoPortraitSwitcher
                  primarySrc={settings.ceo_image_url || "/images/sally1.jpg"}
                  secondarySrc="/images/sally2.jpg"
                  alt="Salome Best (Sally), Founder and CEO of SallyDabs"
                  className="h-full w-full min-h-[380px]"
                  sizes="(max-width: 1024px) 100vw, 480px"
                />
              </div>
              <div className="p-8 sm:p-12 lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#E6A83A]">
                  The Story Behind SallyDabs
                </span>
                <h2 className="font-serif-display mt-4 text-3xl font-bold sm:text-4xl">
                  Meet Salome Best — Popularly Known as &ldquo;Sally&rdquo;
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#d7e2d8] sm:text-base">
                  {settings.ceo_bio}
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-[#e7efe8]">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#E6A83A]" />
                    <span>
                      <strong>B.Sc. Biochemistry (UniJos)</strong> &amp;{" "}
                      <strong>M.Sc. Biotechnology (NDA Kaduna)</strong>
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#E6A83A]" />
                    <span>
                      <strong>Sally</strong> (Salome Best) + <strong>Dabs</strong> (Dabino /
                      Dates) = <strong>SallyDabs</strong>
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#E6A83A]" />
                    <span>Over 200 happy customers enjoying healthier natural living</span>
                  </li>
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 rounded-full bg-[#E6A83A] px-6 py-3 text-sm font-bold text-[#162819] transition hover:bg-[#f0b952]"
                  >
                    Read Sally&apos;s Full Story
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* GALLERY PREVIEW */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
                From Kitchen To Table
              </span>
              <h2 className="font-serif-display mt-1 text-3xl font-bold text-[#1F1610]">
                SallyDabs Gallery
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#155724] hover:underline"
            >
              View full gallery
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {gallery.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href="/gallery"
                className="group relative aspect-square overflow-hidden rounded-2xl border border-[#e3d4be] bg-[#f8f3ea]"
              >
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 300px"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3.5 text-white">
                  <p className="text-xs font-semibold">{item.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* VIDEO REELS PREVIEW */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
                Watch &amp; Experience
              </span>
              <h2 className="font-serif-display mt-1 text-3xl font-bold text-[#1F1610]">
                SallyDabs Kitchen Reels
              </h2>
            </div>
            <Link
              href="/gallery#videos"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#155724] hover:underline"
            >
              Watch all 7 videos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <VideoGallerySection videos={DEFAULT_VIDEOS} maxItems={3} />
        </section>

        {/* NEWS & RECIPES PREVIEW */}
        <section className="border-t border-[#eadfce] bg-[#F6EFE4]/50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
                  Journal &amp; Updates
                </span>
                <h2 className="font-serif-display mt-1 text-3xl font-bold text-[#1F1610]">
                  Latest From SallyDabs
                </h2>
              </div>
              <Link
                href="/news"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#155724] hover:underline"
              >
                All news &amp; tips
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {news.slice(0, 2).map((post) => (
                <Link
                  key={post.id}
                  href={`/news/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#eadfce] bg-white shadow-sm transition hover:shadow-md sm:flex-row"
                >
                  <div className="relative h-48 w-full shrink-0 sm:h-auto sm:w-48">
                    <Image
                      src={post.cover_image}
                      alt={post.title}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="240px"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-center p-6">
                    <span className="text-xs font-semibold text-[#C87D20]">
                      {formatDateShort(post.published_at)}
                    </span>
                    <h3 className="font-serif-display mt-1.5 text-xl font-bold text-[#1F1610] group-hover:text-[#155724]">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#645549]">
                      {post.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
