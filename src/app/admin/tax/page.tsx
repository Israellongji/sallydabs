"use client";

import { useEffect, useMemo, useState } from "react";
import { Calculator, Info, RefreshCw, ShieldCheck } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { DEMO_FINANCES } from "@/lib/admin-data";
import {
  calculateNigeriaTax2026,
  NIGERIA_SMALL_COMPANY_TURNOVER_CAP,
  NIGERIA_VAT_EXEMPTION_TURNOVER_CAP,
} from "@/lib/tax-nigeria";
import { formatNaira } from "@/lib/format";
import type { FinanceEntry } from "@/types/database";

function computeDefaultYearTotals(list: FinanceEntry[]) {
  const currentYear = String(new Date().getFullYear());
  const yearEntries = list.filter((e) =>
    (e.entry_date || "").startsWith(currentYear)
  );
  const source = yearEntries.length > 0 ? yearEntries : list;
  const rev = source
    .filter((e) => e.entry_type === "income")
    .reduce((s, e) => s + Number(e.amount_ngn || 0), 0);
  const exp = source
    .filter((e) => e.entry_type === "expense" && e.tax_deductible)
    .reduce((s, e) => s + Number(e.amount_ngn || 0), 0);
  return { rev, exp };
}

export default function AdminNigeriaTaxPage() {
  const [finances, setFinances] = useState<FinanceEntry[]>(() =>
    isSupabaseConfigured() ? [] : DEMO_FINANCES
  );
  const [entityType, setEntityType] = useState<"sole_proprietor" | "company">(
    "sole_proprietor"
  );
  const [annualGrossRevenue, setAnnualGrossRevenue] = useState(() =>
    isSupabaseConfigured() ? 0 : computeDefaultYearTotals(DEMO_FINANCES).rev
  );
  const [deductibleExpenses, setDeductibleExpenses] = useState(() =>
    isSupabaseConfigured() ? 0 : computeDefaultYearTotals(DEMO_FINANCES).exp
  );
  const [annualRentPaid, setAnnualRentPaid] = useState(0);
  const [annualPensionPaid, setAnnualPensionPaid] = useState(0);
  const [fixedAssetsUnder250M, setFixedAssetsUnder250M] = useState(true);
  const [voluntaryVat, setVoluntaryVat] = useState(false);

  function syncFromRecordedFinances(list: FinanceEntry[]) {
    const { rev, exp } = computeDefaultYearTotals(list);
    setAnnualGrossRevenue(rev);
    setDeductibleExpenses(exp);
  }

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    Promise.all([
      supabase.from("finances").select("*"),
      supabase
        .from("business_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle(),
    ]).then(([fRes, sRes]) => {
      const list = (fRes.data as FinanceEntry[]) || [];
      setFinances(list);
      syncFromRecordedFinances(list);
      if (sRes.data) {
        setEntityType(
          (sRes.data.entity_type as "sole_proprietor" | "company") ||
            "sole_proprietor"
        );
        setAnnualRentPaid(Number(sRes.data.annual_rent_ngn || 0));
        setAnnualPensionPaid(Number(sRes.data.annual_pension_ngn || 0));
        setVoluntaryVat(Boolean(sRes.data.vat_registered));
      }
    });
  }, []);

  const result = useMemo(
    () =>
      calculateNigeriaTax2026({
        entityType,
        annualGrossRevenue,
        deductibleExpenses,
        annualRentPaid,
        annualPensionPaid,
        fixedAssetsUnder250M,
        voluntarilyVatRegistered: voluntaryVat,
      }),
    [
      entityType,
      annualGrossRevenue,
      deductibleExpenses,
      annualRentPaid,
      annualPensionPaid,
      fixedAssetsUnder250M,
      voluntaryVat,
    ]
  );

  return (
    <AdminShell
      title="Nigeria Tax Calculator (NTA 2025 / 2026)"
      subtitle="Automatic Nigerian income tax, CIT, Development Levy & 7.5% VAT assessment based on your SallyDabs earnings"
    >
      <div className="mb-6 rounded-3xl border border-[#d4e7d7] bg-[#f4f9f4] p-5 text-xs text-[#155724] flex items-start gap-3">
        <Info className="h-5 w-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-sm">
            Updated for the Nigeria Tax Act (NTA) 2025 — Effective January 1, 2026
          </p>
          <p className="mt-1 leading-relaxed text-[#25492b]">
            • <strong>Personal Income Tax (Sole Proprietor / Business Name):</strong>{" "}
            First ₦800,000/yr is <strong>0% Tax-Free</strong>; progressive bands from
            15% up to 25% above ₦50M, plus Rent Relief (20% of rent, max ₦500k). <br />
            • <strong>Companies Income Tax (Limited Company):</strong> Small companies
            with turnover ≤ ₦100M &amp; fixed assets ≤ ₦250M pay <strong>0% CIT</strong>{" "}
            and <strong>0% Development Levy</strong> (standard rate above ₦100M: 30% CIT +
            4% Development Levy). <br />• <strong>VAT (7.5%):</strong> Businesses with
            annual turnover ≤ ₦50M are exempt from mandatory VAT registration/remittance.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-[#155724]" />
              <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
                Earnings &amp; Structure
              </h2>
            </div>
            <button
              type="button"
              onClick={() => syncFromRecordedFinances(finances)}
              className="inline-flex items-center gap-1 rounded-full bg-[#f6efe4] px-3 py-1.5 text-[11px] font-semibold text-[#155724] hover:bg-[#ebe0cf]"
            >
              <RefreshCw className="h-3 w-3" />
              Sync Finances
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              Business Registration Type
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setEntityType("sole_proprietor")}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  entityType === "sole_proprietor"
                    ? "border-[#155724] bg-[#155724] text-white"
                    : "border-[#dfd2be] bg-[#FDFBF7] text-[#4a3b30]"
                }`}
              >
                Enterprise / Sole Prop (PIT)
              </button>
              <button
                type="button"
                onClick={() => setEntityType("company")}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                  entityType === "company"
                    ? "border-[#155724] bg-[#155724] text-white"
                    : "border-[#dfd2be] bg-[#FDFBF7] text-[#4a3b30]"
                }`}
              >
                Limited Company (CIT)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              Annual Gross Revenue / Turnover (₦)
            </label>
            <input
              type="number"
              min={0}
              value={annualGrossRevenue}
              onChange={(e) => setAnnualGrossRevenue(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              Tax-Deductible Business Expenses (₦)
            </label>
            <input
              type="number"
              min={0}
              value={deductibleExpenses}
              onChange={(e) => setDeductibleExpenses(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>

          {entityType === "sole_proprietor" ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#4a3b30]">
                  Annual Rent Paid (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  value={annualRentPaid}
                  onChange={(e) => setAnnualRentPaid(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
                />
                <span className="text-[10px] text-[#7c6a5b]">
                  20% relief (max ₦500k)
                </span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4a3b30]">
                  Annual Pension (₦)
                </label>
                <input
                  type="number"
                  min={0}
                  value={annualPensionPaid}
                  onChange={(e) => setAnnualPensionPaid(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
                />
              </div>
            </div>
          ) : (
            <label className="flex items-center gap-2 text-xs font-medium text-[#4a3b30]">
              <input
                type="checkbox"
                checked={fixedAssetsUnder250M}
                onChange={(e) => setFixedAssetsUnder250M(e.target.checked)}
                className="accent-[#155724]"
              />
              Fixed assets are ≤ ₦250,000,000 (Small Company criteria)
            </label>
          )}

          <label className="flex items-center gap-2 text-xs font-medium text-[#4a3b30]">
            <input
              type="checkbox"
              checked={voluntaryVat}
              onChange={(e) => setVoluntaryVat(e.target.checked)}
              className="accent-[#155724]"
            />
            Voluntarily registered for 7.5% VAT (even if turnover ≤ ₦50M)
          </label>
        </div>

        {/* Assessment Output */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-[#645549]">
                Chargeable Profit
              </p>
              <p className="mt-2 text-2xl font-bold text-[#1F1610]">
                {formatNaira(result.chargeableIncome)}
              </p>
              <p className="mt-1 text-[11px] text-[#645549]">
                After expenses &amp; reliefs
              </p>
            </div>

            <div className="rounded-3xl border border-[#d4e7d7] bg-[#162819] p-5 text-white shadow-sm">
              <p className="text-xs font-semibold uppercase text-[#E6A83A]">
                Annual Income Tax Due
              </p>
              <p className="mt-2 text-2xl font-bold">
                {formatNaira(result.totalDirectTax)}
              </p>
              <p className="mt-1 text-[11px] text-[#c5d4c7]">
                Effective rate: {result.effectiveTaxRatePct.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-[#645549]">
                Monthly Tax Reserve
              </p>
              <p className="mt-2 text-2xl font-bold text-[#C87D20]">
                {formatNaira(result.monthlyTaxReserve)}
              </p>
              <p className="mt-1 text-[11px] text-[#645549]">
                Recommended monthly savings
              </p>
            </div>
          </div>

          {/* Bracket Table */}
          <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm">
            <h3 className="font-serif-display text-lg font-bold text-[#1F1610]">
              Tax Bracket &amp; Levy Breakdown
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#efe7da] text-xs uppercase text-[#645549]">
                    <th className="py-2.5 pr-3">Tax Band / Levy</th>
                    <th className="py-2.5 px-3 text-center">Rate</th>
                    <th className="py-2.5 px-3 text-right">Taxable Slice</th>
                    <th className="py-2.5 pl-3 text-right">Tax Payable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f5efe4]">
                  {result.brackets.map((b) => (
                    <tr key={b.label}>
                      <td className="py-2.5 pr-3 font-medium text-[#1F1610]">
                        {b.label}
                      </td>
                      <td className="py-2.5 px-3 text-center font-semibold text-[#C87D20]">
                        {(b.rate * 100).toFixed(0)}%
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#645549]">
                        {formatNaira(b.taxableAmount)}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-bold text-[#155724]">
                        {formatNaira(b.taxDue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* VAT Status Card */}
            <div className="mt-5 rounded-2xl border border-[#efe7da] bg-[#FDFBF7] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#155724]">
                  7.5% VAT Status (Threshold:{" "}
                  {formatNaira(NIGERIA_VAT_EXEMPTION_TURNOVER_CAP)})
                </p>
                <p className="mt-0.5 text-xs text-[#5c4e43]">
                  {result.vatApplicable
                    ? "VAT applies to your taxable supplies at 7.5%."
                    : "Exempt from mandatory VAT charging/remittance under the ₦50M small business threshold."}
                </p>
              </div>
              <p className="text-lg font-bold text-[#1F1610]">
                {result.vatApplicable
                  ? `${formatNaira(result.estimatedOutputVat)} / yr`
                  : "₦0 (Exempt)"}
              </p>
            </div>

            {/* Compliance Notes */}
            <ul className="mt-5 space-y-2 text-xs text-[#4a3b30]">
              {result.complianceNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#155724] mt-0.5" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-[#8c7a6b]">
              Small company CIT cap: {formatNaira(NIGERIA_SMALL_COMPANY_TURNOVER_CAP)} •
              Advisory estimate based on Nigeria Tax Act 2025; consult a licensed
              Nigerian tax practitioner for formal NRS/SIRS filings.
            </p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
