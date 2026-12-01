import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OrderBuilder } from "@/components/OrderBuilder";
import { getPublicProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Pure Date Syrup & Date Powder",
  description:
    "Place an online order or bulk request for SallyDabs 100% Organic Date Syrup bottles and Date Powder packs. Fast delivery across Nigeria.",
};

export default async function OrderPage() {
  const products = await getPublicProducts();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C87D20]">
            Direct Order &amp; Request
          </span>
          <h1 className="font-serif-display mt-2 text-3xl font-bold text-[#1F1610] sm:text-4xl">
            Order SallyDabs Date Syrup &amp; Date Powder
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5c4e43] sm:text-base">
            Join over 200 happy customers enjoying 100% natural, infant- and
            diabetic-friendly Date Syrup and Date Powder. Select bottles, powder packs,
            or both below.
          </p>
          <p className="mt-3 inline-block rounded-xl border border-[#bcd4c0] bg-[#edf6ee] px-4 py-2 text-xs font-medium text-[#155724]">
            <strong>Freshness Care:</strong> Contains zero preservatives — refrigerate or
            freeze your Date Syrup once the seal is opened.
          </p>
        </div>

        <OrderBuilder products={products} />
      </main>
      <Footer />
    </div>
  );
}
