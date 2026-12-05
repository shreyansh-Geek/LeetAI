"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { ArrowRight, Loader2, Terminal } from "lucide-react";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

export default function LoginPage() {
  const router = useRouter();
  const { setToken, setUser } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Login failed");
      }

      const { access_token } = await res.json();
      setToken(access_token);

      const meRes = await fetch(`${BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      if (meRes.ok) {
        const userData = await meRes.json();
        setUser(userData);
      }

      const nextPath =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("next")
          : null;

      router.push(nextPath && nextPath.startsWith("/") ? nextPath : "/chat");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0E0D] bg-grid-subtle flex items-center justify-center p-6 text-[#F3EFE6]">
      <div className="w-full max-w-md tactile-card rounded-2xl p-8">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6 group">
            <div className="w-8 h-8 rounded-lg bg-[#E8C547] border border-black flex items-center justify-center shadow-[2px_2px_0px_#2A2925]">
              <Terminal className="w-4 h-4 text-[#111110] stroke-[2.5]" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-[#F3EFE6]">
              LEET<span className="text-[#24CFA6]">AI</span>
            </span>
          </Link>

          <p className="font-mono text-[11px] uppercase tracking-widest text-[#E8C547] mb-1">
            AUTHENTICATION // SIGN IN
          </p>
          <h1 className="font-display text-2xl font-bold text-[#F3EFE6]">
            Welcome back to your studio
          </h1>
          <p className="text-sm text-[#9E9A90] mt-1">
            Log in to continue building and studying your roadmaps.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A19D94]">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#111110] border border-[#2A2925] rounded-xl px-4 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#6F6C64] focus:outline-none focus:border-[#E8C547] transition-all"
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A19D94]">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#111110] border border-[#2A2925] rounded-xl px-4 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#6F6C64] focus:outline-none focus:border-[#E8C547] transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#E8C547] text-[#111110] font-bold text-sm py-3 rounded-xl border border-black shadow-[3px_3px_0px_#2A2925] hover:bg-[#f0cf5a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Log in
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 pt-5 border-t border-[#2A2925] text-center text-xs text-[#9E9A90]">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-[#E8C547] font-semibold hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
