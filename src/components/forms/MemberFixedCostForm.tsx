"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { setMemberFixedCosts } from "@/lib/firebase/services";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "react-hot-toast";
import type { MemberProfile } from "@/types";

const schema = z.object({
  rent: z.coerce.number().min(0).default(0),
  utilities: z.coerce.number().min(0).default(0),
  maid: z.coerce.number().min(0).default(0),
  others: z.coerce.number().min(0).default(0),
});

type FormValues = z.infer<typeof schema>;

interface MemberFixedCostFormProps {
  messId: string;
  member: MemberProfile;
}

export const MemberFixedCostForm = ({ messId, member }: MemberFixedCostFormProps) => {
  const t = useTranslations("forms.fixedCosts");
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      rent: member.fixedCosts?.rent ?? 0,
      utilities: member.fixedCosts?.utilities ?? 0,
      maid: member.fixedCosts?.maid ?? 0,
      others: member.fixedCosts?.others ?? 0,
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user?.uid) {
      toast.error(t("errors.auth"));
      return;
    }
    const total = values.rent + values.utilities + values.maid + values.others;
    try {
      await setMemberFixedCosts(
        messId,
        member.uid,
        { ...values, total },
        user.uid,
      );
      toast.success(t("success"));
    } catch (error) {
      console.error(error);
      toast.error(t("errors.generic"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 rounded-2xl border border-slate-200/40 bg-white/70 p-4 text-sm shadow-inner backdrop-blur dark:border-slate-700/50 dark:bg-slate-900/50">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-slate-800 dark:text-white">{member.displayName}</span>
        <span className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {member.role === "manager" ? t("manager") : t("member")}
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">
          {t("rent")}
          <input
            type="number"
            step="0.01"
            {...register("rent")}
            className="mt-1 w-full rounded-xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
        <label className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">
          {t("utilities")}
          <input
            type="number"
            step="0.01"
            {...register("utilities")}
            className="mt-1 w-full rounded-xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
        <label className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">
          {t("maid")}
          <input
            type="number"
            step="0.01"
            {...register("maid")}
            className="mt-1 w-full rounded-xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
        <label className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">
          {t("others")}
          <input
            type="number"
            step="0.01"
            {...register("others")}
            className="mt-1 w-full rounded-xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? t("saving") : t("submit")}
      </button>
    </form>
  );
};