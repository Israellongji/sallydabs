export type ProductCategory = "syrup" | "powder" | "bundle";
export type OrderStatus = "pending" | "confirmed" | "processing" | "delivered" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "partial";
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";
export type FinanceEntryType = "income" | "expense";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  unit_label: string;
  description: string;
  price_ngn: number;
  cost_ngn: number;
  image_url: string;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string | null;
  product_name: string;
  category: ProductCategory;
  unit_label: string;
  quantity: number;
  unit_price_ngn: number;
  line_total_ngn: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  city: string;
  state: string;
  notes: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal_ngn: number;
  delivery_fee_ngn: number;
  total_ngn: number;
  created_at: string;
  updated_at?: string;
  order_items?: OrderItem[];
}

export interface ProductionBatch {
  id: string;
  batch_code: string;
  product_id: string | null;
  product_name: string;
  category: ProductCategory;
  quantity_made: number;
  unit_cost_ngn: number;
  production_date: string;
  best_before_date: string | null;
  notes: string;
  created_at: string;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  receipt_number: string | null;
  order_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  items: InvoiceLineItem[];
  subtotal_ngn: number;
  discount_ngn: number;
  delivery_fee_ngn: number;
  apply_vat: boolean;
  vat_rate: number;
  vat_ngn: number;
  total_ngn: number;
  status: InvoiceStatus;
  payment_method: string;
  issue_date: string;
  due_date: string | null;
  paid_at: string | null;
  notes: string;
  created_at: string;
}

export interface FinanceEntry {
  id: string;
  entry_type: FinanceEntryType;
  category: string;
  description: string;
  amount_ngn: number;
  entry_date: string;
  reference: string;
  vat_included: boolean;
  tax_deductible: boolean;
  order_id?: string | null;
  invoice_id?: string | null;
  created_at: string;
}

export interface NewsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string;
  published: boolean;
  published_at: string;
  created_at?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  image_url: string;
  sort_order: number;
  is_visible: boolean;
  created_at?: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: "order" | "batch" | "finance" | "system";
  link: string;
  is_read: boolean;
  created_at: string;
}

export interface BusinessSettings {
  id: string;
  business_name: string;
  ceo_name: string;
  ceo_bio: string;
  ceo_image_url: string;
  bank_name: string;
  account_name: string;
  account_number: string;
  tin_number: string;
  entity_type: "sole_proprietor" | "company";
  annual_rent_ngn: number;
  annual_pension_ngn: number;
  vat_registered: boolean;
}
