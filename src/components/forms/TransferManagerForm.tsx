"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { transferManagerRole } from "@/lib/firebase/services";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "react-hot-toast";
import type { MemberProfile } from "@/types";

const schema = z.object({
  memberUid: z.string().min(1),
});

type FormValues = z.infer<typeof schema>;

interface TransferManagerFormProps {
  messId: string;
  members: MemberProfile[];
}

export const TransferManagerForm = ({ messId, members }: TransferManagerFormProps) => {
  const t = useTranslations("forms.transferManager");
  const { user } = useAuth();
  const eligibleMembers = members.filter((member) => member.role === "member");

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    if (!user?.uid) {
      toast.error(t("errors.auth"));
      return;
    }
    try {
      await transferManagerRole(messId, values.memberUid, user.uid);
      toast.success(t("success"));
    } catch (error) {
      console.error(error);
      toast.error(t("errors.generic"));
    }
  };

  if (!eligibleMembers.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-300">{t("noMembers")}</p>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-sm">
      <label className="block text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
        {t("label")}
        <select
          {...register("memberUid")}
          className="mt-1 w-full rounded-2xl border border-slate-200/60 bg-white/80 px-3 py-2 text-slate-900 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
        >
          <option value="">{t("placeholder")}</option>
          {eligibleMembers.map((member) => (
            <option key={member.uid} value={member.uid}>
              {member.displayName}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-2xl bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? t("transferring") : t("submit")}
      </button>
    </form>
  );
};