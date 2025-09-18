"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { generateMonthlyReport } from "@/lib/firebase/services";
import type { MonthlyReport } from "@/types";
import { toast } from "react-hot-toast";

interface MonthlyReportPanelProps {
  messId: string;
}

export const MonthlyReportPanel = ({ messId }: MonthlyReportPanelProps) => {
  const t = useTranslations("reports");
  const [month, setMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      const generated = await generateMonthlyReport(messId, month);
      setReport(generated);
      toast.success(t("success"));
    } catch (error) {
      console.error(error);
      toast.error(t("error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("month")}
          <input
            type="month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            className="ml-2 rounded-2xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 px-6 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? t("generating") : t("generate")}
        </button>
      </div>
      {report && (
        <div className="space-y-3 rounded-2xl border border-slate-200/60 bg-white/80 p-4 text-sm shadow-inner dark:border-slate-700/60 dark:bg-slate-900/60">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
            {t("summary", { month: report.month })}
          </p>
          <div className="grid gap-2 md:grid-cols-2">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-300">{t("totalMeals")}</span>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">{report.totalMeals}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-300">{t("totalExpenses")}</span>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">{report.totalExpenses.toFixed(2)}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-300">{t("mealRate")}</span>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">{report.mealRate.toFixed(2)}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-300">{t("generatedAt")}</span>
              <p className="text-xs text-slate-600 dark:text-slate-300">{new Date(report.generatedAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};