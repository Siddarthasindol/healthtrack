
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

type Symptom = {
  id: string;
  description: string;
  severity: number;
  date: string;
};

type PatientProfile = {
  patient_code: string;
  full_name: string;
};

export default function ReportsPage() {
  const router = useRouter();

  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function loadReportData() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        // Load patient profile
        const { data: profileData, error: profileError } =
          await supabase
            .from("patient_profiles")
            .select("patient_code, full_name")
            .eq("user_id", user.id)
            .single();

        if (profileError) {
          throw new Error("Unable to load patient profile.");
        }

        setProfile(profileData);

        // Load symptom history
        const response = await fetch("/api/symptoms");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Unable to load symptom history."
          );
        }

        // API returns symptom records inside result.data.
        const symptomData = Array.isArray(result.data)
          ? result.data
          : [];

        const formattedSymptoms: Symptom[] = symptomData.map(
          (item: {
            id: string;
            symptom?: string;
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

    loadReportData();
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

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  function downloadPDF() {
    if (symptoms.length === 0) {
      setError("There are no symptom entries to include in the report.");
      return;
    }

    try {
      setDownloading(true);
      setError("");

      const doc = new jsPDF();

      // Report heading
      doc.setFontSize(22);
      doc.setTextColor(13, 148, 136);
      doc.text("HealthTrack", 14, 20);

      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text("Patient Symptom Report", 14, 32);

      // Patient information
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);

      doc.text(
        `Patient Name: ${profile?.full_name || "Not available"}`,
        14,
        44
      );

      doc.text(
        `Patient ID: ${profile?.patient_code || "Not available"}`,
        14,
        51
      );

      doc.text(
        `Report Generated: ${new Date().toLocaleDateString()}`,
        14,
        58
      );

      // Summary
      doc.setFontSize(13);
      doc.setTextColor(30, 41, 59);
      doc.text("Symptom Summary", 14, 72);

      doc.setFontSize(10);
      doc.text(`Total Entries: ${totalSymptoms}`, 14, 82);
      doc.text(`Average Severity: ${averageSeverity}/10`, 14, 89);

      // Symptom history table
      autoTable(doc, {
        startY: 100,
        head: [["Symptom", "Severity", "Recorded Date"]],
        body: symptoms.map((item) => [
          item.description,
          `${item.severity}/10`,
          item.date
            ? new Date(item.date).toLocaleString()
            : "Not available",
        ]),
        theme: "grid",
        headStyles: {
          fillColor: [13, 148, 136],
        },
        styles: {
          fontSize: 9,
          cellPadding: 4,
        },
      });

      // Disclaimer
      const pageHeight = doc.internal.pageSize.getHeight();

      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        "This report contains patient-recorded symptom information. It is not a medical diagnosis.",
        14,
        pageHeight - 10
      );

      doc.save("HealthTrack-Symptom-Report.pdf");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate PDF."
      );
    } finally {
      setDownloading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading reports...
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
            className="block rounded-xl bg-teal-500/15 p-4 text-teal-300"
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
          <h2 className="text-3xl font-bold">Reports</h2>
          <p className="mt-2 text-slate-400">
            View and download your symptom history as a PDF.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Summary */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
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
        </div>

        {/* Patient Information */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h3 className="mb-5 text-xl font-semibold">
            Patient Information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-400">Patient Name</p>
              <p className="mt-1 font-medium">
                {profile?.full_name || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Patient ID</p>
              <p className="mt-1 font-medium">
                {profile?.patient_code || "Not available"}
              </p>
            </div>
          </div>
        </section>

        {/* Download Report */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <div className="mb-4 text-5xl">📄</div>

          <h3 className="text-xl font-semibold">
            Download Symptom Report
          </h3>

          <p className="mx-auto mt-3 max-w-lg text-sm text-slate-400">
            Generate a PDF containing your patient information,
            symptom summary, and recorded symptom history.
          </p>

          <button
            onClick={downloadPDF}
            disabled={downloading || totalSymptoms === 0}
            className="mt-6 rounded-xl bg-teal-500 px-8 py-3 font-semibold text-white transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {downloading
              ? "Generating PDF..."
              : "Download PDF Report"}
          </button>

          {totalSymptoms === 0 && (
            <p className="mt-4 text-sm text-yellow-400">
              Add symptom entries before generating your report.
            </p>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-slate-500">
          This report is for tracking purposes only and does not
          provide a medical diagnosis.
        </p>
      </main>
    </div>
  );
}
