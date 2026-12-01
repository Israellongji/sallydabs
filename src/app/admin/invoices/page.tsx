"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Receipt,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { DEMO_INVOICES } from "@/lib/admin-data";
import { DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from "@/lib/defaults";
import { downloadInvoiceOrReceiptPdf } from "@/lib/export-pdf";
import { formatDateShort, formatNaira, generateCode } from "@/lib/format";
import { NIGERIA_VAT_RATE } from "@/lib/tax-nigeria";
import type {
  BusinessSettings,
  Invoice,
  InvoiceLineItem,
  Product,
} from "@/types/database";

export default function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(() =>
    isSupabaseConfigured() ? [] : DEMO_INVOICES
  );
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      description: DEFAULT_PRODUCTS[0].name,
      quantity: 1,
      unit_price: DEFAULT_PRODUCTS[0].price_ngn,
      total: DEFAULT_PRODUCTS[0].price_ngn,
    },
  ]);
  const [discount, setDiscount] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [applyVat, setApplyVat] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState(
    "Thank you for choosing SallyDabs — 100% Pure Organic Date Syrup & Date Powder."
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    Promise.all([
      supabase
        .from("invoices")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("products").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("business_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle(),
    ]).then(([iRes, pRes, sRes]) => {
      setInvoices((iRes.data as Invoice[]) || []);
      if (pRes.data && pRes.data.length > 0) setProducts(pRes.data as Product[]);
      if (sRes.data) setSettings(sRes.data as BusinessSettings);
    });
  }, []);

  const subtotal = items.reduce((s, i) => s + Number(i.total || 0), 0);
  const taxableBase = Math.max(0, subtotal - discount + deliveryFee);
  const vatAmount = applyVat ? Math.round(taxableBase * NIGERIA_VAT_RATE) : 0;
  const grandTotal = taxableBase + vatAmount;

  function updateItem(idx: number, patch: Partial<InvoiceLineItem>) {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        next.total = Number(next.quantity || 0) * Number(next.unit_price || 0);
        return next;
      })
    );
  }

  function addLineFromProduct(productId: string) {
    const p = products.find((x) => x.id === productId);
    if (!p) return;
    setItems((prev) => [
      ...prev,
      {
        description: `${p.name} (${p.unit_label})`,
        quantity: 1,
        unit_price: Number(p.price_ngn),
        total: Number(p.price_ngn),
      },
    ]);
  }

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || items.length === 0) return;

    setSaving(true);
    try {
      const invNumber = generateCode("INV");
      const payload = {
        invoice_number: invNumber,
        receipt_number: null,
        order_id: null,
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        customer_phone: customerPhone.trim(),
        customer_address: customerAddress.trim(),
        items,
        subtotal_ngn: subtotal,
        discount_ngn: discount,
        delivery_fee_ngn: deliveryFee,
        apply_vat: applyVat,
        vat_rate: NIGERIA_VAT_RATE,
        vat_ngn: vatAmount,
        total_ngn: grandTotal,
        status: "sent" as const,
        payment_method: paymentMethod,
        issue_date: new Date().toISOString().slice(0, 10),
        due_date: dueDate || null,
        paid_at: null,
        notes,
      };

      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        const { data } = await supabase
          .from("invoices")
          .insert(payload)
          .select("*")
          .single();
        if (data) setInvoices((prev) => [data as Invoice, ...prev]);
      } else {
        setInvoices((prev) => [
          {
            ...payload,
            id: `demo-inv-${Date.now()}`,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }

      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setCustomerAddress("");
      setDiscount(0);
      setDeliveryFee(0);
    } finally {
      setSaving(false);
    }
  }

  async function markInvoicePaidAndGenerateReceipt(inv: Invoice) {
    const receiptNum =
      inv.receipt_number || `RCP-${inv.invoice_number.replace(/^INV-/, "")}`;
    const paidAt = new Date().toISOString();

    setInvoices((prev) =>
      prev.map((x) =>
        x.id === inv.id
          ? { ...x, status: "paid", receipt_number: receiptNum, paid_at: paidAt }
          : x
      )
    );

    const supabase = createBrowserSupabaseClient();
    if (supabase && !inv.id.startsWith("demo-")) {
      await supabase
        .from("invoices")
        .update({
          status: "paid",
          receipt_number: receiptNum,
          paid_at: paidAt,
        })
        .eq("id", inv.id);

      const { data: existingFin } = await supabase
        .from("finances")
        .select("id")
        .eq("invoice_id", inv.id)
        .maybeSingle();

      if (!existingFin) {
        await supabase.from("finances").insert({
          entry_type: "income",
          category: "Invoice Payment",
          description: `Invoice ${inv.invoice_number} — ${inv.customer_name}`,
          amount_ngn: inv.total_ngn,
          entry_date: new Date().toISOString().slice(0, 10),
          reference: receiptNum,
          vat_included: inv.apply_vat,
          tax_deductible: false,
          invoice_id: inv.id,
        });
      }
    }
  }

  async function deleteInvoice(id: string) {
    if (!confirm("Delete this invoice?")) return;
    setInvoices((prev) => prev.filter((i) => i.id !== id));
    const supabase = createBrowserSupabaseClient();
    if (supabase && !id.startsWith("demo-")) {
      await supabase.from("invoices").delete().eq("id", id);
    }
  }

  return (
    <AdminShell
      title="Branded Invoices & Receipts"
      subtitle="Generate logo-branded PDF invoices and official PAID receipts for SallyDabs customers"
    >
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Invoice Builder */}
        <form
          onSubmit={handleCreateInvoice}
          className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm xl:col-span-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#f2eadc] pb-4">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-[#e3d4be]">
                <Image
                  src="/images/logo.jpg"
                  alt="SallyDabs Logo"
                  fill
                  className="object-contain"
                  sizes="40px"
                />
              </div>
              <div>
                <h2 className="font-serif-display text-lg font-bold text-[#155724]">
                  New Branded Invoice
                </h2>
                <p className="text-[11px] text-[#645549]">
                  Includes SallyDabs logo &amp; bank details on PDF
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Customer / Business Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Abuja Organic Mart"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Phone Number
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0803 000 0000"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Email Address
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="customer@email.com"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Delivery / Billing Address
              </label>
              <input
                type="text"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Street, City, State"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="rounded-2xl border border-[#efe7da] bg-[#FDFBF7] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#155724]">
                Line Items
              </span>
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) addLineFromProduct(e.target.value);
                }}
                className="rounded-full border border-[#dfd2be] bg-white px-3 py-1 text-xs font-semibold"
              >
                <option value="">+ Quick-add Product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatNaira(p.price_ngn)})
                  </option>
                ))}
              </select>
            </div>

            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  required
                  value={item.description}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  placeholder="Item description"
                  className="col-span-6 rounded-lg border border-[#dfd2be] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(idx, { quantity: Number(e.target.value) })
                  }
                  className="col-span-2 rounded-lg border border-[#dfd2be] bg-white px-2 py-1.5 text-xs text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={item.unit_price}
                  onChange={(e) =>
                    updateItem(idx, { unit_price: Number(e.target.value) })
                  }
                  className="col-span-3 rounded-lg border border-[#dfd2be] bg-white px-2 py-1.5 text-xs text-right"
                />
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="col-span-1 flex justify-center text-[#8c7a6b] hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setItems((prev) => [
                  ...prev,
                  { description: "", quantity: 1, unit_price: 0, total: 0 },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#155724] hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Custom Line Item
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Discount (₦)
              </label>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Delivery Fee (₦)
              </label>
              <input
                type="number"
                min={0}
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f4f9f4] px-4 py-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#155724]">
              <input
                type="checkbox"
                checked={applyVat}
                onChange={(e) => setApplyVat(e.target.checked)}
                className="h-4 w-4 accent-[#155724]"
              />
              Apply Nigeria 7.5% VAT (optional for turnover ≤ ₦50M)
            </label>
            <div className="text-right">
              <span className="text-xs text-[#645549]">Invoice Total: </span>
              <span className="text-lg font-bold text-[#155724]">
                {formatNaira(grandTotal)}
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              >
                <option>Bank Transfer</option>
                <option>Cash</option>
                <option>POS / Card</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Invoice Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#155724] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0e3d19]"
          >
            <FileText className="h-4 w-4" />
            Save &amp; Issue Invoice
          </button>
        </form>

        {/* Invoices & Receipts List */}
        <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm xl:col-span-6">
          <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
            Issued Invoices &amp; Receipts ({invoices.length})
          </h2>
          <p className="text-xs text-[#645549]">
            Download branded PDFs with your logo or convert paid invoices into official
            receipts
          </p>

          <div className="mt-5 space-y-4">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="rounded-2xl border border-[#efe7da] bg-[#FDFBF7] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#155724]">
                        {inv.invoice_number}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          inv.status === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {inv.status}
                      </span>
                      {inv.receipt_number && (
                        <span className="font-mono text-[11px] font-semibold text-[#C87D20]">
                          • {inv.receipt_number}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#1F1610]">
                      {inv.customer_name}
                    </p>
                    <p className="text-xs text-[#645549]">
                      Issued {formatDateShort(inv.issue_date)} •{" "}
                      {(inv.items || []).length} item(s)
                    </p>
                  </div>

                  <p className="text-lg font-bold text-[#155724]">
                    {formatNaira(inv.total_ngn)}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#efe7da] pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      downloadInvoiceOrReceiptPdf(inv, settings, "invoice")
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#dfd2be] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F1610] hover:bg-[#f6efe4]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#155724]" />
                    Invoice PDF
                  </button>

                  {inv.status === "paid" ? (
                    <button
                      type="button"
                      onClick={() =>
                        downloadInvoiceOrReceiptPdf(inv, settings, "receipt")
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#155724] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0e3d19]"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      Download Receipt PDF
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markInvoicePaidAndGenerateReceipt(inv)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#C87D20] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#a96617]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Paid &amp; Issue Receipt
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteInvoice(inv.id)}
                    aria-label="Delete invoice"
                    className="ml-auto rounded-full p-1.5 text-[#8c7a6b] hover:bg-red-50 hover:text-red-600"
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
