import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Droplets,
  Heart,
  Leaf,
  Sparkles,
  Award,
  ShoppingBag,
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
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d6c5ab] bg-white/80 px-4 py-1.5 text-xs font-semibold text-[#155724] shadow-sm">
                <Leaf className="h-3.5 w-3.5 text-[#C87D20]" />
                100% Pure Phoenix dactylifera (Dabino) • Zero Refined Sugar
              </div>

              <h1 className="font-serif-display mt-6 text-4xl font-bold leading-[1.12] tracking-tight text-[#1F1610] sm:text-5xl lg:text-6xl">
                Nature&apos;s Golden Sweetness,{" "}
                <span className="text-[#155724]">Crafted Purely</span> From Whole Dates.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5a4b3f] sm:text-lg">
                Welcome to <strong>SallyDabs</strong> — home of{" "}
                <em>Nature&apos;s Pure Date Syrup</em> and{" "}
                <em>Certified Organic Dates Powder</em>. Founded by{" "}
                <strong>Salome Best (Sally)</strong> to bring wholesome, mineral-rich
                Dabino sweetness into every Nigerian home.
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
                    100%
                  </p>
                  <p className="text-xs text-[#645549]">Dates &amp; Water Only</p>
                </div>
                <div>
                  <p className="font-serif-display text-2xl font-bold text-[#C87D20]">
                    0g
                  </p>
                  <p className="text-xs text-[#645549]">Added Cane Sugar</p>
                </div>
                <div>
                  <p className="font-serif-display text-2xl font-bold text-[#155724]">
                    24%
                  </p>
                  <p className="text-xs text-[#645549]">Daily Potassium / Serving</p>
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

        {/* WHY SALLYDABS + SYRUP & POWDER FEATURE */}
        <section className="border-y border-[#eadfce] bg-[#F6EFE4]/70 py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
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
                Pure Ingredients, Honest Nutrition
              </span>
              <h2 className="font-serif-display mt-2 text-3xl font-bold text-[#1F1610] sm:text-4xl">
                Nothing Added. Nothing Artificial. Just Pure Dabino.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#5c4e43] sm:text-base">
                Every jar of SallyDabs Date Syrup and every pouch of Dates Powder is made
                from carefully selected <em>Phoenix dactylifera</em> dates. Rich in natural
                minerals, gentle on digestion, and ideal for children, fitness lovers,
                bakers, and families reducing refined sugar.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: Droplets,
                    title: "Smooth Caramel Syrup",
                    desc: "Made from Dates & Water only — pour over pancakes, pap, oats, or yogurt.",
                  },
                  {
                    icon: Sparkles,
                    title: "Velvety Date Powder",
                    desc: "Finely milled organic Dabino — dissolves effortlessly in tea, baby food & cakes.",
                  },
                  {
                    icon: Heart,
                    title: "Nutrient-Dense",
                    desc: "Naturally rich in potassium (24% DV), dietary fiber, iron, and vitamin B6.",
                  },
                  {
                    icon: Award,
                    title: "Small-Batch Freshness",
                    desc: "Every production batch is coded and quality-checked by Salome Best.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#e5d8c5] bg-white p-4 shadow-sm"
                  >
                    <item.icon className="h-5 w-5 text-[#155724]" />
                    <h3 className="mt-2 text-sm font-bold text-[#1F1610]">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#645549]">
                      {item.desc}
                    </p>
                  </div>
                ))}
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
                      <strong>Sally</strong> (Salome Best) + <strong>Dabs</strong> (Dabino /
                      Dates) = <strong>SallyDabs</strong>
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#E6A83A]" />
                    <span>Committed to pure, preservative-free Nigerian nutrition</span>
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
