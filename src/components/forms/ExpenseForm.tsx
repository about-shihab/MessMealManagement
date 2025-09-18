"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { addExpense } from "@/lib/firebase/services";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "react-hot-toast";

const schema = z.object({
  amount: z.coerce.number().positive(),
  category: z.string().min(2),
  note: z.string().optional(),
  date: z.string(),
});

type FormValues = z.infer<typeof schema>;

interface ExpenseFormProps {
  messId: string;
}

export const ExpenseForm = ({ messId }: ExpenseFormProps) => {
  const t = useTranslations("forms.expense");
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: 0,
      category: "Market",
      date: new Date().toISOString().slice(0, 10),
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user?.uid) {
      toast.error(t("errors.auth"));
      return;
    }
    try {
      await addExpense(messId, {
        ...values,
        userId: user.uid,
      });
      toast.success(t("success"));
      reset({ ...values, amount: 0, note: "" });
    } catch (error) {
      console.error(error);
      toast.error(t("errors.generic"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-sm">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("amount")}
          <input
            type="number"
            step="0.01"
            {...register("amount")}
            className="mt-1 w-full rounded-2xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
          {errors.amount && <span className="text-xs text-rose-500">{errors.amount.message}</span>}
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("category")}
          <input
            type="text"
            {...register("category")}
            className="mt-1 w-full rounded-2xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
      </div>
      <label className="block text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
        {t("date")}
        <input
          type="date"
          {...register("date")}
          className="mt-1 w-full rounded-2xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
        />
      </label>
      <label className="block text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
        {t("note")}
        <textarea
          rows={2}
          {...register("note")}
          className="mt-1 w-full rounded-2xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          placeholder={t("placeholder")}
        />
      </label>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-500 to-sky-500 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? t("saving") : t("submit")}
      </button>
    </form>
  );
};