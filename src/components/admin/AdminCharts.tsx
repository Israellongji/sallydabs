"use client";

import { useMemo } from "react";
import type { FinanceEntry, Order } from "@/types/database";
import { formatNaira } from "@/lib/format";

export function RevenueExpenseChart({ entries }: { entries: FinanceEntry[] }) {
  const months = useMemo(() => {
    const now = new Date();
    const list: Array<{ key: string; label: string; income: number; expense: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-NG", { month: "short" });
      list.push({ key, label, income: 0, expense: 0 });
    }
    for (const e of entries) {
      const key = (e.entry_date || "").slice(0, 7);
      const bucket = list.find((m) => m.key === key);
      if (!bucket) continue;
      if (e.entry_type === "income") bucket.income += Number(e.amount_ngn || 0);
      else bucket.expense += Number(e.amount_ngn || 0);
    }
    return list;
  }, [entries]);

  const maxVal = Math.max(
    10_000,
    ...months.flatMap((m) => [m.income, m.expense])
  );

  return (
    <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif-display text-lg font-bold text-[#1F1610]">
            Income vs Expenses (Last 6 Months)
          </h3>
          <p className="text-xs text-[#645549]">
            Live cashflow tracked from sales &amp; business expenses
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[#155724]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#155724]" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#C87D20]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C87D20]" />
            Expenses
          </span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-6 items-end gap-3 h-56 border-b border-[#f0e7d8] pb-2">
        {months.map((m) => {
          const incH = Math.round((m.income / maxVal) * 100);
          const expH = Math.round((m.expense / maxVal) * 100);
          return (
            <div key={m.key} className="flex h-full flex-col items-center justify-end gap-2">
              <div className="flex w-full flex-1 items-end justify-center gap-1.5">
                <div
                  title={`Income: ${formatNaira(m.income)}`}
                  style={{ height: `${Math.max(incH, m.income > 0 ? 6 : 2)}%` }}
                  className="w-4 sm:w-6 rounded-t-lg bg-[#155724] transition-all hover:opacity-85"
                />
                <div
                  title={`Expenses: ${formatNaira(m.expense)}`}
                  style={{ height: `${Math.max(expH, m.expense > 0 ? 6 : 2)}%` }}
                  className="w-4 sm:w-6 rounded-t-lg bg-[#C87D20] transition-all hover:opacity-85"
                />
              </div>
              <span className="text-[11px] font-semibold text-[#5c4e43]">{m.label}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-xl bg-[#f4f9f4] p-2">
          <span className="text-[#645549] block text-[11px]">6-Mo Income</span>
          <span className="font-bold text-[#155724]">
            {formatNaira(months.reduce((s, m) => s + m.income, 0))}
          </span>
        </div>
        <div className="rounded-xl bg-[#fdf7ec] p-2">
          <span className="text-[#645549] block text-[11px]">6-Mo Expenses</span>
          <span className="font-bold text-[#C87D20]">
            {formatNaira(months.reduce((s, m) => s + m.expense, 0))}
          </span>
        </div>
        <div className="rounded-xl bg-[#f6efe4] p-2">
          <span className="text-[#645549] block text-[11px]">Net Balance</span>
          <span className="font-bold text-[#1F1610]">
            {formatNaira(
              months.reduce((s, m) => s + m.income - m.expense, 0)
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ProductMixChart({ orders }: { orders: Order[] }) {
  const { syrupCount, powderCount, comboCount } = useMemo(() => {
    let syrup = 0;
    let powder = 0;
    let combo = 0;
    for (const o of orders) {
      if (o.status === "cancelled") continue;
      for (const item of o.order_items || []) {
        if (item.category === "syrup") syrup += Number(item.quantity || 0);
        else if (item.category === "powder") powder += Number(item.quantity || 0);
        else combo += Number(item.quantity || 0);
      }
    }
    return { syrupCount: syrup, powderCount: powder, comboCount: combo };
  }, [orders]);

  const total = Math.max(1, syrupCount + powderCount + comboCount);
  const syrupPct = Math.round((syrupCount / total) * 100);
  const powderPct = Math.round((powderCount / total) * 100);
  const comboPct = Math.max(0, 100 - syrupPct - powderPct);

  // SVG Donut circumference
  const r = 52;
  const c = 2 * Math.PI * r;
  const syrupArc = (syrupCount / total) * c;
  const powderArc = (powderCount / total) * c;

  return (
    <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm">
      <h3 className="font-serif-display text-lg font-bold text-[#1F1610]">
        Product Demand Breakdown
      </h3>
      <p className="text-xs text-[#645549]">
        Date Syrup bottles vs Date Powder packs ordered
      </p>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
          <svg className="h-36 w-36 -rotate-90" viewBox="0 0 130 130">
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke="#efe7da"
              strokeWidth="16"
            />
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke="#155724"
              strokeWidth="16"
              strokeDasharray={`${syrupArc} ${c}`}
            />
            <circle
              cx="65"
              cy="65"
              r={r}
              fill="none"
              stroke="#C87D20"
              strokeWidth="16"
              strokeDasharray={`${powderArc} ${c}`}
              strokeDashoffset={-syrupArc}
            />
          </svg>
          <div className="absolute text-center">
            <span className="block text-xl font-bold text-[#1F1610]">
              {syrupCount + powderCount + comboCount}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#645549]">
              Units Sold
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3 w-full">
          <div>
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-[#155724]">Date Syrup Bottles</span>
              <span>
                {syrupCount} ({syrupPct}%)
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#efe7da]">
              <div
                className="h-full rounded-full bg-[#155724]"
                style={{ width: `${syrupPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-[#C87D20]">Date Powder Packs</span>
              <span>
                {powderCount} ({powderPct}%)
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#efe7da]">
              <div
                className="h-full rounded-full bg-[#C87D20]"
                style={{ width: `${powderPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-[#5a4b3f]">Combo Packs</span>
              <span>
                {comboCount} ({comboPct}%)
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#efe7da]">
              <div
                className="h-full rounded-full bg-[#5a4b3f]"
                style={{ width: `${comboPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
