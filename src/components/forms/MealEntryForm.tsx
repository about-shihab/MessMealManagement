"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { upsertMealEntry } from "@/lib/firebase/services";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "react-hot-toast";
import type { MealRestriction } from "@/types";

const schema = z.object({
  date: z.string(),
  mealCount: z.coerce.number().min(0).max(6),
});

type FormValues = z.infer<typeof schema>;

interface MealEntryFormProps {
  messId: string;
  restriction?: MealRestriction;
}

const isRestricted = (restriction: MealRestriction | undefined, date: string) => {
  if (!restriction) return false;
  const target = new Date(date).getTime();
  const start = new Date(restriction.startDate).getTime();
  const end = new Date(restriction.endDate).getTime();
  return target >= start && target <= end;
};

export const MealEntryForm = ({ messId, restriction }: MealEntryFormProps) => {
  const t = useTranslations("forms.meals");
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      mealCount: 3,
    },
  });

  const watchedDate = watch("date");
  const restricted = restriction && watchedDate ? isRestricted(restriction, watchedDate) : false;

  const onSubmit = async (values: FormValues) => {
    if (!user?.uid) {
      toast.error(t("errors.auth"));
      return;
    }
    if (isRestricted(restriction, values.date)) {
      toast.error(t("errors.restricted"));
      return;
    }
    try {
      await upsertMealEntry(messId, {
        userId: user.uid,
        date: values.date,
        mealCount: values.mealCount,
      });
      toast.success(t("success"));
      reset({ ...values });
    } catch (error) {
      console.error(error);
      toast.error(t("errors.generic"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-sm">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("date")}
          <input
            type="date"
            {...register("date")}
            className="mt-1 w-full rounded-2xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("count")}
          <input
            type="number"
            min={0}
            max={6}
            step={0.5}
            {...register("mealCount")}
            className="mt-1 w-full rounded-2xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
      </div>
      {restricted && (
        <p className="rounded-xl bg-rose-500/10 px-4 py-2 text-xs text-rose-500">
          {t("restrictedHint", { start: restriction?.startDate, end: restriction?.endDate })}
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting || restricted}
        className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? t("saving") : t("submit")}
      </button>
    </form>
  );
};