import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VideoGallerySection } from "@/components/VideoGallerySection";
import { DEFAULT_VIDEOS } from "@/lib/defaults";
import { getPublicGallery } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery — Nature's Date Syrup & Date Powder",
  description:
    "Browse photos of SallyDabs pure organic Date Syrup jars, squeeze bottles, Certified Organic Dates Powder pouches, and culinary inspirations.",
};

export default async function GalleryPage() {
  const items = await getPublicGallery();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
              Visual Showcase
            </span>
            <h1 className="font-serif-display mt-2 text-3xl font-bold text-[#1F1610] sm:text-4xl">
              SallyDabs Product &amp; Kitchen Gallery
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#5c4e43]">
              A closer look at our glass syrup jars, travel squeeze bottles, certified
              organic Dabino powder pouches, and delicious serving ideas.
            </p>
          </div>
          <Link
            href="/order"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#155724] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0e3d19]"
          >
            Order Products
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <figure
              key={item.id}
              className="overflow-hidden rounded-3xl border border-[#eadfce] bg-white shadow-sm transition hover:shadow-lg"
            >
              <div className="relative aspect-[4/3] bg-[#f8f3ea]">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 420px"
                />
                <span className="absolute right-3 top-3 rounded-full bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
                  {item.category}
                </span>
              </div>
              <figcaption className="p-4">
                <h2 className="font-serif-display text-lg font-bold text-[#1F1610]">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="mt-1 text-xs leading-relaxed text-[#645549]">
                    {item.caption}
                  </p>
                )}
              </figcaption>
            </figure>
          ))}
        </div>

        <section id="videos" className="mt-16 border-t border-[#eadfce] pt-14">
          <div className="mb-8 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
              Video Reels
            </span>
            <h2 className="font-serif-display mt-2 text-3xl font-bold text-[#1F1610]">
              SallyDabs in Motion
            </h2>
            <p className="mt-2 text-sm text-[#5c4e43]">
              Explore how we prepare, bottle, package, and serve our 100% pure Dabino Date
              Syrup and Date Powder.
            </p>
          </div>
          <VideoGallerySection videos={DEFAULT_VIDEOS} />
        </section>
      </main>
      <Footer />
    </div>
  );
}
