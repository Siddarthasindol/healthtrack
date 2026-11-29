
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type PatientProfile = {
  patient_code: string;
  full_name: string;
};

export default function SettingsPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function loadSettings() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        setEmail(user.email || "Not available");

        const { data, error: profileError } = await supabase
          .from("patient_profiles")
          .select("patient_code, full_name")
          .eq("user_id", user.id)
          .single();

        if (profileError) {
          throw new Error("Unable to load patient profile.");
        }

        setProfile(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [router]);

  async function handleLogout() {
    try {
      setLoggingOut(true);

      const supabase = createClient();
      const { error: logoutError } = await supabase.auth.signOut();

      if (logoutError) {
        throw logoutError;
      }

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to logout."
      );
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      {/* Sidebar */}
      <aside className="hidden w-64 border-r border-slate-800 bg-slate-900 p-6 md:block">
        <h1 className="mb-10 text-2xl font-bold text-teal-400">
          HealthTrack
        </h1>

        <nav className="space-y-3">
          <Link
            href="/"
            className="block rounded-xl p-4 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            ◈ Dashboard
          </Link>

          <Link
            href="/symptoms"
            className="block rounded-xl p-4 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            ▤ Symptom Tracker
          </Link>

          <Link
            href="/analytics"
            className="block rounded-xl p-4 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            ◷ Analytics
          </Link>

          <Link
            href="/reports"
            className="block rounded-xl p-4 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            ▧ Reports
          </Link>

          <Link
            href="/settings"
            className="block rounded-xl bg-teal-500/15 p-4 text-teal-300"
          >
            ⚙ Settings
          </Link>
        </nav>

        <div className="mt-12 border-t border-slate-800 pt-6">
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full rounded-xl p-4 text-left text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            {loggingOut ? "Logging out..." : "↪ Logout"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-6 md:p-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Settings</h2>
          <p className="mt-2 text-slate-400">
            Manage your account information and preferences.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Patient Profile */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-500/15 text-2xl text-teal-400">
              👤
            </div>

            <div>
              <h3 className="text-xl font-semibold">
                Patient Profile
              </h3>
              <p className="text-sm text-slate-400">
                Your registered information
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-400">Full Name</p>
              <p className="mt-2 font-medium">
                {profile?.full_name || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Patient ID</p>
              <p className="mt-2 font-medium">
                {profile?.patient_code || "Not available"}
              </p>
            </div>
          </div>
        </section>

        {/* Account Information */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="mb-5 text-xl font-semibold">
            Account Information
          </h3>

          <div>
            <p className="text-sm text-slate-400">
              Registered Email
            </p>

            <p className="mt-2 font-medium">
              {email}
            </p>
          </div>

          <div className="mt-6 border-t border-slate-800 pt-5">
            <p className="text-sm text-slate-400">
              Account Status
            </p>

            <p className="mt-2 font-medium text-green-400">
              ● Active
            </p>
          </div>
        </section>

        {/* Logout */}
        <section className="rounded-2xl border border-red-500/20 bg-slate-900 p-6">
          <h3 className="text-xl font-semibold">
            Sign Out
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Sign out of your HealthTrack account on this device.
          </p>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-5 rounded-xl bg-red-500/10 px-6 py-3 font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </section>

        <p className="mt-8 text-center text-xs text-slate-500">
          HealthTrack — Patient Symptom Tracking System
        </p>
      </main>
    </div>
  );
}
