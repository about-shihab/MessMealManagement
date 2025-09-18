import type { Expense, MemberProfile } from "@/types";
import { useTranslations } from "next-intl";

interface ExpensesListProps {
  expenses: Expense[];
  members: MemberProfile[];
}

const memberName = (members: MemberProfile[], userId: string) =>
  members.find((member) => member.uid === userId)?.displayName ?? "—";

export const ExpensesList = ({ expenses, members }: ExpensesListProps) => {
  const t = useTranslations("dashboard");

  if (!expenses.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-300">{t("expensesEmpty")}</p>;
  }

  return (
    <ul className="space-y-3 text-sm">
      {expenses.slice(0, 6).map((expense) => (
        <li
          key={expense.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/60 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/60"
        >
          <div>
            <p className="font-semibold text-slate-800 dark:text-white">
              {expense.category} — {memberName(members, expense.userId)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              {new Date(expense.date).toLocaleDateString()}
            </p>
          </div>
          <span className="text-lg font-semibold text-emerald-500">
            {Number(expense.amount).toFixed(2)}
          </span>
        </li>
      ))}
    </ul>
  );
};