"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileSpreadsheet, Plus, Trash2, Wallet } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { DEMO_FINANCES } from "@/lib/admin-data";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { exportFinancesToCsv } from "@/lib/export-csv";
import { exportFinancesToPdf } from "@/lib/export-pdf";
import { formatDateShort, formatNaira } from "@/lib/format";
import type {
  BusinessSettings,
  FinanceEntry,
  FinanceEntryType,
} from "@/types/database";

const INCOME_CATEGORIES = [
  "Syrup & Powder Sales",
  "Wholesale Stockist",
  "Invoice Payment",
  "Event / Pop-up Sales",
  "Other Income",
];

const EXPENSE_CATEGORIES = [
  "Raw Dates (Dabino)",
  "Packaging & Labels",
  "Delivery & Logistics",
  "Kitchen Equipment & Gas",
  "Marketing & Ads",
  "Rent & Utilities",
  "Staff & Packaging Labor",
  "Other Expense",
];

export default function AdminFinancesPage() {
  const [entries, setEntries] = useState<FinanceEntry[]>(() =>
    isSupabaseConfigured() ? [] : DEMO_FINANCES
  );
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [typeFilter, setTypeFilter] = useState<"all" | FinanceEntryType>("all");
  const [periodFilter, setPeriodFilter] = useState<
    "all" | "today" | "week" | "month" | "year"
  >("all");

  // New entry form
  const [entryType, setEntryType] = useState<FinanceEntryType>("expense");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [entryDate, setEntryDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [reference, setReference] = useState("");
  const [taxDeductible, setTaxDeductible] = useState(true);
  const [vatIncluded, setVatIncluded] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    Promise.all([
      supabase
        .from("finances")
        .select("*")
        .order("entry_date", { ascending: false }),
      supabase
        .from("business_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle(),
    ]).then(([fRes, sRes]) => {
      setEntries((fRes.data as FinanceEntry[]) || []);
      if (sRes.data) setSettings(sRes.data as BusinessSettings);
    });
  }, []);

  const filtered = useMemo(() => {
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startWeek = new Date(startToday);
    startWeek.setDate(startToday.getDate() - 6);
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startYear = new Date(now.getFullYear(), 0, 1);

    return entries.filter((e) => {
      if (typeFilter !== "all" && e.entry_type !== typeFilter) return false;
      const d = new Date(e.entry_date);
      if (periodFilter === "today" && d < startToday) return false;
      if (periodFilter === "week" && d < startWeek) return false;
      if (periodFilter === "month" && d < startMonth) return false;
      if (periodFilter === "year" && d < startYear) return false;
      return true;
    });
  }, [entries, typeFilter, periodFilter]);

  const summary = useMemo(() => {
    const income = filtered
      .filter((e) => e.entry_type === "income")
      .reduce((s, e) => s + Number(e.amount_ngn || 0), 0);
    const expenses = filtered
      .filter((e) => e.entry_type === "expense")
      .reduce((s, e) => s + Number(e.amount_ngn || 0), 0);
    return { income, expenses, net: income - expenses };
  }, [filtered]);

  async function handleAddEntry(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!description.trim() || !numericAmount || numericAmount <= 0) return;

    const payload = {
      entry_type: entryType,
      category,
      description: description.trim(),
      amount_ngn: numericAmount,
      entry_date: entryDate,
      reference: reference.trim(),
      vat_included: vatIncluded,
      tax_deductible: entryType === "expense" ? taxDeductible : false,
    };

    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("finances")
        .insert(payload)
        .select("*")
        .single();
      if (data) setEntries((prev) => [data as FinanceEntry, ...prev]);
    } else {
      setEntries((prev) => [
        {
          ...payload,
          id: `demo-fin-${Date.now()}`,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    setDescription("");
    setAmount("");
    setReference("");
  }

  async function deleteEntry(id: string) {
    if (!confirm("Delete this financial entry?")) return;
    setEntries((prev) => prev.filter((e) => e.id !== id));
    const supabase = createBrowserSupabaseClient();
    if (supabase && !id.startsWith("demo-")) {
      await supabase.from("finances").delete().eq("id", id);
    }
  }

  return (
    <AdminShell
      title="Finances & Cashflow Ledger"
      subtitle="Input income and expenses, track net profit, and export reports in CSV or PDF"
    >
      {/* Totals + Export Toolbar */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
            Filtered Income
          </p>
          <p className="mt-2 text-2xl font-bold text-[#155724]">
            {formatNaira(summary.income)}
          </p>
        </div>
        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
            Filtered Expenses
          </p>
          <p className="mt-2 text-2xl font-bold text-[#C87D20]">
            {formatNaira(summary.expenses)}
          </p>
        </div>
        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
            Net Profit
          </p>
          <p
            className={`mt-2 text-2xl font-bold ${
              summary.net >= 0 ? "text-[#155724]" : "text-red-600"
            }`}
          >
            {formatNaira(summary.net)}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Input Form */}
        <form
          onSubmit={handleAddEntry}
          className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-4 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[#155724]" />
            <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
              Record Transaction
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-full bg-[#f6efe4] p-1">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setEntryType(t);
                  setCategory(
                    t === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
                  );
                }}
                className={`rounded-full py-2 text-xs font-bold uppercase tracking-wider transition ${
                  entryType === t
                    ? t === "income"
                      ? "bg-[#155724] text-white"
                      : "bg-[#C87D20] text-white"
                    : "text-[#5c4e43]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
            >
              {(entryType === "income"
                ? INCOME_CATEGORIES
                : EXPENSE_CATEGORIES
              ).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              Description *
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                entryType === "income"
                  ? "e.g. 10 Bottles Syrup + 5 Powder Packs"
                  : "e.g. 1 Bag Grade-A Dried Dabino"
              }
              className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Amount (₦) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="25000"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Date
              </label>
              <input
                type="date"
                required
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              Reference / Receipt #
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Optional receipt or transfer ref"
              className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2 text-xs text-[#4a3b30]">
            {entryType === "expense" && (
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={taxDeductible}
                  onChange={(e) => setTaxDeductible(e.target.checked)}
                  className="accent-[#155724]"
                />
                Business tax-deductible expense
              </label>
            )}
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={vatIncluded}
                onChange={(e) => setVatIncluded(e.target.checked)}
                className="accent-[#155724]"
              />
              Includes 7.5% VAT
            </label>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#155724] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0e3d19]"
          >
            <Plus className="h-4 w-4" />
            Add Financial Entry
          </button>
        </form>

        {/* Ledger Table + CSV/PDF Export */}
        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2eadc] pb-4">
            <div className="flex flex-wrap gap-1.5">
              {(["all", "income", "expense"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                    typeFilter === t
                      ? "bg-[#155724] text-white"
                      : "bg-[#f6efe4] text-[#5c4e43]"
                  }`}
                >
                  {t}
                </button>
              ))}
              <select
                value={periodFilter}
                onChange={(e) =>
                  setPeriodFilter(
                    e.target.value as "all" | "today" | "week" | "month" | "year"
                  )
                }
                className="rounded-full border border-[#dfd2be] bg-white px-3 py-1.5 text-xs font-semibold"
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => exportFinancesToCsv(filtered)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd2be] bg-white px-4 py-2 text-xs font-semibold text-[#155724] hover:bg-[#f6efe4]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() =>
                  exportFinancesToPdf(
                    filtered,
                    settings,
                    periodFilter === "all" ? "All Time" : periodFilter.toUpperCase()
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#155724] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e3d19]"
              >
                <Download className="h-3.5 w-3.5" />
                Export PDF
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#efe7da] text-xs uppercase text-[#645549]">
                  <th className="py-3 pr-3">Date</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Category &amp; Details</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 pl-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f5efe4]">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#FDFBF7]">
                    <td className="py-3 pr-3 text-xs text-[#645549] whitespace-nowrap">
                      {formatDateShort(entry.entry_date)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          entry.entry_type === "income"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {entry.entry_type}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-[#1F1610] text-xs sm:text-sm">
                        {entry.description}
                      </p>
                      <p className="text-[11px] text-[#7c6a5b]">
                        {entry.category}
                        {entry.reference ? ` • Ref: ${entry.reference}` : ""}
                      </p>
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-bold whitespace-nowrap ${
                        entry.entry_type === "income"
                          ? "text-[#155724]"
                          : "text-[#C87D20]"
                      }`}
                    >
                      {entry.entry_type === "income" ? "+" : "-"}
                      {formatNaira(entry.amount_ngn)}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteEntry(entry.id)}
                        className="rounded-full p-1 text-[#8c7a6b] hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-8 text-center text-xs text-[#7c6a5b]"
                    >
                      No financial entries match this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
