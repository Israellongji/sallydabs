"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Loader2, ArrowLeft } from "lucide-react";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      router.push("/admin");
      return;
    }

    setLoading(true);
    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authErr) {
        setError(authErr.message);
      } else {
        router.replace("/admin");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6EFE4] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#e3d4be] bg-white p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <div className="relative h-16 w-16 overflow-hidden rounded-2xl border border-[#e3d4be] bg-white p-1 shadow-sm">
            <Image
              src="/images/logo.jpg"
              alt="SallyDabs Logo"
              fill
              className="object-contain"
              sizes="64px"
            />
          </div>
          <h1 className="font-serif-display mt-4 text-2xl font-bold text-[#155724]">
            SallyDabs Business Portal
          </h1>
          <p className="mt-1 text-xs text-[#645549]">
            Sign in to manage orders, batches, invoices, finances &amp; taxes.
          </p>
        </div>

        {!configured ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <p className="font-bold">Supabase Not Configured Yet</p>
            <p className="mt-1">
              Add your Supabase credentials to <code>.env.local</code> and create your
              admin user in Supabase Authentication to enforce login.
            </p>
            <Link
              href="/admin"
              className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-[#155724] px-4 py-2.5 font-semibold text-white"
            >
              Open Dashboard in Preview Mode
            </Link>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="salome@sallydabs.com"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm focus:border-[#155724] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3.5 py-2.5 text-sm focus:border-[#155724] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#155724] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#0e3d19] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              Sign In to Admin
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#645549] hover:text-[#155724]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
