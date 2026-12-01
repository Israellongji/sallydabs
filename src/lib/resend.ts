import { Resend } from "resend";
import { formatNaira } from "./format";
import type { OrderItem } from "@/types/database";

interface OrderEmailPayload {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  state: string;
  notes: string;
  items: OrderItem[];
  totalNgn: number;
}

export async function sendOrderNotificationEmails(payload: OrderEmailPayload) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  const resend = new Resend(apiKey);
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "SallyDabs Orders <onboarding@resend.dev>";
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sallydabs.com";

  const itemsRows = payload.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #efe7da;">
          <strong>${escapeHtml(item.product_name)}</strong><br/>
          <span style="color:#6b5c4d;font-size:12px;">${escapeHtml(item.unit_label)}</span>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #efe7da;text-align:center;">${item.quantity}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #efe7da;text-align:right;">${formatNaira(item.unit_price_ngn)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #efe7da;text-align:right;font-weight:600;">${formatNaira(item.line_total_ngn)}</td>
      </tr>`
    )
    .join("");

  const html = `
  <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#fdfbf7;padding:24px;color:#1f1610;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #eadfce;">
      <div style="background:#155724;color:#ffffff;padding:24px 28px;">
        <h1 style="margin:0;font-size:22px;">New SallyDabs Order Received</h1>
        <p style="margin:6px 0 0;opacity:0.9;font-size:14px;">Order #${escapeHtml(payload.orderNumber)}</p>
      </div>
      <div style="padding:24px 28px;">
        <h2 style="margin:0 0 12px;font-size:16px;color:#155724;">Customer & Delivery Details</h2>
        <p style="margin:4px 0;font-size:14px;"><strong>Name:</strong> ${escapeHtml(payload.customerName)}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Phone / WhatsApp:</strong> ${escapeHtml(payload.customerPhone)}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Email:</strong> ${escapeHtml(payload.customerEmail)}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Address:</strong> ${escapeHtml(payload.deliveryAddress)}${payload.city ? `, ${escapeHtml(payload.city)}` : ""}${payload.state ? `, ${escapeHtml(payload.state)}` : ""}</p>
        ${payload.notes ? `<p style="margin:8px 0 0;font-size:14px;background:#fdf7ec;padding:10px 12px;border-radius:8px;"><strong>Notes:</strong> ${escapeHtml(payload.notes)}</p>` : ""}

        <h2 style="margin:24px 0 12px;font-size:16px;color:#155724;">Order Summary</h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr style="background:#f8f3ea;text-align:left;">
              <th style="padding:10px 12px;">Item</th>
              <th style="padding:10px 12px;text-align:center;">Qty</th>
              <th style="padding:10px 12px;text-align:right;">Unit</th>
              <th style="padding:10px 12px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <div style="margin-top:16px;padding:14px 16px;background:#f4f9f4;border-radius:10px;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:600;color:#155724;">Estimated Order Total: </span>
          <strong style="font-size:18px;color:#155724;">${formatNaira(payload.totalNgn)}</strong>
        </div>

        <div style="margin-top:24px;text-align:center;">
          <a href="${siteUrl}/admin/orders" style="display:inline-block;background:#c87d20;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:600;font-size:14px;">Open Admin Orders</a>
        </div>
      </div>
    </div>
  </div>`;

  const results: Array<{ target: string; ok: boolean; error?: string }> = [];

  if (adminEmail) {
    try {
      await resend.emails.send({
        from: fromEmail,
        to: adminEmail,
        replyTo: payload.customerEmail,
        subject: `New Order ${payload.orderNumber} — ${payload.customerName} (${formatNaira(payload.totalNgn)})`,
        html,
      });
      results.push({ target: "admin", ok: true });
    } catch (err) {
      results.push({
        target: "admin",
        ok: false,
        error: err instanceof Error ? err.message : "Failed to send admin email",
      });
    }
  }

  if (payload.customerEmail) {
    try {
      await resend.emails.send({
        from: fromEmail,
        to: payload.customerEmail,
        subject: `Order Received — SallyDabs #${payload.orderNumber}`,
        html: html.replace(
          "New SallyDabs Order Received",
          "Thank you for your SallyDabs Order!"
        ),
      });
      results.push({ target: "customer", ok: true });
    } catch (err) {
      results.push({
        target: "customer",
        ok: false,
        error: err instanceof Error ? err.message : "Failed to send customer email",
      });
    }
  }

  return { sent: true, results };
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
