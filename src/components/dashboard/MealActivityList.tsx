import type { MealEntry, MemberProfile } from "@/types";
import { useTranslations } from "next-intl";

interface MealActivityListProps {
  meals: MealEntry[];
  members: MemberProfile[];
}

const formatDate = (value: string) => new Date(value).toLocaleDateString();

export const MealActivityList = ({ meals, members }: MealActivityListProps) => {
  const t = useTranslations("dashboard");

  if (!meals.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-300">{t("mealsEmpty")}</p>;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/60">
      <table className="min-w-full divide-y divide-slate-200/60 dark:divide-slate-700/60">
        <thead className="bg-slate-100/70 text-left text-xs uppercase tracking-[0.3em] text-slate-500 dark:bg-slate-800/60 dark:text-slate-300">
          <tr>
            <th className="px-4 py-3 font-semibold">{t("mealTable.member")}</th>
            <th className="px-4 py-3 font-semibold">{t("mealTable.date")}</th>
            <th className="px-4 py-3 font-semibold text-right">{t("mealTable.count")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/40 text-sm dark:divide-slate-800/40">
          {meals.slice(0, 8).map((entry) => {
            const member = members.find((person) => person.uid === entry.userId);
            return (
              <tr key={entry.id} className="hover:bg-slate-100/60 dark:hover:bg-slate-800/40">
                <td className="px-4 py-3 text-slate-800 dark:text-white">{member?.displayName ?? "—"}</td>
                <td className="px-4 py-3 text-slate-500 dark:text-slate-300">{formatDate(entry.date)}</td>
                <td className="px-4 py-3 text-right text-lg font-semibold text-indigo-500">
                  {entry.mealCount}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};