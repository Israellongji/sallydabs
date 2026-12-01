import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getPublicNews } from "@/lib/data";
import { formatDateShort } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "News, Recipes & Wellness Updates",
  description:
    "Stories, recipes, nutrition tips, and announcements from Salome Best and the SallyDabs team.",
};

export default async function NewsPage() {
  const posts = await getPublicNews();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
            SallyDabs Journal
          </span>
          <h1 className="font-serif-display mt-2 text-3xl font-bold text-[#1F1610] sm:text-4xl">
            News, Recipes &amp; Updates
          </h1>
          <p className="mt-2 text-sm text-[#5c4e43]">
            Healthy ways to cook, bake, and sweeten naturally with Date Syrup &amp; Date
            Powder, plus brand announcements.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[#eadfce] bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative aspect-[16/10] bg-[#f8f3ea]">
                <Image
                  src={post.cover_image}
                  alt={post.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <span className="text-xs font-semibold text-[#C87D20]">
                  {formatDateShort(post.published_at)}
                </span>
                <h2 className="font-serif-display mt-1.5 text-xl font-bold text-[#1F1610]">
                  {post.title}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#645549]">
                  {post.excerpt}
                </p>
                <Link
                  href={`/news/${post.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#155724] hover:underline"
                >
                  Read article
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
