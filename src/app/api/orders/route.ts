import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { DEFAULT_PRODUCTS } from "@/lib/defaults";
import { generateCode, formatNaira } from "@/lib/format";
import { sendOrderNotificationEmails } from "@/lib/resend";
import { sendAdminPushNotifications } from "@/lib/push";
import type { OrderItem, Product } from "@/types/database";

interface IncomingOrderItem {
  product_id?: string;
  slug?: string;
  quantity: number;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = String(body.customer_name || "").trim();
    const customerEmail = String(body.customer_email || "").trim();
    const customerPhone = String(body.customer_phone || "").trim();
    const deliveryAddress = String(body.delivery_address || "").trim();
    const city = String(body.city || "").trim();
    const state = String(body.state || "").trim();
    const notes = String(body.notes || "").trim();
    const rawItems: IncomingOrderItem[] = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerEmail || !customerPhone || !deliveryAddress) {
      return NextResponse.json(
        { error: "Please fill in your name, email, phone number, and delivery address." },
        { status: 400 }
      );
    }

    const validItems = rawItems.filter((i) => Number(i.quantity) > 0);
    if (validItems.length === 0) {
      return NextResponse.json(
        { error: "Please select at least 1 bottle of Date Syrup or 1 pack of Date Powder." },
        { status: 400 }
      );
    }

    const adminDb = createAdminSupabaseClient();
    let catalog: Product[] = DEFAULT_PRODUCTS;

    if (adminDb) {
      const { data: dbProducts } = await adminDb
        .from("products")
        .select("*")
        .eq("is_active", true);
      if (dbProducts && dbProducts.length > 0) {
        catalog = dbProducts as Product[];
      }
    }

    const resolvedItems: OrderItem[] = [];
    for (const reqItem of validItems) {
      const matched = catalog.find(
        (p) => p.id === reqItem.product_id || p.slug === reqItem.slug
      );
      if (!matched) continue;
      const qty = Math.max(1, Math.min(1000, Math.floor(Number(reqItem.quantity))));
      const unitPrice = Number(matched.price_ngn || 0);
      resolvedItems.push({
        product_id: matched.id.startsWith("prod-") ? null : matched.id,
        product_name: matched.name,
        category: matched.category,
        unit_label: matched.unit_label,
        quantity: qty,
        unit_price_ngn: unitPrice,
        line_total_ngn: unitPrice * qty,
      });
    }

    if (resolvedItems.length === 0) {
      return NextResponse.json(
        { error: "No valid products found in your order." },
        { status: 400 }
      );
    }

    const subtotal = resolvedItems.reduce((sum, i) => sum + i.line_total_ngn, 0);
    const orderNumber = generateCode("SD");
    let orderId = `local-${Date.now()}`;

    if (adminDb) {
      const { data: orderRow, error: orderErr } = await adminDb
        .from("orders")
        .insert({
          order_number: orderNumber,
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          delivery_address: deliveryAddress,
          city,
          state,
          notes,
          status: "pending",
          payment_status: "unpaid",
          subtotal_ngn: subtotal,
          delivery_fee_ngn: 0,
          total_ngn: subtotal,
        })
        .select("id")
        .single();

      if (orderErr) {
        return NextResponse.json(
          { error: `Failed to save order: ${orderErr.message}` },
          { status: 500 }
        );
      }

      orderId = orderRow.id;

      await adminDb.from("order_items").insert(
        resolvedItems.map((item) => ({
          order_id: orderId,
          product_id: item.product_id,
          product_name: item.product_name,
          category: item.category,
          unit_label: item.unit_label,
          quantity: item.quantity,
          unit_price_ngn: item.unit_price_ngn,
          line_total_ngn: item.line_total_ngn,
        }))
      );

      const summaryStr = resolvedItems
        .map((i) => `${i.quantity}x ${i.product_name}`)
        .join(", ");

      await adminDb.from("notifications").insert({
        title: `New Order ${orderNumber}`,
        message: `${customerName} ordered ${summaryStr} (${formatNaira(subtotal)})`,
        type: "order",
        link: "/admin/orders",
      });
    }

    // Fire email (Resend) & Web Push notifications in parallel
    const summaryPush = resolvedItems
      .map((i) => `${i.quantity}x ${i.unit_label}`)
      .join(", ");

    const siteOrigin = new URL(request.url).origin;

    const [emailResult, pushResult] = await Promise.all([
      sendOrderNotificationEmails({
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        deliveryAddress,
        city,
        state,
        notes,
        items: resolvedItems,
        totalNgn: subtotal,
        siteOrigin,
      }),
      sendAdminPushNotifications({
        title: `New SallyDabs Order #${orderNumber}`,
        body: `${customerName} • ${summaryPush} (${formatNaira(subtotal)})`,
        url: "/admin/orders",
        tag: `order-${orderNumber}`,
      }),
    ]);

    return NextResponse.json({
      ok: true,
      order: {
        id: orderId,
        order_number: orderNumber,
        total_ngn: subtotal,
        items: resolvedItems,
      },
      notifications: {
        email: emailResult,
        push: pushResult,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unexpected error placing order" },
      { status: 500 }
    );
  }
}
