"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calculator,
  FileText,
  Package,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  ProductMixChart,
  RevenueExpenseChart,
} from "@/components/admin/AdminCharts";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  computeSalesAndBatchPeriods,
  DEMO_BATCHES,
  DEMO_FINANCES,
  DEMO_ORDERS,
} from "@/lib/admin-data";
import { calculateNigeriaTax2026 } from "@/lib/tax-nigeria";
import { formatDateShort, formatNaira } from "@/lib/format";
import type { FinanceEntry, Order, ProductionBatch } from "@/types/database";

export default function AdminOverviewPage() {
  const [orders, setOrders] = useState<Order[]>(() =>
    isSupabaseConfigured() ? [] : DEMO_ORDERS
  );
  const [batches, setBatches] = useState<ProductionBatch[]>(() =>
    isSupabaseConfigured() ? [] : DEMO_BATCHES
  );
  const [finances, setFinances] = useState<FinanceEntry[]>(() =>
    isSupabaseConfigured() ? [] : DEMO_FINANCES
  );
  const [loading, setLoading] = useState(() => isSupabaseConfigured());

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    Promise.all([
      supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false }),
      supabase
        .from("production_batches")
        .select("*")
        .order("production_date", { ascending: false }),
      supabase
        .from("finances")
        .select("*")
        .order("entry_date", { ascending: false }),
    ]).then(([oRes, bRes, fRes]) => {
      setOrders((oRes.data as Order[]) || []);
      setBatches((bRes.data as ProductionBatch[]) || []);
      setFinances((fRes.data as FinanceEntry[]) || []);
      setLoading(false);
    });
  }, []);

  const totals = useMemo(() => {
    const income = finances
      .filter((f) => f.entry_type === "income")
      .reduce((s, f) => s + Number(f.amount_ngn || 0), 0);
    const expenses = finances
      .filter((f) => f.entry_type === "expense")
      .reduce((s, f) => s + Number(f.amount_ngn || 0), 0);
    const deductible = finances
      .filter((f) => f.entry_type === "expense" && f.tax_deductible)
      .reduce((s, f) => s + Number(f.amount_ngn || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const taxEstimate = calculateNigeriaTax2026({
      entityType: "sole_proprietor",
      annualGrossRevenue: income,
      deductibleExpenses: deductible,
      annualRentPaid: 0,
      annualPensionPaid: 0,
    });
    return {
      income,
      expenses,
      profit: income - expenses,
      pendingOrders,
      taxEstimate,
    };
  }, [finances, orders]);

  const periodStats = useMemo(
    () => computeSalesAndBatchPeriods(orders, batches),
    [orders, batches]
  );

  return (
    <AdminShell
      title="Business Overview"
      subtitle="Salome Best's live sales, production batches, cashflow & Nigeria tax insights"
    >
      {loading ? (
        <div className="py-12 text-center text-sm text-[#645549]">
          Loading analytics...
        </div>
      ) : (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
                  Total Income
                </span>
                <div className="rounded-xl bg-[#155724]/10 p-2 text-[#155724]">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#155724]">
                {formatNaira(totals.income)}
              </p>
              <Link
                href="/admin/finances"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#C87D20] hover:underline"
              >
                Manage finances <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
                  Total Expenses
                </span>
                <div className="rounded-xl bg-[#C87D20]/15 p-2 text-[#C87D20]">
                  <Wallet className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#1F1610]">
                {formatNaira(totals.expenses)}
              </p>
              <p className="mt-2 text-xs text-[#645549]">
                Net Profit:{" "}
                <strong className="text-[#155724]">{formatNaira(totals.profit)}</strong>
              </p>
            </div>

            <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
                  Pending Orders
                </span>
                <div className="rounded-xl bg-amber-100 p-2 text-amber-800">
                  <ShoppingCart className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#1F1610]">
                {totals.pendingOrders}
              </p>
              <Link
                href="/admin/orders"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#155724] hover:underline"
              >
                Review incoming orders <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
                  Est. Nigeria Tax (2026)
                </span>
                <div className="rounded-xl bg-[#155724]/10 p-2 text-[#155724]">
                  <Calculator className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#155724]">
                {formatNaira(totals.taxEstimate.totalDirectTax)}
              </p>
              <Link
                href="/admin/tax"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#C87D20] hover:underline"
              >
                Open tax calculator <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Day / Week / Month / Year Bottles & Powder Packs Table */}
          <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
                  Bottles &amp; Powder Packs — Day, Week, Month &amp; Year
                </h2>
                <p className="text-xs text-[#645549]">
                  Live production batches made vs bottles/packs sold across time periods
                </p>
              </div>
              <Link
                href="/admin/batches"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#155724] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e3d19]"
              >
                <Package className="h-3.5 w-3.5" />
                Log New Batch
              </Link>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#efe7da] text-xs uppercase tracking-wider text-[#645549]">
                    <th className="py-3 pr-4">Period</th>
                    <th className="py-3 px-4">Syrup Made</th>
                    <th className="py-3 px-4">Syrup Sold</th>
                    <th className="py-3 px-4">Powder Made</th>
                    <th className="py-3 px-4">Powder Sold</th>
                    <th className="py-3 pl-4 text-right">Order Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5efe4]">
                  {periodStats.map((row) => (
                    <tr key={row.label} className="hover:bg-[#FDFBF7]">
                      <td className="py-3.5 pr-4 font-semibold text-[#1F1610]">
                        {row.label}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#155724]">
                        {row.syrupMade} bottles
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#1F1610]">
                        {row.syrupSold} bottles
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#9A5E14]">
                        {row.powderMade} packs
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#1F1610]">
                        {row.powderSold} packs
                      </td>
                      <td className="py-3.5 pl-4 text-right font-bold text-[#155724]">
                        {formatNaira(row.revenueNgn)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Analytics Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <RevenueExpenseChart entries={finances} />
            <ProductMixChart orders={orders} />
          </div>

          {/* Quick Actions + Recent Orders */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-8">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
                  Recent Customer Orders
                </h2>
                <Link
                  href="/admin/orders"
                  className="text-xs font-semibold text-[#155724] hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {orders.slice(0, 5).map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f2eadc] bg-[#FDFBF7] p-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1F1610]">
                        #{ord.order_number} — {ord.customer_name}
                      </p>
                      <p className="text-xs text-[#645549]">
                        {formatDateShort(ord.created_at)} • {ord.city || ord.state} •{" "}
                        {(ord.order_items || [])
                          .map((i) => `${i.quantity}× ${i.unit_label}`)
                          .join(", ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[#155724]/10 px-3 py-1 text-xs font-semibold capitalize text-[#155724]">
                        {ord.status}
                      </span>
                      <span className="text-sm font-bold text-[#1F1610]">
                        {formatNaira(ord.total_ngn)}
                      </span>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && (
                  <p className="py-6 text-center text-xs text-[#7c6a5b]">
                    No orders placed yet. Share your public storefront link!
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-[#e4d8c4] bg-[#162819] p-6 text-white shadow-sm lg:col-span-4">
              <h2 className="font-serif-display text-xl font-bold">Quick Actions</h2>
              <p className="mt-1 text-xs text-[#c5d4c7]">
                Jump straight to daily operations
              </p>
              <div className="mt-5 space-y-2.5">
                <Link
                  href="/admin/invoices"
                  className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 text-sm font-semibold hover:bg-white/15"
                >
                  <FileText className="h-4 w-4 text-[#E6A83A]" />
                  Create Branded Invoice / Receipt
                </Link>
                <Link
                  href="/admin/batches"
                  className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 text-sm font-semibold hover:bg-white/15"
                >
                  <Package className="h-4 w-4 text-[#E6A83A]" />
                  Record Production Batch
                </Link>
                <Link
                  href="/admin/finances"
                  className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 text-sm font-semibold hover:bg-white/15"
                >
                  <Wallet className="h-4 w-4 text-[#E6A83A]" />
                  Log Expense or Income
                </Link>
                <Link
                  href="/admin/tax"
                  className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 text-sm font-semibold hover:bg-white/15"
                >
                  <Calculator className="h-4 w-4 text-[#E6A83A]" />
                  Calculate Nigeria Tax (2026)
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
