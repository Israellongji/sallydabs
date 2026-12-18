"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  MessageCircle,
  Loader2,
} from "lucide-react";
import type { Product, ProductCategory } from "@/types/database";
import { formatNaira } from "@/lib/format";

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT - Abuja", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];

interface OrderBuilderProps {
  products: Product[];
}

interface OrderSuccessData {
  order_number: string;
  total_ngn: number;
  items: Array<{ product_name: string; quantity: number; line_total_ngn: number }>;
  customer_email?: string;
  customer_email_sent?: boolean;
}

export function OrderBuilder({ products }: OrderBuilderProps) {
  const [filter, setFilter] = useState<"all" | ProductCategory>("all");
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    if (products[0]) init[products[0].id] = 1;
    return init;
  });

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Lagos");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<OrderSuccessData | null>(null);

  const visibleProducts = useMemo(() => {
    if (filter === "all") return products;
    return products.filter((p) => p.category === filter);
  }, [products, filter]);

  const selectedItems = useMemo(() => {
    return products
      .map((p) => ({ product: p, qty: quantities[p.id] || 0 }))
      .filter((entry) => entry.qty > 0);
  }, [products, quantities]);

  const totalUnits = selectedItems.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = selectedItems.reduce(
    (sum, i) => sum + i.qty * Number(i.product.price_ngn || 0),
    0
  );

  function setQty(id: string, next: number) {
    const safe = Math.max(0, Math.min(500, Math.floor(next || 0)));
    setQuantities((prev) => ({ ...prev, [id]: safe }));
  }

  function quickSelectPreset(mode: "syrup" | "powder" | "both") {
    const next: Record<string, number> = {};
    const firstSyrup = products.find((p) => p.category === "syrup");
    const firstPowder = products.find((p) => p.category === "powder");
    if (mode === "syrup" && firstSyrup) next[firstSyrup.id] = 1;
    if (mode === "powder" && firstPowder) next[firstPowder.id] = 1;
    if (mode === "both") {
      if (firstSyrup) next[firstSyrup.id] = 1;
      if (firstPowder) next[firstPowder.id] = 1;
    }
    setQuantities(next);
    setFilter(mode === "both" ? "all" : mode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (selectedItems.length === 0) {
      setError("Please select at least 1 Date Syrup bottle or Date Powder pack.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          delivery_address: deliveryAddress,
          city,
          state,
          notes,
          items: selectedItems.map((i) => ({
            product_id: i.product.id,
            slug: i.product.slug,
            quantity: i.qty,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your order. Please try again.");
      } else {
        setSuccess({
          ...data.order,
          customer_email: customerEmail.trim(),
          customer_email_sent: Boolean(data.notifications?.email?.customerEmailSent),
        });
      }
    } catch {
      setError("Network error while submitting your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348000000000";

  if (success) {
    const waText = encodeURIComponent(
      `Hello SallyDabs! I just placed order #${success.order_number} (${success.items
        .map((i) => `${i.quantity}x ${i.product_name}`)
        .join(", ")}) totaling ${formatNaira(success.total_ngn)}.`
    );

    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-[#d4e7d7] bg-white p-8 text-center shadow-lg">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#155724]/10 text-[#155724]">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="font-serif-display mt-5 text-3xl font-bold text-[#155724]">
          Order Confirmed!
        </h2>
        <p className="mt-2 text-sm text-[#5c4e43]">
          {success.customer_email_sent && success.customer_email ? (
            <>
              Thank you, <strong>{customerName}</strong>! Your order has been
              successfully placed. We&apos;ve sent a confirmation email with your
              full order details to <strong>{success.customer_email}</strong>, and
              Salome&apos;s team has been notified.
            </>
          ) : (
            <>
              Thank you, <strong>{customerName}</strong>! Your order has been
              successfully placed, and Salome and the SallyDabs team have been
              notified.
            </>
          )}
        </p>

        <div className="mt-6 rounded-2xl border border-[#eadfce] bg-[#FDFBF7] p-5 text-left">
          <div className="flex items-center justify-between border-b border-[#eadfce] pb-3 text-sm">
            <span className="text-[#645549]">Order Reference</span>
            <span className="font-mono font-bold text-[#155724]">
              #{success.order_number}
            </span>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {success.items.map((item, idx) => (
              <li key={idx} className="flex justify-between">
                <span>
                  {item.quantity} × {item.product_name}
                </span>
                <span className="font-semibold">{formatNaira(item.line_total_ngn)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-[#eadfce] pt-3">
            <span className="font-semibold text-[#1F1610]">Estimated Subtotal</span>
            <span className="text-lg font-bold text-[#155724]">
              {formatNaira(success.total_ngn)}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={`https://wa.me/${whatsappNumber}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95"
          >
            <MessageCircle className="h-4 w-4" />
            Confirm on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSuccess(null);
              setQuantities({});
              setNotes("");
            }}
            className="rounded-full border border-[#dfd2be] px-6 py-3 text-sm font-semibold text-[#1F1610] hover:bg-[#f6efe4]"
          >
            Place Another Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Product Picker */}
      <div className="lg:col-span-7 space-y-6">
        <div className="rounded-2xl border border-[#eadfce] bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C87D20]">
                Step 1 • Choose Your Quantities
              </span>
              <h2 className="font-serif-display text-2xl font-bold text-[#1F1610]">
                Select Date Syrup Bottles &amp; Powder Packs
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => quickSelectPreset("syrup")}
                className="rounded-full border border-[#dfd2be] px-3 py-1.5 text-xs font-semibold text-[#4a3b30] hover:border-[#155724] hover:text-[#155724]"
              >
                Syrup Only
              </button>
              <button
                type="button"
                onClick={() => quickSelectPreset("powder")}
                className="rounded-full border border-[#dfd2be] px-3 py-1.5 text-xs font-semibold text-[#4a3b30] hover:border-[#155724] hover:text-[#155724]"
              >
                Powder Only
              </button>
              <button
                type="button"
                onClick={() => quickSelectPreset("both")}
                className="inline-flex items-center gap-1 rounded-full bg-[#C87D20]/15 px-3 py-1.5 text-xs font-semibold text-[#9A5E14] hover:bg-[#C87D20]/25"
              >
                <Sparkles className="h-3 w-3" />
                Order Both
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-[#f2eadc] pt-4">
            {(
              [
                { key: "all", label: "All Products" },
                { key: "syrup", label: "Date Syrup (Bottles)" },
                { key: "powder", label: "Date Powder (Packs)" },
                { key: "bundle", label: "Combo Packs" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  filter === tab.key
                    ? "bg-[#155724] text-white"
                    : "bg-[#f6efe4] text-[#5c4e43] hover:bg-[#ebe0cf]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {visibleProducts.map((product) => {
            const qty = quantities[product.id] || 0;
            return (
              <div
                key={product.id}
                className={`flex flex-col overflow-hidden rounded-2xl border transition ${
                  qty > 0
                    ? "border-[#155724] bg-white shadow-md ring-1 ring-[#155724]/20"
                    : "border-[#eadfce] bg-white shadow-sm"
                }`}
              >
                <div className="relative h-48 w-full bg-[#f8f3ea]">
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#155724]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                    {product.category === "syrup"
                      ? "Date Syrup"
                      : product.category === "powder"
                      ? "Date Powder"
                      : "Combo"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-serif-display text-lg font-bold text-[#1F1610]">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-[#C87D20]">
                    {product.unit_label}
                  </p>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-[#645549]">
                    {product.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#f2eadc] pt-3">
                    <div>
                      <span className="text-lg font-bold text-[#155724]">
                        {formatNaira(product.price_ngn)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-full border border-[#dfd2be] bg-[#FDFBF7] p-1">
                      <button
                        type="button"
                        onClick={() => setQty(product.id, qty - 1)}
                        aria-label={`Decrease ${product.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#1F1610] shadow-sm hover:bg-[#f6efe4]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={qty}
                        onChange={(e) => setQty(product.id, Number(e.target.value))}
                        aria-label={`Quantity for ${product.name}`}
                        className="w-11 bg-transparent text-center text-sm font-bold text-[#1F1610] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setQty(product.id, qty + 1)}
                        aria-label={`Increase ${product.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#155724] text-white shadow-sm hover:bg-[#0e3d19]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Order Form & Summary */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          className="sticky top-24 rounded-3xl border border-[#eadfce] bg-white p-6 shadow-md"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-[#C87D20]">
            Step 2 • Delivery Details
          </span>
          <h2 className="font-serif-display text-2xl font-bold text-[#1F1610]">
            Complete Your Order Request
          </h2>

          {/* Summary Box */}
          <div className="mt-4 rounded-2xl border border-[#eadfce] bg-[#FDFBF7] p-4">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#645549]">
              <span>Selected Items ({totalUnits})</span>
              <span>Amount</span>
            </div>
            {selectedItems.length === 0 ? (
              <p className="mt-2 text-xs text-[#8c7a6b]">
                Select bottles of Date Syrup or packs of Date Powder on the left.
              </p>
            ) : (
              <ul className="mt-2 space-y-2 text-sm">
                {selectedItems.map(({ product, qty }) => (
                  <li key={product.id} className="flex justify-between gap-2">
                    <span className="text-[#3a2e25]">
                      <strong>{qty}×</strong> {product.name}{" "}
                      <span className="text-xs text-[#7c6a5b]">
                        ({product.unit_label})
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold text-[#155724]">
                      {formatNaira(qty * product.price_ngn)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 flex items-center justify-between border-t border-[#eadfce] pt-3">
              <span className="text-sm font-semibold text-[#1F1610]">Estimated Total</span>
              <span className="text-xl font-bold text-[#155724]">
                {formatNaira(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#7c6a5b]">
              * Delivery fee confirmed upon dispatch based on location.
            </p>
          </div>

          <div className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Amina Bello"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm focus:border-[#155724] focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#4a3b30]">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0803 123 4567"
                  className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm focus:border-[#155724] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4a3b30]">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm focus:border-[#155724] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Delivery Address *
              </label>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House number, street name, landmark"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm focus:border-[#155724] focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#4a3b30]">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Ikeja / Wuse / Jos"
                  className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm focus:border-[#155724] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4a3b30]">State</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm focus:border-[#155724] focus:outline-none"
                >
                  {NIGERIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Order Notes / Wholesale Request (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred delivery time, bulk/carton request, or gift note..."
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2 text-sm focus:border-[#155724] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#155724] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#0e3d19] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending Order...
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                Submit Order Request ({formatNaira(subtotal)})
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
