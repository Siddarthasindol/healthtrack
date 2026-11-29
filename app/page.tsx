
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import SymptomChart from "@/components/SymptomChart";

type Symptom = {
  id: string;
  description: string;
  severity: number;
  date: string;
};

type PatientProfile = {
  patient_code: string;
  full_name: string;
  role: string;
  created_at: string;
};

export default function Home() {
  const router = useRouter();

  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("5");
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Load authenticated user, profile and symptom history
  useEffect(() => {
    async function loadDashboard() {
      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        setEmail(user.email || "");

        // Fetch patient profile
        const { data: profileData, error: profileError } =
          await supabase
            .from("patient_profiles")
            .select("patient_code, full_name, role, created_at")
            .eq("user_id", user.id)
            .single();

        if (profileError) {
          throw new Error("Unable to load your patient profile.");
        }

        setProfile(profileData);

        // Fetch symptom history
        const response = await fetch("/api/symptoms");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to load symptoms.");
        }

        const mappedSymptoms: Symptom[] = result.data.map(
          (item: {
            id: string;
            symptom: string;
            severity: number;
            recorded_at: string;
          }) => ({
            id: item.id,
            description: item.symptom,
            severity: item.severity,
            date: new Date(item.recorded_at).toISOString(),
          })
        );

        setSymptoms(mappedSymptoms);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  // Save a new symptom
  async function addSymptom(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!description.trim()) {
      setError("Please enter a symptom description.");
      return;
    }

    if (description.trim().length > 200) {
      setError("Symptom must be less than 200 characters.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/symptoms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          symptom: description.trim(),
          severity: Number(severity),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save symptom.");
      }

      const savedItem = result.data;

      const newSymptom: Symptom = {
        id: savedItem.id,
        description: savedItem.symptom,
        severity: savedItem.severity,
        date: new Date(savedItem.recorded_at).toISOString(),
      };

      setSymptoms((previous) => [...previous, newSymptom]);
      setDescription("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  // Log out the current patient
  async function handleLogout() {
    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError("Unable to log out. Please try again.");
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  // Calculate average severity
  const average =
    symptoms.length === 0
      ? "0.0"
      : (
          symptoms.reduce((sum, item) => sum + item.severity, 0) /
          symptoms.length
        ).toFixed(1);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 bg-slate-950 p-7 text-white md:block">
          <h1 className="text-2xl font-bold">
            <span className="text-teal-400">+</span> HealthTrack
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Your personal health journal
          </p>

          {/* Sidebar Navigation */}
          <nav className="mt-12 space-y-2">

            <Link
              href="/"
              className="block rounded-xl bg-teal-500/15 p-4 text-teal-300 transition hover:bg-teal-500/25"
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
              className="block rounded-xl p-4 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              ⚙ Settings
            </Link>

          </nav>

          {/* Sidebar Account */}
          <div className="mt-12 border-t border-slate-800 pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Account
            </p>

            <p className="mt-4 text-sm font-medium text-white">
              {profile?.full_name || "Loading profile..."}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {profile?.patient_code || ""}
            </p>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-5 w-full rounded-xl border border-slate-700 px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              {loggingOut ? "Logging out..." : "↪ Log out"}
            </button>
          </div>
        </aside>

        {/* Main Dashboard */}
        <section className="min-w-0 flex-1 p-6 md:p-10">

          {/* Header */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">
                Patient dashboard
              </p>

              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                Overview
              </h2>

              <p className="mt-2 text-slate-600">
                Monitor and record your symptoms.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                Patient:{" "}
                <strong className="text-teal-700">
                  {profile?.patient_code || "Loading..."}
                </strong>
              </div>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 md:hidden"
              >
                {loggingOut ? "..." : "Log out"}
              </button>
            </div>
          </header>

          {/* Patient Profile */}
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Patient Profile
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your registered account information
                </p>
              </div>

              <div className="rounded-full bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700">
                {profile?.role || "Loading..."}
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Full Name</p>
                <p className="mt-2 font-semibold text-slate-900">
                  {profile?.full_name || "Loading..."}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Email Address</p>
                <p className="mt-2 break-all font-semibold text-slate-900">
                  {email || "Loading..."}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Patient ID</p>
                <p className="mt-2 font-semibold text-teal-700">
                  {profile?.patient_code || "Loading..."}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Account Created</p>
                <p className="mt-2 font-semibold text-slate-900">
                  {profile?.created_at
                    ? new Date(profile.created_at).toLocaleDateString()
                    : "Loading..."}
                </p>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="mb-8 grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Total symptom logs
              </p>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                {symptoms.length}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Average severity
              </p>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                {average}/10
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Latest activity
              </p>

              <p className="mt-3 text-xl font-bold text-slate-900">
                {symptoms.length ? "Recorded" : "No activity"}
              </p>
            </div>
          </div>

          {/* Symptom Form and History */}
          <div className="grid gap-6 lg:grid-cols-5">

            {/* Add Symptom */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
              <h3 className="text-xl font-bold text-slate-900">
                Log a symptom
              </h3>

              <p className="mb-6 mt-2 text-sm text-slate-600">
                How are you feeling today?
              </p>

              <form onSubmit={addSymptom} className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-900">
                    Symptom description
                  </label>

                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={200}
                    rows={4}
                    placeholder="Describe your symptom..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500 outline-none focus:border-teal-500"
                    required
                  />

                  <p className="mt-1 text-right text-xs text-slate-500">
                    {description.length}/200 characters
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-900">
                    Severity (1–10)
                  </label>

                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900"
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </p>
                )}

                <button
                  disabled={saving || loading}
                  className="w-full rounded-xl bg-teal-600 p-3 font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "+ Save symptom"}
                </button>
              </form>
            </div>

            {/* Symptom History */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
              <h3 className="text-xl font-bold text-slate-900">
                Symptom history
              </h3>

              <p className="mb-6 mt-2 text-sm text-slate-600">
                Your recorded symptoms
              </p>

              {loading ? (
                <div className="flex min-h-64 items-center justify-center text-slate-500">
                  Loading symptom history...
                </div>
              ) : symptoms.length === 0 ? (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-center">
                  <span className="text-4xl text-teal-600">♡</span>

                  <p className="mt-3 font-semibold text-slate-900">
                    No symptoms recorded
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Add your first symptom using the form.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-600">
                        <th className="py-3">Symptom</th>
                        <th className="py-3">Severity</th>
                        <th className="py-3">Date & time</th>
                      </tr>
                    </thead>

                    <tbody>
                      {symptoms.map((item) => (
                        <tr key={item.id} className="border-b border-slate-100">
                          <td className="py-4 font-medium text-slate-900">
                            {item.description}
                          </td>

                          <td className="py-4 text-slate-900">
                            {item.severity}/10
                          </td>

                          <td className="py-4 text-slate-600">
                            {new Date(item.date).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Symptom Severity Analytics */}
          <div className="mt-8">
            <SymptomChart symptoms={symptoms} />
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-slate-500">
            HealthTrack is a symptom tracking tool, not a medical diagnosis system.
          </p>

        </section>
      </div>
    </main>
  );
}
