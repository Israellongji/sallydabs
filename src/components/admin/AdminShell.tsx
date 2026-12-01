"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  BellRing,
  Calculator,
  CheckCheck,
  Download,
  ExternalLink,
  FileText,
  Globe,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Wallet,
  X,
} from "lucide-react";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type { AdminNotification } from "@/types/database";
import { formatDateShort } from "@/lib/format";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview & Analytics", icon: BarChart3 },
  { href: "/admin/orders", label: "Orders & Requests", icon: ShoppingCart },
  { href: "/admin/batches", label: "Batches & Sales Count", icon: Package },
  { href: "/admin/invoices", label: "Invoices & Receipts", icon: FileText },
  { href: "/admin/finances", label: "Finances (CSV / PDF)", icon: Wallet },
  { href: "/admin/tax", label: "Nigeria Tax Calculator", icon: Calculator },
  { href: "/admin/content", label: "News, Gallery & Site", icon: Globe },
];

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function playNotificationChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Audio blocked before interaction
  }
}

export function AdminShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(() => !isSupabaseConfigured());
  const [demoMode] = useState(() => !isSupabaseConfigured());
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [notifications, setNotifications] = useState<AdminNotification[]>(() =>
    isSupabaseConfigured()
      ? []
      : [
          {
            id: "demo-1",
            title: "Welcome to SallyDabs Admin",
            message:
              "Connect Supabase & Resend in .env.local to enable live database, email, and push alerts.",
            type: "system",
            link: "/admin/content",
            is_read: false,
            created_at: new Date().toISOString(),
          },
        ]
  );
  const [bellOpen, setBellOpen] = useState(false);
  const [liveToast, setLiveToast] = useState<AdminNotification | null>(null);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [isInstalled, setIsInstalled] = useState(false);
  const [pushStatus, setPushStatus] = useState<
    "unknown" | "subscribed" | "unsubscribed" | "unsupported"
  >("unknown");
  const [pushBusy, setPushBusy] = useState(false);

  // Check Supabase auth & setup state
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace("/admin/login");
      } else {
        setUserEmail(data.user.email || "Salome Best");
        setAuthChecked(true);
      }
    });
  }, [router]);

  // Load & subscribe to in-app notifications via Supabase Realtime
  useEffect(() => {
    if (!authChecked || demoMode) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (data) setNotifications(data as AdminNotification[]);
      });

    const channel = supabase
      .channel("admin-notifications-live")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload) => {
          const item = payload.new as AdminNotification;
          setNotifications((prev) => [item, ...prev].slice(0, 25));
          setLiveToast(item);
          playNotificationChime();
          setTimeout(() => {
            setLiveToast((curr) => (curr?.id === item.id ? null : curr));
          }, 7000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authChecked, demoMode]);

  // PWA Install Prompt & Push Subscription Status
  useEffect(() => {
    if (typeof window === "undefined") return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    if ("Notification" in window && "serviceWorker" in navigator && "PushManager" in window) {
      navigator.serviceWorker.ready
        .then((reg) => reg.pushManager.getSubscription())
        .then((sub) => {
          setIsInstalled(window.matchMedia("(display-mode: standalone)").matches);
          setPushStatus(sub ? "subscribed" : "unsubscribed");
        })
        .catch(() => setPushStatus("unsupported"));
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  async function handleInstallPwa() {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
        setInstallPrompt(null);
      }
    } else {
      alert(
        "To install SallyDabs on your PC:\n1. Click the Install icon in your browser address bar (Chrome / Edge), OR\n2. Open browser menu (⋮) → 'Save and share' / 'Apps' → 'Install SallyDabs'."
      );
    }
  }

  async function handleTogglePush() {
    if (pushStatus === "unsupported") {
      alert("Push notifications are not supported by this browser.");
      return;
    }
    const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidPublicKey) {
      alert(
        "VAPID keys are not configured yet. Add NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to your .env.local to enable Web Push alerts."
      );
      return;
    }

    setPushBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      if (pushStatus === "subscribed") {
        const sub = await reg.pushManager.getSubscription();
        if (sub) {
          await fetch("/api/push/subscribe", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ endpoint: sub.endpoint }),
          });
          await sub.unsubscribe();
        }
        setPushStatus("unsubscribed");
      } else {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") {
          alert("Please allow notifications in your browser settings.");
          return;
        }
        const sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) as BufferSource,
        });
        const res = await fetch("/api/push/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sub.toJSON()),
        });
        if (res.ok) {
          setPushStatus("subscribed");
          await fetch("/api/push/test", { method: "POST" });
        }
      }
    } finally {
      setPushBusy(false);
    }
  }

  async function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    if (demoMode) return;
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase.from("notifications").update({ is_read: true }).eq("is_read", false);
    }
  }

  async function handleSignOut() {
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/admin/login");
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDFBF7]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#155724] border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-[#5c4e43]">
            Loading SallyDabs Workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F7F3EB] text-[#1F1610]">
      {/* Live Toast Alert */}
      {liveToast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-[#155724] bg-[#162819] p-4 text-white shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#E6A83A]">
                Live Notification
              </p>
              <p className="mt-0.5 text-sm font-bold">{liveToast.title}</p>
              <p className="mt-1 text-xs text-[#d7e2d8]">{liveToast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => setLiveToast(null)}
              className="text-white/70 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <Link
            href={liveToast.link || "/admin/orders"}
            onClick={() => setLiveToast(null)}
            className="mt-3 inline-block text-xs font-semibold text-[#E6A83A] underline"
          >
            View Details →
          </Link>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-68 shrink-0 flex-col border-r border-[#e4d8c4] bg-[#162819] text-[#F5EFE6] lg:flex">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-white p-0.5">
            <Image
              src="/images/logo.jpg"
              alt="SallyDabs Logo"
              fill
              className="object-contain"
              sizes="40px"
            />
          </div>
          <div>
            <p className="font-serif-display text-lg font-bold text-white">SallyDabs</p>
            <p className="text-[10px] uppercase tracking-widest text-[#E6A83A]">
              CEO Command Center
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {ADMIN_LINKS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#E6A83A] text-[#162819] font-bold shadow-sm"
                    : "text-[#d7e2d8] hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2.5">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-[#e7efe8] hover:bg-white/15"
          >
            <span>View Public Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          {!demoMode && (
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-[#c5d4c7] hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out ({userEmail})</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 border-b border-[#e4d8c4] bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-[#dfd2be] p-2 lg:hidden"
                aria-label="Open admin menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-serif-display text-xl font-bold text-[#155724] sm:text-2xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs text-[#645549] hidden sm:block">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isInstalled && (
                <button
                  type="button"
                  onClick={handleInstallPwa}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#155724]/30 bg-[#155724]/5 px-3 py-1.5 text-xs font-semibold text-[#155724] hover:bg-[#155724]/10"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Install App</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleTogglePush}
                disabled={pushBusy}
                title="Toggle PC & Browser Push Notifications"
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  pushStatus === "subscribed"
                    ? "bg-[#155724] text-white"
                    : "border border-[#dfd2be] bg-white text-[#4a3b30] hover:border-[#155724]"
                }`}
              >
                <BellRing className="h-3.5 w-3.5" />
                <span className="hidden md:inline">
                  {pushStatus === "subscribed" ? "Push Alerts On" : "Enable Push"}
                </span>
              </button>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBellOpen((v) => !v)}
                  aria-label="In-app Notifications"
                  className="relative rounded-full border border-[#dfd2be] bg-white p-2 text-[#4a3b30] hover:border-[#155724]"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C87D20] px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {bellOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#eadfce] bg-white p-3 shadow-xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-[#f2eadc] pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#155724]">
                        In-App Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C87D20] hover:underline"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="mt-2 max-h-80 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-[#7c6a5b]">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            href={n.link || "/admin/orders"}
                            onClick={() => setBellOpen(false)}
                            className={`block rounded-xl p-2.5 text-xs transition ${
                              n.is_read
                                ? "bg-[#FDFBF7] text-[#5c4e43]"
                                : "border border-[#155724]/20 bg-[#f1f8f2] text-[#1F1610]"
                            }`}
                          >
                            <div className="flex justify-between gap-2">
                              <span className="font-bold">{n.title}</span>
                              <span className="text-[10px] text-[#8c7a6b]">
                                {formatDateShort(n.created_at)}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[#5c4e43]">{n.message}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {demoMode && (
          <div className="no-print border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:px-6">
            <strong>Preview / Local Mode:</strong> Supabase credentials are not set in{" "}
            <code>.env.local</code> yet. You can explore every tool (PDF Invoices, Nigeria
            Tax Calculator, CSV/PDF Finance Exports). To persist data and enable login,
            email, &amp; push alerts, add your Supabase, Resend, and VAPID keys to{" "}
            <code>.env.local</code> and run <code>supabase/schema.sql</code>.
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-[#162819] text-white">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <span className="font-serif-display text-lg font-bold">SallyDabs Admin</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1 text-white/80"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {ADMIN_LINKS.map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active ? "bg-[#E6A83A] text-[#162819] font-bold" : "text-[#d7e2d8]"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-4">
              <Link
                href="/"
                className="block rounded-xl bg-white/10 px-3.5 py-2 text-center text-xs font-semibold"
              >
                Open Storefront
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
