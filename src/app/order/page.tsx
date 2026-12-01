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
            Select Date Syrup bottles, Date Powder packs, or both in any quantity you
            need. Once submitted, Salome and our fulfillment team receive an instant
            alert to confirm delivery.
          </p>
        </div>

        <OrderBuilder products={products} />
      </main>
      <Footer />
    </div>
  );
}
