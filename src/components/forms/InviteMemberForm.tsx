"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { inviteMember } from "@/lib/firebase/services";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "react-hot-toast";

const schema = z.object({
  email: z.string().email(),
});

type FormValues = z.infer<typeof schema>;

interface InviteMemberFormProps {
  messId: string;
}

export const InviteMemberForm = ({ messId }: InviteMemberFormProps) => {
  const t = useTranslations("forms.inviteMember");
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    if (!user?.uid) {
      toast.error(t("errors.auth"));
      return;
    }
    try {
      await inviteMember(messId, values.email, user.uid);
      toast.success(t("success"));
      reset();
    } catch (error) {
      console.error(error);
      toast.error(t("errors.generic"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("email")}
        </label>
        <input
          type="email"
          {...register("email")}
          className="w-full rounded-2xl border border-slate-200/60 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          placeholder={t("placeholder")}
        />
        {errors.email && <span className="text-xs text-rose-500">{errors.email.message}</span>}
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-500 to-sky-500 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? t("sending") : t("submit")}
      </button>
    </form>
  );
};