# SallyDabs (Nature's Foods) — Storefront & Business Command Center

100% Pure Organic Date Syrup & Date Powder (*Dabino*) web application, PWA, and business operations suite built for **Salome Best (Sally)**.

## Features

### Public Storefront (`/`)
- **Modern Organic Brand Experience**: Built with Next.js App Router, Tailwind CSS, and bespoke editorial imagery alongside SallyDabs' authentic bottle/pouch photos.
- **Interactive Order Builder (`/order`)**: Customers can order Date Syrup (500g Glass Jars, 100ml Squeeze Bottles), Organic Dates Powder (500g Stand-Up Pouches), or Combo Packs in exact bottle/pack quantities.
- **About & CEO Story (`/about`)**: Tells the origin of **SallyDabs** (*Sally* + *Dabino*) and spotlights CEO **Salome Best**.
- **Dynamic Gallery (`/gallery`) & News (`/news`)**: Managed directly from the Admin CMS.
- **SEO & WhatsApp Preview Ready**: Branded favicon in the browser tab, 1200×630 Open Graph WhatsApp preview card (`/images/og-whatsapp.jpg`), `robots.txt`, `sitemap.xml`, and JSON-LD structured data.
- **Instant Order Emails (Resend)**: Sends formatted HTML order notifications to Salome and confirmation receipts to customers.

### Admin Dashboard (`/admin`)
- **Analytics & Overview**: Live Revenue vs Expenses chart, Syrup vs Powder demand chart, and Day / Week / Month / Year sales & production breakdown.
- **Orders Management (`/admin/orders`)**: Update order status, mark paid (auto-logs income), WhatsApp quick-chat, and 1-click invoice creation.
- **Production Batches (`/admin/batches`)**: Track bottles and powder packs made per batch alongside daily, weekly, monthly, and yearly sales and estimated stock remaining.
- **Branded Invoices & Receipts (`/admin/invoices`)**: Create invoices with the SallyDabs logo, optional 7.5% VAT, bank details, PDF download, and 1-click Official `PAID IN FULL` Receipt PDF generation.
- **Finances (`/admin/finances`)**: Track Income and Expenses with category/period filters and **CSV & PDF export**.
- **Nigeria Tax Calculator (`/admin/tax`)**: Built for the **Nigeria Tax Act 2025 (effective Jan 1, 2026)** — supports both Sole Proprietor (6-tier PIT bands with ₦800k tax-free threshold + Rent/Pension reliefs) and Registered Company (0% Small Company CIT/Development Levy exemption ≤ ₦100M turnover, or 30% CIT + 4% Development Levy), plus 7.5% VAT (₦50M exemption threshold).
- **PWA + In-App & Push Notifications**: Installable on Windows/Mac PCs and mobile devices, with live Supabase Realtime order alerts and Web Push desktop notifications.

---

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Supabase**
   - Create a project at [supabase.com](https://supabase.com).
   - Open **SQL Editor** and run the full script in [`supabase/schema.sql`](supabase/schema.sql).
   - In **Authentication > Users**, create an admin account for Salome Best.

3. **Generate Web Push VAPID Keys**
   ```bash
   npx web-push generate-vapid-keys
   ```

4. **Configure Environment Variables**
   Copy `.env.example` to `.env.local` and fill in your keys:
   ```bash
   cp .env.example .env.local
   ```
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL`
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
   - `NEXT_PUBLIC_SITE_URL` (set to your live domain e.g. `https://sallydabs.com` so WhatsApp previews load the OG image)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` (e.g. `2348031234567`)

5. **Run Locally**
   ```bash
   npm run dev
   ```
