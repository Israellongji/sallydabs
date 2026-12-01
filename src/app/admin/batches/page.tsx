"use client";

import { useEffect, useMemo, useState } from "react";
import { Package, Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  computeSalesAndBatchPeriods,
  DEMO_BATCHES,
  DEMO_ORDERS,
} from "@/lib/admin-data";
import { DEFAULT_PRODUCTS } from "@/lib/defaults";
import { formatDateShort, formatNaira, generateCode } from "@/lib/format";
import type { Order, Product, ProductionBatch } from "@/types/database";

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<ProductionBatch[]>(() =>
    isSupabaseConfigured() ? [] : DEMO_BATCHES
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    isSupabaseConfigured() ? [] : DEMO_ORDERS
  );
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);

  const [selectedProductId, setSelectedProductId] = useState<string>(
    DEFAULT_PRODUCTS[0].id
  );
  const [batchCode, setBatchCode] = useState(() => generateCode("BATCH"));
  const [qtyMade, setQtyMade] = useState(50);
  const [unitCost, setUnitCost] = useState(2100);
  const [prodDate, setProdDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [bestBefore, setBestBefore] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    Promise.all([
      supabase
        .from("production_batches")
        .select("*")
        .order("production_date", { ascending: false }),
      supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false }),
      supabase.from("products").select("*").order("sort_order", { ascending: true }),
    ]).then(([bRes, oRes, pRes]) => {
      setBatches((bRes.data as ProductionBatch[]) || []);
      setOrders((oRes.data as Order[]) || []);
      if (pRes.data && pRes.data.length > 0) {
        const list = pRes.data as Product[];
        setProducts(list);
        setSelectedProductId(list[0].id);
        setUnitCost(Number(list[0].cost_ngn || 0));
      }
    });
  }, []);

  const periodStats = useMemo(
    () => computeSalesAndBatchPeriods(orders, batches),
    [orders, batches]
  );

  const stockBalance = useMemo(() => {
    let syrupMade = 0;
    let syrupSold = 0;
    let powderMade = 0;
    let powderSold = 0;

    for (const b of batches) {
      if (b.category === "syrup") syrupMade += Number(b.quantity_made || 0);
      else if (b.category === "powder") powderMade += Number(b.quantity_made || 0);
      else {
        syrupMade += Number(b.quantity_made || 0);
        powderMade += Number(b.quantity_made || 0);
      }
    }

    for (const o of orders) {
      if (o.status === "cancelled") continue;
      for (const item of o.order_items || []) {
        if (item.category === "syrup") syrupSold += Number(item.quantity || 0);
        else if (item.category === "powder") powderSold += Number(item.quantity || 0);
        else {
          syrupSold += Number(item.quantity || 0);
          powderSold += Number(item.quantity || 0);
        }
      }
    }

    return {
      syrupMade,
      syrupSold,
      syrupRemaining: syrupMade - syrupSold,
      powderMade,
      powderSold,
      powderRemaining: powderMade - powderSold,
    };
  }, [batches, orders]);

  async function handleAddBatch(e: React.FormEvent) {
    e.preventDefault();
    const product = products.find((p) => p.id === selectedProductId) || products[0];
    setSaving(true);
    try {
      const payload = {
        batch_code: batchCode.trim() || generateCode("BATCH"),
        product_id: product.id.startsWith("prod-") ? null : product.id,
        product_name: product.name,
        category: product.category,
        quantity_made: Math.max(1, Number(qtyMade)),
        unit_cost_ngn: Math.max(0, Number(unitCost)),
        production_date: prodDate,
        best_before_date: bestBefore || null,
        notes,
      };

      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        const { data } = await supabase
          .from("production_batches")
          .insert(payload)
          .select("*")
          .single();
        if (data) {
          setBatches((prev) => [data as ProductionBatch, ...prev]);
        }
      } else {
        setBatches((prev) => [
          {
            ...payload,
            id: `demo-b-${Date.now()}`,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }

      setBatchCode(generateCode("BATCH"));
      setNotes("");
    } finally {
      setSaving(false);
    }
  }

  async function deleteBatch(id: string) {
    if (!confirm("Delete this batch record?")) return;
    setBatches((prev) => prev.filter((b) => b.id !== id));
    const supabase = createBrowserSupabaseClient();
    if (supabase && !id.startsWith("demo-")) {
      await supabase.from("production_batches").delete().eq("id", id);
    }
  }

  return (
    <AdminShell
      title="Production Batches & Sales Count"
      subtitle="Track bottles & powder packs made in each batch and sold per day, week, month, and year"
    >
      {/* Stock Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
            Syrup Bottles Made (All-Time)
          </p>
          <p className="mt-2 text-3xl font-bold text-[#155724]">
            {stockBalance.syrupMade}
          </p>
          <p className="mt-1 text-xs text-[#645549]">
            Sold: <strong>{stockBalance.syrupSold}</strong>
          </p>
        </div>

        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
            Est. Syrup Bottles In Stock
          </p>
          <p className="mt-2 text-3xl font-bold text-[#1F1610]">
            {stockBalance.syrupRemaining}
          </p>
          <p className="mt-1 text-xs text-[#155724]">Made minus orders sold</p>
        </div>

        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
            Powder Packs Made (All-Time)
          </p>
          <p className="mt-2 text-3xl font-bold text-[#C87D20]">
            {stockBalance.powderMade}
          </p>
          <p className="mt-1 text-xs text-[#645549]">
            Sold: <strong>{stockBalance.powderSold}</strong>
          </p>
        </div>

        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#645549]">
            Est. Powder Packs In Stock
          </p>
          <p className="mt-2 text-3xl font-bold text-[#1F1610]">
            {stockBalance.powderRemaining}
          </p>
          <p className="mt-1 text-xs text-[#C87D20]">Made minus orders sold</p>
        </div>
      </div>

      {/* Period Table */}
      <div className="mt-6 rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm">
        <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
          Day / Week / Month / Year Production &amp; Sales Tracker
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#efe7da] text-xs uppercase text-[#645549]">
                <th className="py-3 pr-4">Timeframe</th>
                <th className="py-3 px-4">Syrup Made</th>
                <th className="py-3 px-4">Syrup Sold</th>
                <th className="py-3 px-4">Powder Made</th>
                <th className="py-3 px-4">Powder Sold</th>
                <th className="py-3 pl-4 text-right">Sales Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f5efe4]">
              {periodStats.map((row) => (
                <tr key={row.label}>
                  <td className="py-3 pr-4 font-semibold">{row.label}</td>
                  <td className="py-3 px-4 text-[#155724] font-semibold">
                    {row.syrupMade} bottles
                  </td>
                  <td className="py-3 px-4 font-bold">{row.syrupSold} bottles</td>
                  <td className="py-3 px-4 text-[#9A5E14] font-semibold">
                    {row.powderMade} packs
                  </td>
                  <td className="py-3 px-4 font-bold">{row.powderSold} packs</td>
                  <td className="py-3 pl-4 text-right font-bold text-[#155724]">
                    {formatNaira(row.revenueNgn)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleAddBatch}
          className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-5 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-[#155724]" />
            <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
              Record Production Batch
            </h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              Product
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => {
                setSelectedProductId(e.target.value);
                const p = products.find((x) => x.id === e.target.value);
                if (p) setUnitCost(Number(p.cost_ngn || 0));
              }}
              className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2.5 text-sm"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.unit_label})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Batch Code
              </label>
              <input
                type="text"
                required
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Bottles / Packs Made
              </label>
              <input
                type="number"
                required
                min={1}
                value={qtyMade}
                onChange={(e) => setQtyMade(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Unit Cost (₦)
              </label>
              <input
                type="number"
                min={0}
                value={unitCost}
                onChange={(e) => setUnitCost(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Prod. Date
              </label>
              <input
                type="date"
                required
                value={prodDate}
                onChange={(e) => setProdDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Best Before
              </label>
              <input
                type="date"
                value={bestBefore}
                onChange={(e) => setBestBefore(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              Batch Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Kano Dabino batch, tamper-sealed"
              className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#155724] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0e3d19]"
          >
            <Plus className="h-4 w-4" />
            Save Production Batch
          </button>
        </form>

        {/* Batch List */}
        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
            Batch History
          </h2>
          <div className="mt-4 space-y-3">
            {batches.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f2eadc] bg-[#FDFBF7] p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#155724]">
                      {b.batch_code}
                    </span>
                    <span className="rounded-full bg-[#C87D20]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#9A5E14]">
                      {b.category}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#1F1610]">
                    {b.product_name}
                  </p>
                  <p className="text-xs text-[#645549]">
                    Produced: {formatDateShort(b.production_date)}
                    {b.best_before_date
                      ? ` • Best Before: ${formatDateShort(b.best_before_date)}`
                      : ""}
                    {b.notes ? ` • ${b.notes}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-lg font-bold text-[#155724]">
                      {b.quantity_made} units
                    </p>
                    <p className="text-[11px] text-[#645549]">
                      Cost: {formatNaira(b.unit_cost_ngn)}/unit
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBatch(b.id)}
                    className="rounded-full p-1.5 text-[#8c7a6b] hover:bg-red-50 hover:text-red-600"
                    aria-label="Delete batch"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
