
"use client";

import { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

type Symptom = {
  id: string;
  description: string;
  severity: number;
  date: string;
};

type Props = {
  symptoms: Symptom[];
};

export default function SymptomChartClient({ symptoms }: Props) {
  const chartData = useMemo(() => {
    const today = new Date();

    return Array.from({ length: 30 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (29 - index));

      const daySymptoms = symptoms.filter((item) => {
        const symptomDate = new Date(item.date);

        return (
          symptomDate.getFullYear() === date.getFullYear() &&
          symptomDate.getMonth() === date.getMonth() &&
          symptomDate.getDate() === date.getDate()
        );
      });

      const average =
        daySymptoms.length > 0
          ? Number(
              (
                daySymptoms.reduce(
                  (sum, item) => sum + item.severity,
                  0
                ) / daySymptoms.length
              ).toFixed(1)
            )
          : null;

      return {
        date: date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        severity: average,
      };
    });
  }, [symptoms]);

  const hasData = chartData.some(
    (item) => item.severity !== null
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-bold text-slate-900">
        Symptom Severity Analytics
      </h3>

      <p className="mt-2 text-sm text-slate-600">
        Daily average symptom severity over the last 30 days
      </p>

      {!hasData ? (
        <div className="flex min-h-64 items-center justify-center text-center">
          <p className="text-slate-600">
            Record symptoms to see your severity trends.
          </p>
        </div>
      ) : (
        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" interval={4} />
              <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="severity"
                stroke="#0d9488"
                strokeWidth={3}
                connectNulls={false}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
