"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { setMemberMarketDates } from "@/lib/firebase/services";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "react-hot-toast";
import type { MemberProfile } from "@/types";

const schema = z.object({
  dates: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface MarketDateFormProps {
  messId: string;
  member: MemberProfile;
}

export const MarketDateForm = ({ messId, member }: MarketDateFormProps) => {
  const t = useTranslations("forms.marketDates");
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      dates: member.marketDates?.join("\n") ?? "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user?.uid) {
      toast.error(t("errors.auth"));
      return;
    }
    const dates = values.dates
      ?.split(/\n|,/)
      .map((value) => value.trim())
      .filter(Boolean);
    try {
      await setMemberMarketDates(messId, member.uid, dates ?? [], user.uid);
      toast.success(t("success"));
    } catch (error) {
      console.error(error);
      toast.error(t("errors.generic"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 text-sm">
      <label className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
        {t("label", { name: member.displayName })}
        <textarea
          rows={3}
          {...register("dates")}
          className="mt-1 w-full rounded-2xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          placeholder={t("placeholder")}
        />
      </label>
      <p className="text-xs text-slate-500 dark:text-slate-400">{t("hint")}</p>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-500 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? t("saving") : t("submit")}
      </button>
    </form>
  );
};