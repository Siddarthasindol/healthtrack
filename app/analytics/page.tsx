
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import SymptomChart from "@/components/SymptomChart";

type Symptom = {
  id: string;
  description: string;
  severity: number;
  date: string;
};

export default function AnalyticsPage() {
  const router = useRouter();

  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();

    async function loadSymptoms() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        const response = await fetch("/api/symptoms");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to load symptoms."
          );
        }

        // The API returns symptom records inside result.data.
        const symptomData = Array.isArray(result.data)
          ? result.data
          : [];

        const formattedSymptoms: Symptom[] = symptomData.map(
          (item: {
            id: string;
            symptom: string;
            description?: string;
            severity: number;
            recorded_at?: string;
            date?: string;
          }) => ({
            id: item.id,
            description: item.symptom ?? item.description ?? "",
            severity: Number(item.severity),
            date: item.recorded_at ?? item.date ?? "",
          })
        );

        setSymptoms(formattedSymptoms);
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

    loadSymptoms();
  }, [router]);

  const totalSymptoms = symptoms.length;

  const averageSeverity =
    totalSymptoms > 0
      ? (
          symptoms.reduce(
            (total, item) => total + item.severity,
            0
          ) / totalSymptoms
        ).toFixed(1)
      : "0.0";

  const highestSeverity =
    totalSymptoms > 0
      ? Math.max(...symptoms.map((item) => item.severity))
      : 0;

  const recentSymptoms = [...symptoms]
    .sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    )
    .slice(0, 5);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading analytics...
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
            className="block rounded-xl bg-teal-500/15 p-4 text-teal-300"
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

        <div className="mt-12 border-t border-slate-800 pt-6">
          <button
            onClick={handleLogout}
            className="w-full rounded-xl p-4 text-left text-red-400 transition hover:bg-red-500/10"
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-6 md:p-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Analytics</h2>
          <p className="mt-2 text-slate-400">
            Understand your symptom history and severity trends.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Total Symptom Entries
            </p>
            <h3 className="mt-3 text-3xl font-bold text-teal-400">
              {totalSymptoms}
            </h3>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Average Severity
            </p>
            <h3 className="mt-3 text-3xl font-bold text-blue-400">
              {averageSeverity} / 10
            </h3>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Highest Severity
            </p>
            <h3 className="mt-3 text-3xl font-bold text-orange-400">
              {highestSeverity} / 10
            </h3>
          </div>
        </div>

        {/* Chart */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="mb-2 text-xl font-semibold">
            Symptom Severity Trend
          </h3>

          <p className="mb-6 text-sm text-slate-400">
            Daily average severity over the last 30 days.
          </p>

          {totalSymptoms > 0 ? (
            <SymptomChart symptoms={symptoms} />
          ) : (
            <p className="py-12 text-center text-slate-400">
              No symptom data available yet. Add symptoms to see your chart.
            </p>
          )}
        </section>

        {/* Recent Symptoms */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="mb-5 text-xl font-semibold">
            Recent Symptom Entries
          </h3>

          {recentSymptoms.length === 0 ? (
            <p className="text-slate-400">
              No symptom entries available.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400">
                    <th className="pb-4 pr-4">Symptom</th>
                    <th className="pb-4 pr-4">Severity</th>
                    <th className="pb-4">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {recentSymptoms.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-800 last:border-0"
                    >
                      <td className="py-4 pr-4">
                        {item.description}
                      </td>

                      <td className="py-4 pr-4">
                        <span className="rounded-lg bg-teal-500/10 px-3 py-1 text-teal-300">
                          {item.severity}/10
                        </span>
                      </td>

                      <td className="py-4 text-slate-400">
                        {item.date
                          ? new Date(item.date).toLocaleDateString()
                          : "Date unavailable"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-slate-500">
          HealthTrack provides symptom tracking information and is not a
          medical diagnosis tool.
        </p>
      </main>
    </div>
  );
}
