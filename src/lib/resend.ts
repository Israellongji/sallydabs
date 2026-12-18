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
  siteOrigin?: string;
}

type SendEmailParams = Parameters<Resend["emails"]["send"]>[0];

async function sendEmailWithRetry(
  resend: Resend,
  params: SendEmailParams
): Promise<{ ok: true; id?: string } | { ok: false; error: string }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const { data, error } = await resend.emails.send(params);
      if (!error) {
        return { ok: true, id: data?.id };
      }

      const isRateLimit =
        error.name === "rate_limit_exceeded" || /rate/i.test(error.message || "");
      if (attempt === 0 && isRateLimit) {
        await new Promise((resolve) => setTimeout(resolve, 650));
        continue;
      }

      return { ok: false, error: error.message || "Failed to send email" };
    } catch (err) {
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 650));
        continue;
      }
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to send email",
      };
    }
  }

  return { ok: false, error: "Failed to send email" };
}

function buildItemsRowsHtml(items: OrderItem[]): string {
  return items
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
}

function buildTotalRowHtml(label: string, totalNgn: number): string {
  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;background:#f4f9f4;border-radius:10px;">
      <tr>
        <td style="padding:14px 16px;font-weight:600;color:#155724;font-size:14px;">${escapeHtml(label)}</td>
        <td style="padding:14px 16px;text-align:right;font-weight:700;font-size:18px;color:#155724;">${formatNaira(totalNgn)}</td>
      </tr>
    </table>`;
}

function formatFullAddress(payload: OrderEmailPayload): string {
  return [payload.deliveryAddress, payload.city, payload.state]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

function buildItemsPlainText(items: OrderItem[]): string {
  return items
    .map(
      (item) =>
        `- ${item.quantity}x ${item.product_name} (${item.unit_label}) @ ${formatNaira(item.unit_price_ngn)} = ${formatNaira(item.line_total_ngn)}`
    )
    .join("\n");
}

export async function sendOrderNotificationEmails(payload: OrderEmailPayload) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      sent: false,
      customerEmailSent: false,
      adminEmailSent: false,
      reason: "RESEND_API_KEY not configured",
      results: [],
    };
  }

  const resend = new Resend(apiKey);
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "SallyDabs Orders <onboarding@resend.dev>";
  const adminEmail = (process.env.ADMIN_NOTIFICATION_EMAIL || "").trim();

  const envSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/$/, "");
  const reqOrigin = (payload.siteOrigin || "").trim().replace(/\/$/, "");
  const siteUrl =
    envSiteUrl && !envSiteUrl.includes("localhost")
      ? envSiteUrl
      : reqOrigin.startsWith("https://")
        ? reqOrigin
        : envSiteUrl || "https://sallydabs.com";

  const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").trim();
  const hasRealWhatsapp = Boolean(whatsappNumber && whatsappNumber !== "2348000000000");
  const fullAddress = formatFullAddress(payload);
  const itemsRows = buildItemsRowsHtml(payload.items);
  const itemsText = buildItemsPlainText(payload.items);

  const whatsappUrl = hasRealWhatsapp
    ? `https://wa.me/${encodeURIComponent(whatsappNumber)}?text=${encodeURIComponent(
        `Hello SallyDabs! Following up on my confirmed order #${payload.orderNumber} (${payload.items
          .map((i) => `${i.quantity}x ${i.product_name}`)
          .join(", ")}) totaling ${formatNaira(payload.totalNgn)}.`
      )}`
    : "";

  const customerHtml = `
  <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#fdfbf7;padding:24px;color:#1f1610;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #eadfce;">
      <div style="background:#155724;color:#ffffff;padding:24px 28px;">
        <span style="display:inline-block;background:rgba(255,255,255,0.16);color:#f6c478;font-size:11px;font-weight:700;letter-spacing:1.2px;padding:4px 10px;border-radius:999px;text-transform:uppercase;">Order Confirmed</span>
        <h1 style="margin:10px 0 0;font-size:22px;">Your SallyDabs Order Is Confirmed!</h1>
        <p style="margin:6px 0 0;opacity:0.92;font-size:14px;">Order Reference: #${escapeHtml(payload.orderNumber)}</p>
      </div>
      <div style="padding:24px 28px;">
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
          Hi <strong>${escapeHtml(payload.customerName)}</strong>, thank you for ordering from <strong>SallyDabs (Nature&apos;s Dabino Foods)</strong>! Your order has been successfully placed and received by our team.
        </p>

        <h2 style="margin:20px 0 12px;font-size:16px;color:#155724;">Order Details</h2>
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

        ${buildTotalRowHtml("Estimated Order Total", payload.totalNgn)}
        <p style="margin:8px 0 0;font-size:12px;color:#6b5c4d;">
          Note: Delivery fee (if applicable for your location) and payment/dispatch details will be confirmed shortly.
        </p>

        <h2 style="margin:24px 0 10px;font-size:16px;color:#155724;">Delivery &amp; Contact Information</h2>
        <p style="margin:4px 0;font-size:14px;"><strong>Recipient:</strong> ${escapeHtml(payload.customerName)}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Phone / WhatsApp:</strong> ${escapeHtml(payload.customerPhone)}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Delivery Address:</strong> ${escapeHtml(fullAddress)}</p>
        ${payload.notes ? `<p style="margin:8px 0 0;font-size:14px;background:#fdf7ec;padding:10px 12px;border-radius:8px;"><strong>Order Notes:</strong> ${escapeHtml(payload.notes)}</p>` : ""}

        <div style="margin-top:24px;text-align:center;">
          ${hasRealWhatsapp ? `<a href="${whatsappUrl}" style="display:inline-block;background:#25d366;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600;font-size:14px;margin:4px;">Message Us on WhatsApp</a>` : ""}
          <a href="${siteUrl}" style="display:inline-block;background:#c87d20;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600;font-size:14px;margin:4px;">Visit SallyDabs Store</a>
        </div>

        <p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #efe7da;font-size:12px;color:#6b5c4d;text-align:center;">
          100% Pure Organic Date Syrup &amp; Date Powder (Dabino) — Crafted by Salome Best.
        </p>
      </div>
    </div>
  </div>`;

  const customerText = [
    `Hi ${payload.customerName},`,
    "",
    `Your SallyDabs order #${payload.orderNumber} is confirmed and has been successfully placed!`,
    "",
    "Order Details:",
    itemsText,
    "",
    `Estimated Order Total: ${formatNaira(payload.totalNgn)}`,
    "Note: Delivery fee (if applicable) and dispatch details will be confirmed shortly.",
    "",
    "Delivery & Contact Information:",
    `Recipient: ${payload.customerName}`,
    `Phone / WhatsApp: ${payload.customerPhone}`,
    `Delivery Address: ${fullAddress}`,
    ...(payload.notes ? [`Order Notes: ${payload.notes}`] : []),
    "",
    ...(hasRealWhatsapp ? [`WhatsApp: ${whatsappUrl}`] : []),
    `Visit SallyDabs Store: ${siteUrl}`,
  ].join("\n");

  const adminHtml = `
  <div style="font-family:Inter,Segoe UI,Arial,sans-serif;background:#fdfbf7;padding:24px;color:#1f1610;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #eadfce;">
      <div style="background:#155724;color:#ffffff;padding:24px 28px;">
        <h1 style="margin:0;font-size:22px;">New SallyDabs Order Received</h1>
        <p style="margin:6px 0 0;opacity:0.9;font-size:14px;">Order #${escapeHtml(payload.orderNumber)}</p>
      </div>
      <div style="padding:24px 28px;">
        <h2 style="margin:0 0 12px;font-size:16px;color:#155724;">Customer &amp; Delivery Details</h2>
        <p style="margin:4px 0;font-size:14px;"><strong>Name:</strong> ${escapeHtml(payload.customerName)}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Phone / WhatsApp:</strong> ${escapeHtml(payload.customerPhone)}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Email:</strong> ${escapeHtml(payload.customerEmail)}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Address:</strong> ${escapeHtml(fullAddress)}</p>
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

        ${buildTotalRowHtml("Estimated Order Total", payload.totalNgn)}

        <div style="margin-top:24px;text-align:center;">
          <a href="${siteUrl}/admin/orders" style="display:inline-block;background:#c87d20;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:10px;font-weight:600;font-size:14px;">Open Admin Orders</a>
        </div>
      </div>
    </div>
  </div>`;

  const adminText = [
    `New SallyDabs Order #${payload.orderNumber}`,
    "",
    `Name: ${payload.customerName}`,
    `Phone / WhatsApp: ${payload.customerPhone}`,
    `Email: ${payload.customerEmail}`,
    `Address: ${fullAddress}`,
    ...(payload.notes ? [`Notes: ${payload.notes}`] : []),
    "",
    "Order Summary:",
    itemsText,
    "",
    `Estimated Order Total: ${formatNaira(payload.totalNgn)}`,
    `Open Admin Orders: ${siteUrl}/admin/orders`,
  ].join("\n");

  const results: Array<{ target: string; ok: boolean; id?: string; error?: string }> = [];
  let customerEmailSent = false;
  let adminEmailSent = false;

  if (payload.customerEmail) {
    const res = await sendEmailWithRetry(resend, {
      from: fromEmail,
      to: payload.customerEmail,
      ...(adminEmail ? { replyTo: adminEmail } : {}),
      subject: `Order Confirmed — SallyDabs #${payload.orderNumber}`,
      html: customerHtml,
      text: customerText,
    });
    if (res.ok) {
      customerEmailSent = true;
      results.push({ target: "customer", ok: true, id: res.id });
    } else {
      results.push({ target: "customer", ok: false, error: res.error });
    }
  }

  if (adminEmail) {
    const res = await sendEmailWithRetry(resend, {
      from: fromEmail,
      to: adminEmail,
      replyTo: payload.customerEmail,
      subject: `New Order #${payload.orderNumber} — ${payload.customerName} (${formatNaira(payload.totalNgn)})`,
      html: adminHtml,
      text: adminText,
    });
    if (res.ok) {
      adminEmailSent = true;
      results.push({ target: "admin", ok: true, id: res.id });
    } else {
      results.push({ target: "admin", ok: false, error: res.error });
    }
  }

  return {
    sent: results.some((r) => r.ok),
    customerEmailSent,
    adminEmailSent,
    results,
  };
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
