"use client";

import { Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart } from "recharts";
import { useTranslations } from "next-intl";
import type { MealRatePoint } from "@/types";

interface MealRateChartProps {
  data: MealRatePoint[];
}

const customFormatter = (value: number) => value.toFixed(2);

export const MealRateChart = ({ data }: MealRateChartProps) => {
  const t = useTranslations("dashboard");

  if (!data.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-300">{t("chartEmpty")}</p>;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 20, right: 20, bottom: 0, left: -10 }}>
          <defs>
            <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} />
          <YAxis
            stroke="#94a3b8"
            tickLine={false}
            axisLine={false}
            tickFormatter={customFormatter}
            width={60}
          />
          <Tooltip
            contentStyle={{
              background: "rgba(15, 23, 42, 0.85)",
              borderRadius: "1rem",
              border: "1px solid rgba(148,163,184,0.3)",
              color: "white",
              padding: "1rem",
            }}
            formatter={(value: number) => [customFormatter(value), t("mealRate")]} 
          />
          <Area type="monotone" dataKey="rate" stroke="#38bdf8" strokeWidth={2} fill="url(#colorRate)" />
          <Line type="monotone" dataKey="rate" stroke="#6366f1" strokeWidth={2.5} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
