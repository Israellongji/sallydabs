import webpush from "web-push";
import { createAdminSupabaseClient } from "./supabase/admin";

interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

export async function sendAdminPushNotifications(payload: PushPayload) {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:salome@sallydabs.com";

  if (!publicKey || !privateKey) {
    return { sent: 0, reason: "VAPID keys not configured" };
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return { sent: 0, reason: "Supabase admin client not configured" };
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);

  const { data: subs, error } = await supabase
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth");

  if (error || !subs || subs.length === 0) {
    return { sent: 0, reason: error?.message || "No subscribers" };
  }

  let sentCount = 0;
  const staleIds: string[] = [];

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          JSON.stringify({
            title: payload.title,
            body: payload.body,
            url: payload.url || "/admin/orders",
            tag: payload.tag || "sallydabs-order",
            icon: "/icons/icon-192.png",
            badge: "/icons/icon-192.png",
          })
        );
        sentCount += 1;
      } catch (err: unknown) {
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          staleIds.push(sub.id);
        }
      }
    })
  );

  if (staleIds.length > 0) {
    await supabase.from("push_subscriptions").delete().in("id", staleIds);
  }

  return { sent: sentCount, cleaned: staleIds.length };
}
