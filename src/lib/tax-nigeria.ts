/**
 * Nigeria Tax Act 2025 (Effective January 1, 2026) Calculation Engine
 *
 * Covers:
 * 1. Sole Proprietorship / Enterprise — Personal Income Tax (PIT) 6-tier progressive bands
 *    - ₦0 – ₦800,000: 0% (Tax-free threshold)
 *    - Next ₦2,200,000 (₦800,001 – ₦3,000,000): 15%
 *    - Next ₦9,000,000 (₦3,000,001 – ₦12,000,000): 18%
 *    - Next ₦13,000,000 (₦12,000,001 – ₦25,000,000): 21%
 *    - Next ₦25,000,000 (₦25,000,001 – ₦50,000,000): 23%
 *    - Above ₦50,000,000: 25%
 *    - Reliefs: Pension contributions + Rent Relief (20% of annual rent, capped at ₦500,000)
 *
 * 2. Registered Company — Companies Income Tax (CIT) + Development Levy
 *    - Small Company Exemption: Gross Turnover <= ₦100,000,000 (fixed assets <= ₦250M) => 0% CIT, 0% Development Levy
 *    - Medium / Large Company (> ₦100,000,000 turnover) => 30% CIT + 4% Development Levy on assessable profit
 *
 * 3. Value Added Tax (VAT)
 *    - Standard Rate: 7.5%
 *    - Small Business Exemption: Annual turnover <= ₦50,000,000 is exempt from mandatory VAT charging/remittance
 *      unless voluntarily registered.
 */

export interface TaxInput {
  entityType: "sole_proprietor" | "company";
  annualGrossRevenue: number;
  deductibleExpenses: number;
  annualRentPaid: number;
  annualPensionPaid: number;
  fixedAssetsUnder250M?: boolean;
  voluntarilyVatRegistered?: boolean;
}

export interface TaxBracketBreakdown {
  label: string;
  rate: number;
  taxableAmount: number;
  taxDue: number;
}

export interface NigeriaTaxResult {
  entityType: "sole_proprietor" | "company";
  grossRevenue: number;
  deductibleExpenses: number;
  assessableProfit: number;
  rentRelief: number;
  pensionRelief: number;
  chargeableIncome: number;
  incomeTaxPayable: number;
  developmentLevy: number;
  totalDirectTax: number;
  effectiveTaxRatePct: number;
  monthlyTaxReserve: number;
  vatRatePct: number;
  vatExemptByTurnover: boolean;
  vatApplicable: boolean;
  estimatedOutputVat: number;
  brackets: TaxBracketBreakdown[];
  complianceNotes: string[];
}

const PIT_BRACKETS: Array<{ label: string; limit: number; rate: number }> = [
  { label: "First ₦800,000 (Tax-Free)", limit: 800_000, rate: 0 },
  { label: "Next ₦2,200,000 (₦800k – ₦3M)", limit: 2_200_000, rate: 0.15 },
  { label: "Next ₦9,000,000 (₦3M – ₦12M)", limit: 9_000_000, rate: 0.18 },
  { label: "Next ₦13,000,000 (₦12M – ₦25M)", limit: 13_000_000, rate: 0.21 },
  { label: "Next ₦25,000,000 (₦25M – ₦50M)", limit: 25_000_000, rate: 0.23 },
  { label: "Above ₦50,000,000", limit: Number.POSITIVE_INFINITY, rate: 0.25 },
];

export const NIGERIA_SMALL_COMPANY_TURNOVER_CAP = 100_000_000;
export const NIGERIA_VAT_EXEMPTION_TURNOVER_CAP = 50_000_000;
export const NIGERIA_VAT_RATE = 0.075;

export function calculateNigeriaTax2026(input: TaxInput): NigeriaTaxResult {
  const grossRevenue = Math.max(0, input.annualGrossRevenue || 0);
  const deductibleExpenses = Math.max(0, input.deductibleExpenses || 0);
  const assessableProfit = Math.max(0, grossRevenue - deductibleExpenses);

  const vatExemptByTurnover = grossRevenue <= NIGERIA_VAT_EXEMPTION_TURNOVER_CAP;
  const vatApplicable = !vatExemptByTurnover || Boolean(input.voluntarilyVatRegistered);
  const estimatedOutputVat = vatApplicable ? grossRevenue * NIGERIA_VAT_RATE : 0;

  const complianceNotes: string[] = [];

  if (input.entityType === "company") {
    const assetsOk = input.fixedAssetsUnder250M !== false;
    const isSmallCompany = grossRevenue <= NIGERIA_SMALL_COMPANY_TURNOVER_CAP && assetsOk;

    if (isSmallCompany) {
      complianceNotes.push(
        "Qualifies for Small Company 0% CIT & 0% Development Levy under Nigeria Tax Act 2025 (annual turnover ≤ ₦100M & fixed assets ≤ ₦250M)."
      );
      complianceNotes.push(
        "Annual tax returns must still be filed with the Nigeria Revenue Service (NRS) even at 0% liability."
      );
    } else {
      complianceNotes.push(
        "Standard Company rate applies under NTA 2025: 30% Companies Income Tax + 4% unified Development Levy on assessable profits."
      );
    }

    if (vatExemptByTurnover && !input.voluntarilyVatRegistered) {
      complianceNotes.push(
        "Exempt from mandatory VAT charging/remittance (annual turnover ≤ ₦50M)."
      );
    } else {
      complianceNotes.push(
        "VAT of 7.5% applies on taxable supplies. Ensure VAT is properly accounted for to keep business expenses tax-deductible."
      );
    }

    const cit = isSmallCompany ? 0 : assessableProfit * 0.3;
    const devLevy = isSmallCompany ? 0 : assessableProfit * 0.04;
    const totalDirectTax = cit + devLevy;

    return {
      entityType: "company",
      grossRevenue,
      deductibleExpenses,
      assessableProfit,
      rentRelief: 0,
      pensionRelief: 0,
      chargeableIncome: assessableProfit,
      incomeTaxPayable: cit,
      developmentLevy: devLevy,
      totalDirectTax,
      effectiveTaxRatePct: grossRevenue > 0 ? (totalDirectTax / grossRevenue) * 100 : 0,
      monthlyTaxReserve: totalDirectTax / 12,
      vatRatePct: 7.5,
      vatExemptByTurnover,
      vatApplicable,
      estimatedOutputVat,
      brackets: isSmallCompany
        ? [
            {
              label: "Small Company CIT (Turnover ≤ ₦100M)",
              rate: 0,
              taxableAmount: assessableProfit,
              taxDue: 0,
            },
          ]
        : [
            {
              label: "Companies Income Tax (CIT)",
              rate: 0.3,
              taxableAmount: assessableProfit,
              taxDue: cit,
            },
            {
              label: "Unified Development Levy (NTA 2025)",
              rate: 0.04,
              taxableAmount: assessableProfit,
              taxDue: devLevy,
            },
          ],
      complianceNotes,
    };
  }

  // Sole Proprietor / Business Name -> Personal Income Tax (PIT)
  const pensionRelief = Math.max(0, input.annualPensionPaid || 0);
  const rentRelief = Math.min(500_000, Math.max(0, (input.annualRentPaid || 0) * 0.2));
  const chargeableIncome = Math.max(0, assessableProfit - pensionRelief - rentRelief);

  let remaining = chargeableIncome;
  let totalPit = 0;
  const brackets: TaxBracketBreakdown[] = [];

  for (const band of PIT_BRACKETS) {
    if (remaining <= 0) {
      brackets.push({ label: band.label, rate: band.rate, taxableAmount: 0, taxDue: 0 });
      continue;
    }
    const slice = Math.min(remaining, band.limit);
    const taxDue = slice * band.rate;
    totalPit += taxDue;
    remaining -= slice;
    brackets.push({
      label: band.label,
      rate: band.rate,
      taxableAmount: slice,
      taxDue,
    });
  }

  complianceNotes.push(
    "Assessed under Nigeria Tax Act 2025 progressive Personal Income Tax bands (first ₦800,000 annual chargeable income is 0% tax-free)."
  );
  if (rentRelief > 0) {
    complianceNotes.push(
      `Includes ₦${rentRelief.toLocaleString("en-NG")} Rent Relief (20% of annual rent, capped at ₦500,000).`
    );
  }
  if (vatExemptByTurnover && !input.voluntarilyVatRegistered) {
    complianceNotes.push(
      "Turnover is ≤ ₦50M: exempt from mandatory 7.5% VAT charging/remittance under the 2026 threshold."
    );
  } else {
    complianceNotes.push("7.5% VAT applies on taxable supplies.");
  }

  return {
    entityType: "sole_proprietor",
    grossRevenue,
    deductibleExpenses,
    assessableProfit,
    rentRelief,
    pensionRelief,
    chargeableIncome,
    incomeTaxPayable: totalPit,
    developmentLevy: 0,
    totalDirectTax: totalPit,
    effectiveTaxRatePct: grossRevenue > 0 ? (totalPit / grossRevenue) * 100 : 0,
    monthlyTaxReserve: totalPit / 12,
    vatRatePct: 7.5,
    vatExemptByTurnover,
    vatApplicable,
    estimatedOutputVat,
    brackets,
    complianceNotes,
  };
}
