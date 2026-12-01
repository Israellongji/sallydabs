import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getPublicNews } from "@/lib/data";
import { formatDateShort } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getPublicNews();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.cover_image],
    },
  };
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await getPublicNews();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#155724] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to News
        </Link>

        <article className="mt-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#C87D20]">
            {formatDateShort(post.published_at)}
          </span>
          <h1 className="font-serif-display mt-2 text-3xl font-bold text-[#1F1610] sm:text-4xl">
            {post.title}
          </h1>
          <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-3xl border border-[#eadfce] bg-[#f8f3ea]">
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              className="object-cover"
              sizes="768px"
            />
          </div>

          <div className="mt-8 space-y-4 text-base leading-relaxed text-[#3a2e25] whitespace-pre-line">
            {post.content}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
