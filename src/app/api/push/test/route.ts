import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendAdminPushNotifications } from "@/lib/push";

export async function POST() {
  const serverSupabase = await createServerSupabaseClient();
  if (!serverSupabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }
  const {
    data: { user },
  } = await serverSupabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await sendAdminPushNotifications({
    title: "SallyDabs Push Notifications Active!",
    body: "You will receive instant alerts here whenever a new Date Syrup or Date Powder order arrives.",
    url: "/admin/orders",
    tag: "sallydabs-test",
  });

  return NextResponse.json({ ok: true, result });
}
