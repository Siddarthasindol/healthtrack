
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-5">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-md">

        <h1 className="text-3xl font-bold text-black">
          <span className="text-teal-600">+</span> HealthTrack
        </h1>

        <h2 className="mt-8 text-2xl font-bold text-black">
          Welcome back!
        </h2>

        <p className="mt-2 text-sm text-slate-700">
          Sign in to access your health dashboard.
        </p>

        <form onSubmit={handleLogin} className="mt-7 space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium text-black">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-black placeholder:text-slate-500 outline-none focus:border-teal-500"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-black">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-black placeholder:text-slate-500 outline-none focus:border-teal-500"
              required
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-teal-600 p-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-700">
          Don&apos;t have an account?
          <button
            type="button"
            onClick={() => router.push("/register")}
            className="font-semibold text-teal-700 hover:text-teal-900"
          >
            Register
          </button>
        </p>

      </div>
    </main>
  );
}
