
"use client";

import dynamic from "next/dynamic";

const SymptomChartClient = dynamic(
  () => import("./SymptomChartClient"),
  {
    ssr: false,
    loading: () => (
      <p className="py-16 text-center text-slate-500">
        Loading chart...
      </p>
    ),
  }
);

type Symptom = {
  id: string;
  description: string;
  severity: number;
  date: string;
};

export default function SymptomChart({
  symptoms,
}: {
  symptoms: Symptom[];
}) {
  return <SymptomChartClient symptoms={symptoms} />;
}
