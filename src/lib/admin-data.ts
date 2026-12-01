"use client";

import type {
  FinanceEntry,
  Invoice,
  Order,
  ProductionBatch,
} from "@/types/database";

export interface PeriodSalesStats {
  label: string;
  syrupSold: number;
  powderSold: number;
  comboSold: number;
  syrupMade: number;
  powderMade: number;
  revenueNgn: number;
}

export function computeSalesAndBatchPeriods(
  orders: Order[],
  batches: ProductionBatch[]
): PeriodSalesStats[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfToday.getDate() - 6); // rolling 7 days
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const periods = [
    { label: "Today (Day)", since: startOfToday },
    { label: "This Week (7d)", since: startOfWeek },
    { label: "This Month", since: startOfMonth },
    { label: "This Year", since: startOfYear },
  ];

  return periods.map(({ label, since }) => {
    let syrupSold = 0;
    let powderSold = 0;
    let comboSold = 0;
    let revenueNgn = 0;

    for (const order of orders) {
      if (order.status === "cancelled") continue;
      const d = new Date(order.created_at);
      if (d < since) continue;
      revenueNgn += Number(order.total_ngn || 0);
      for (const item of order.order_items || []) {
        if (item.category === "syrup") syrupSold += Number(item.quantity || 0);
        else if (item.category === "powder") powderSold += Number(item.quantity || 0);
        else if (item.category === "bundle") {
          comboSold += Number(item.quantity || 0);
          syrupSold += Number(item.quantity || 0);
          powderSold += Number(item.quantity || 0);
        }
      }
    }

    let syrupMade = 0;
    let powderMade = 0;
    for (const b of batches) {
      const d = new Date(b.production_date);
      if (d < since) continue;
      if (b.category === "syrup") syrupMade += Number(b.quantity_made || 0);
      else if (b.category === "powder") powderMade += Number(b.quantity_made || 0);
      else if (b.category === "bundle") {
        syrupMade += Number(b.quantity_made || 0);
        powderMade += Number(b.quantity_made || 0);
      }
    }

    return {
      label,
      syrupSold,
      powderSold,
      comboSold,
      syrupMade,
      powderMade,
      revenueNgn,
    };
  });
}

// Sample preview records used ONLY when Supabase is not configured yet
export const DEMO_ORDERS: Order[] = [
  {
    id: "demo-ord-1",
    order_number: "SD-20261201-1042",
    customer_name: "Adaeze Nwosu",
    customer_email: "adaeze@example.com",
    customer_phone: "0803 555 0192",
    delivery_address: "14 Admiralty Way, Lekki Phase 1",
    city: "Lagos",
    state: "Lagos",
    notes: "Please deliver before 4pm",
    status: "delivered",
    payment_status: "paid",
    subtotal_ngn: 17000,
    delivery_fee_ngn: 0,
    total_ngn: 17000,
    created_at: new Date().toISOString(),
    order_items: [
      {
        product_id: null,
        product_name: "Nature's Pure Date Syrup — Classic Glass Jar",
        category: "syrup",
        unit_label: "500g Glass Jar (Bottle)",
        quantity: 2,
        unit_price_ngn: 4500,
        line_total_ngn: 9000,
      },
      {
        product_id: null,
        product_name: "Nature's Certified Organic Dates Powder (Dabino)",
        category: "powder",
        unit_label: "500g Stand-Up Pouch (Pack)",
        quantity: 2,
        unit_price_ngn: 4000,
        line_total_ngn: 8000,
      },
    ],
  },
  {
    id: "demo-ord-2",
    order_number: "SD-20261129-3318",
    customer_name: "Musa Ibrahim",
    customer_email: "musa@example.com",
    customer_phone: "0809 222 8841",
    delivery_address: "Plot 28 Aminu Kano Crescent, Wuse II",
    city: "Abuja",
    state: "FCT - Abuja",
    notes: "",
    status: "pending",
    payment_status: "unpaid",
    subtotal_ngn: 12600,
    delivery_fee_ngn: 0,
    total_ngn: 12600,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    order_items: [
      {
        product_id: null,
        product_name: "Nature's Pure Date Syrup — Travel Squeeze Bottle",
        category: "syrup",
        unit_label: "100ml Squeeze Bottle",
        quantity: 7,
        unit_price_ngn: 1800,
        line_total_ngn: 12600,
      },
    ],
  },
];

export const DEMO_BATCHES: ProductionBatch[] = [
  {
    id: "demo-b-1",
    batch_code: "BATCH-SYR-2612",
    product_id: null,
    product_name: "Nature's Pure Date Syrup — Classic Glass Jar",
    category: "syrup",
    quantity_made: 60,
    unit_cost_ngn: 2100,
    production_date: new Date().toISOString().slice(0, 10),
    best_before_date: "2027-06-01",
    notes: "Fresh Dabino batch from Kano harvest",
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-b-2",
    batch_code: "BATCH-PWD-2611",
    product_id: null,
    product_name: "Nature's Certified Organic Dates Powder (Dabino)",
    category: "powder",
    quantity_made: 45,
    unit_cost_ngn: 1800,
    production_date: new Date(Date.now() - 86400000 * 3).toISOString().slice(0, 10),
    best_before_date: "2027-09-01",
    notes: "Fine milled dehydrated dates",
    created_at: new Date().toISOString(),
  },
];

export const DEMO_FINANCES: FinanceEntry[] = [
  {
    id: "demo-fin-1",
    entry_type: "income",
    category: "Syrup & Powder Sales",
    description: "Order #SD-20261201-1042 — Adaeze Nwosu",
    amount_ngn: 17000,
    entry_date: new Date().toISOString().slice(0, 10),
    reference: "SD-20261201-1042",
    vat_included: false,
    tax_deductible: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-fin-2",
    entry_type: "income",
    category: "Wholesale Stockist",
    description: "Abuja Organic Mart Restock (25 Jars + 15 Powder Packs)",
    amount_ngn: 172500,
    entry_date: new Date(Date.now() - 86400000 * 10).toISOString().slice(0, 10),
    reference: "INV-20261121-9011",
    vat_included: false,
    tax_deductible: false,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-fin-3",
    entry_type: "expense",
    category: "Raw Dates (Dabino)",
    description: "2 Bags Grade-A Dried Dabino Dates",
    amount_ngn: 68000,
    entry_date: new Date(Date.now() - 86400000 * 12).toISOString().slice(0, 10),
    reference: "EXP-RAW-01",
    vat_included: false,
    tax_deductible: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-fin-4",
    entry_type: "expense",
    category: "Packaging & Labels",
    description: "Glass Jars, Tamper Seals & Green Stand-Up Pouches",
    amount_ngn: 42000,
    entry_date: new Date(Date.now() - 86400000 * 8).toISOString().slice(0, 10),
    reference: "EXP-PKG-02",
    vat_included: false,
    tax_deductible: true,
    created_at: new Date().toISOString(),
  },
];

export const DEMO_INVOICES: Invoice[] = [
  {
    id: "demo-inv-1",
    invoice_number: "INV-20261121-9011",
    receipt_number: "RCP-20261121-9011",
    order_id: null,
    customer_name: "Abuja Organic Mart",
    customer_email: "orders@abujaorganic.ng",
    customer_phone: "0802 444 7711",
    customer_address: "18 Gana Street, Maitama, Abuja",
    items: [
      {
        description: "Nature's Pure Date Syrup — 500g Glass Jar",
        quantity: 25,
        unit_price: 4500,
        total: 112500,
      },
      {
        description: "Nature's Certified Organic Dates Powder — 500g Pouch",
        quantity: 15,
        unit_price: 4000,
        total: 60000,
      },
    ],
    subtotal_ngn: 172500,
    discount_ngn: 0,
    delivery_fee_ngn: 0,
    apply_vat: false,
    vat_rate: 0.075,
    vat_ngn: 0,
    total_ngn: 172500,
    status: "paid",
    payment_method: "Bank Transfer",
    issue_date: new Date(Date.now() - 86400000 * 10).toISOString().slice(0, 10),
    due_date: new Date(Date.now() - 86400000 * 3).toISOString().slice(0, 10),
    paid_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    notes: "Wholesale batch order — thank you for partnering with SallyDabs.",
    created_at: new Date().toISOString(),
  },
];
