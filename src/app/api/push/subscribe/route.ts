import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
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

    const body = await request.json();
    const endpoint = String(body.endpoint || "");
    const p256dh = String(body.keys?.p256dh || "");
    const auth = String(body.keys?.auth || "");

    if (!endpoint || !p256dh || !auth) {
      return NextResponse.json({ error: "Invalid push subscription" }, { status: 400 });
    }

    const adminDb = createAdminSupabaseClient() || serverSupabase;
    const { error } = await adminDb.from("push_subscriptions").upsert(
      {
        endpoint,
        p256dh,
        auth,
        user_agent: request.headers.get("user-agent") || "",
      },
      { onConflict: "endpoint" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save subscription" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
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

    const body = await request.json();
    const endpoint = String(body.endpoint || "");
    const adminDb = createAdminSupabaseClient() || serverSupabase;
    await adminDb.from("push_subscriptions").delete().eq("endpoint", endpoint);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to unsubscribe" }, { status: 500 });
  }
}
