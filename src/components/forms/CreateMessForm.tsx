"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useRouter } from "@/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { createMess } from "@/lib/firebase/services";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "react-hot-toast";

const schema = z.object({
  name: z.string().min(3),
  language: z.enum(["en", "bn"]),
});

type FormValues = z.infer<typeof schema>;

export const CreateMessForm = () => {
  const t = useTranslations("forms.createMess");
  const router = useRouter();
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { language: "en" },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user?.uid || !user.email) {
      toast.error(t("errors.auth"));
      return;
    }
    try {
      await createMess({
        name: values.name,
        managerUid: user.uid,
        managerEmail: user.email,
        managerDisplayName: user.displayName ?? "",
        defaultLanguage: values.language,
      });
      toast.success(t("success"));
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error(t("errors.generic"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("name")}*
        </label>
        <input
          type="text"
          {...register("name")}
          className="w-full rounded-2xl border border-slate-200/60 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
          placeholder={t("placeholder")}
        />
        {errors.name && (
          <span className="text-xs text-rose-500">{errors.name.message}</span>
        )}
      </div>
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500 dark:text-slate-300">
          {t("language")}
        </label>
        <select
          {...register("language")}
          className="w-full rounded-2xl border border-slate-200/60 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700/60 dark:bg-slate-900/60 dark:text-white"
        >
          <option value="en">English</option>
          <option value="bn">বাংলা</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? t("creating") : t("submit")}
      </button>
    </form>
  );
};
