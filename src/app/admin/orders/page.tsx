"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  MessageCircle,
  Search,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { DEMO_ORDERS } from "@/lib/admin-data";
import { formatDateShort, formatNaira, generateCode } from "@/lib/format";
import type { Order, OrderStatus, PaymentStatus } from "@/types/database";

const STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>(() =>
    isSupabaseConfigured() ? [] : DEMO_ORDERS
  );
  const [loading, setLoading] = useState(() => isSupabaseConfigured());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders((data as Order[]) || []);
        setLoading(false);
      });
  }, []);

  async function updateStatus(orderId: string, status: OrderStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    const supabase = createBrowserSupabaseClient();
    if (supabase && !orderId.startsWith("demo-")) {
      await supabase
        .from("orders")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", orderId);
    }
  }

  async function markPaidAndLogIncome(order: Order) {
    const nextPayment: PaymentStatus = "paid";
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id ? { ...o, payment_status: nextPayment } : o
      )
    );
    const supabase = createBrowserSupabaseClient();
    if (supabase && !order.id.startsWith("demo-")) {
      await supabase
        .from("orders")
        .update({ payment_status: "paid", updated_at: new Date().toISOString() })
        .eq("id", order.id);

      const { data: existingFin } = await supabase
        .from("finances")
        .select("id")
        .eq("order_id", order.id)
        .maybeSingle();

      if (!existingFin) {
        await supabase.from("finances").insert({
          entry_type: "income",
          category: "Syrup & Powder Sales",
          description: `Order #${order.order_number} — ${order.customer_name}`,
          amount_ngn: order.total_ngn,
          entry_date: new Date().toISOString().slice(0, 10),
          reference: order.order_number,
          vat_included: false,
          tax_deductible: false,
          order_id: order.id,
        });
      }
    }
    setFeedback(`Order #${order.order_number} marked as PAID and logged to Finances.`);
    setTimeout(() => setFeedback(null), 4000);
  }

  async function createInvoiceFromOrder(order: Order) {
    const invNum = generateCode("INV");
    const items = (order.order_items || []).map((i) => ({
      description: `${i.product_name} (${i.unit_label})`,
      quantity: i.quantity,
      unit_price: Number(i.unit_price_ngn),
      total: Number(i.line_total_ngn),
    }));

    const supabase = createBrowserSupabaseClient();
    if (supabase && !order.id.startsWith("demo-")) {
      await supabase.from("invoices").insert({
        invoice_number: invNum,
        receipt_number:
          order.payment_status === "paid"
            ? `RCP-${invNum.replace(/^INV-/, "")}`
            : null,
        order_id: order.id,
        customer_name: order.customer_name,
        customer_email: order.customer_email,
        customer_phone: order.customer_phone,
        customer_address: `${order.delivery_address}, ${order.city} ${order.state}`.trim(),
        items,
        subtotal_ngn: order.subtotal_ngn,
        discount_ngn: 0,
        delivery_fee_ngn: order.delivery_fee_ngn || 0,
        apply_vat: false,
        vat_rate: 0.075,
        vat_ngn: 0,
        total_ngn: order.total_ngn,
        status: order.payment_status === "paid" ? "paid" : "sent",
        payment_method: "Bank Transfer",
        issue_date: new Date().toISOString().slice(0, 10),
        paid_at: order.payment_status === "paid" ? new Date().toISOString() : null,
        notes: `Generated from Order #${order.order_number}`,
      });
    }
    router.push("/admin/invoices");
  }

  async function deleteOrder(orderId: string) {
    if (!confirm("Delete this order record?")) return;
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    const supabase = createBrowserSupabaseClient();
    if (supabase && !orderId.startsWith("demo-")) {
      await supabase.from("orders").delete().eq("id", orderId);
    }
  }

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o.order_number.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.customer_phone.toLowerCase().includes(q) ||
      o.state.toLowerCase().includes(q)
    );
  });

  return (
    <AdminShell
      title="Orders & Customer Requests"
      subtitle="Manage incoming Date Syrup & Date Powder orders, generate invoices, and log payments"
    >
      {feedback && (
        <div className="mb-4 rounded-2xl border border-[#155724]/30 bg-[#f1f8f2] px-4 py-3 text-xs font-semibold text-[#155724]">
          {feedback}
        </div>
      )}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#8c7a6b]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, customer name, phone, state..."
            className="w-full rounded-full border border-[#dfd2be] bg-white pl-10 pr-4 py-2 text-sm focus:border-[#155724] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", ...STATUS_OPTIONS] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? "bg-[#155724] text-white"
                  : "border border-[#dfd2be] bg-white text-[#5c4e43]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-[#645549]">Loading orders...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-12 text-center text-sm text-[#645549]">
          No matching orders found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const cleanPhone = order.customer_phone.replace(/[^0-9]/g, "");
            const waPhone = cleanPhone.startsWith("0")
              ? `234${cleanPhone.slice(1)}`
              : cleanPhone;

            return (
              <div
                key={order.id}
                className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f2eadc] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#155724]">
                        #{order.order_number}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          order.payment_status === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {order.payment_status}
                      </span>
                      <span className="text-xs text-[#7c6a5b]">
                        {formatDateShort(order.created_at)}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#1F1610]">
                      {order.customer_name} • {order.customer_phone}
                    </h3>
                    <p className="text-xs text-[#645549]">
                      {order.customer_email} — {order.delivery_address}
                      {order.city ? `, ${order.city}` : ""}
                      {order.state ? `, ${order.state}` : ""}
                    </p>
                    {order.notes && (
                      <p className="mt-1.5 rounded-lg bg-[#FDFBF7] px-2.5 py-1 text-xs text-[#9A5E14]">
                        Note: {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#645549]">Order Total</p>
                    <p className="text-xl font-bold text-[#155724]">
                      {formatNaira(order.total_ngn)}
                    </p>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateStatus(order.id, e.target.value as OrderStatus)
                      }
                      aria-label="Order status"
                      className="mt-2 rounded-full border border-[#dfd2be] bg-[#FDFBF7] px-3 py-1 text-xs font-semibold capitalize focus:border-[#155724] focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                  <ul className="space-y-1 text-xs text-[#3a2e25]">
                    {(order.order_items || []).map((item, idx) => (
                      <li key={idx}>
                        <strong>{item.quantity}×</strong> {item.product_name} (
                        {item.unit_label}) —{" "}
                        <span className="font-semibold">
                          {formatNaira(item.line_total_ngn)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.payment_status !== "paid" && (
                      <button
                        type="button"
                        onClick={() => markPaidAndLogIncome(order)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#155724] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0e3d19]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Paid &amp; Log Income
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => createInvoiceFromOrder(order)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd2be] px-3.5 py-1.5 text-xs font-semibold text-[#1F1610] hover:bg-[#f6efe4]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#C87D20]" />
                      Create Invoice
                    </button>
                    {waPhone && (
                      <a
                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                          `Hello ${order.customer_name}, thank you for your SallyDabs order #${order.order_number}!`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3.5 py-1.5 text-xs font-semibold text-[#155724] hover:bg-[#25D366]/25"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteOrder(order.id)}
                      aria-label="Delete order"
                      className="rounded-full p-1.5 text-[#8c7a6b] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
}
