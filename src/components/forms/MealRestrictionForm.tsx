"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { setMealRestrictionRange } from "@/lib/firebase/services";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "react-hot-toast";
import type { MealRestriction } from "@/types";

const schema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface MealRestrictionFormProps {
  messId: string;
  restriction?: MealRestriction;
}

export const MealRestrictionForm = ({ messId, restriction }: MealRestrictionFormProps) => {
  const t = useTranslations("forms.mealRestriction");
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      startDate: restriction?.startDate,
      endDate: restriction?.endDate,
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user?.uid) {
      toast.error(t("errors.auth"));
      return;
    }
    const hasRange = values.startDate && values.endDate;
    try {
      await setMealRestrictionRange(
        messId,
        hasRange
          ? {
              startDate: values.startDate!,
              endDate: values.endDate!,
            }
          : null,
        user.uid,
      );
      toast.success(hasRange ? t("successSet") : t("successCleared"));
    } catch (error) {
      console.error(error);
      toast.error(t("errors.generic"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 text-sm">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("start")}
          <input
            type="date"
            {...register("startDate")}
            className="mt-1 w-full rounded-xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
        <label className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("end")}
          <input
            type="date"
            {...register("endDate")}
            className="mt-1 w-full rounded-xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-gradient-to-r from-rose-400 via-fuchsia-500 to-purple-500 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? t("saving") : t("submit")}
      </button>
    </form>
  );
};