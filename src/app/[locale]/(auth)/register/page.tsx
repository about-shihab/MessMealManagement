"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { LocaleSwitcher } from "@/components/navigation/LocaleSwitcher";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useRouter } from "@/navigation";

const schema = z
  .object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const t = useTranslations("auth");
  const router = useRouter();
  const { register: registerUser, signInWithGoogle } = useAuth();
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await registerUser(values.email, values.password, values.name);
      reset();
      router.replace("/dashboard");
    } catch {
      // Errors are surfaced via toast in the auth context.
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsGoogleSigningIn(true);
      await signInWithGoogle();
      router.replace("/dashboard");
    } catch {
      // Errors are surfaced via toast in the auth context.
    } finally {
      setIsGoogleSigningIn(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-900 via-slate-950 to-black text-slate-100">
      <header className="flex items-center justify-between px-8 py-6">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-slate-400">
            {t("welcome")}
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Nebula Mess</h1>
        </div>
        <LocaleSwitcher />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-16">
        <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-10 shadow-2xl backdrop-blur-xl">
          <div className="absolute left-10 top-10 h-28 w-28 rounded-full bg-emerald-400/30 blur-3xl" />
          <div className="absolute -right-10 -top-16 h-36 w-36 rounded-full bg-purple-500/40 blur-3xl" />
          <h2 className="text-2xl font-semibold text-white">{t("createAccount")}</h2>
          <p className="mt-2 text-sm text-slate-300">{t("createAccountSubtitle")}</p>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleSigningIn || isSubmitting}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGoogleSigningIn ? "Signing in..." : "Continue with Google"}
          </button>

          <div className="mt-6 flex items-center gap-4 text-xs uppercase tracking-[0.3em] text-white/60">
            <span className="h-px flex-1 bg-white/20" />
            <span>{"or"}</span>
            <span className="h-px flex-1 bg-white/20" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                {t("fullName")}
              </label>
              <input
                type="text"
                {...register("name")}
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-white outline-none focus:border-emerald-400 focus:bg-white/20"
                placeholder="Alex Mercer"
              />
              {errors.name && (
                <span className="text-xs text-rose-300">{errors.name.message}</span>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                {t("email")}
              </label>
              <input
                type="email"
                {...register("email")}
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-white outline-none focus:border-cyan-400 focus:bg-white/20"
                placeholder="you@example.com"
              />
              {errors.email && (
                <span className="text-xs text-rose-300">{errors.email.message}</span>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                {t("password")}
              </label>
              <input
                type="password"
                {...register("password")}
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-white outline-none focus:border-indigo-400 focus:bg-white/20"
                placeholder="********"
              />
              {errors.password && (
                <span className="text-xs text-rose-300">{errors.password.message}</span>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                {t("confirmPassword")}
              </label>
              <input
                type="password"
                {...register("confirmPassword")}
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-white outline-none focus:border-purple-400 focus:bg-white/20"
                placeholder="********"
              />
              {errors.confirmPassword && (
                <span className="text-xs text-rose-300">{errors.confirmPassword.message}</span>
              )}
            </div>
            <button
              type="submit"
              disabled={isSubmitting || isGoogleSigningIn}
              className="mt-6 w-full rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-500 to-indigo-500 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? t("creating") : t("createAccountCTA")}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            {t("haveAccount")}{" "}
            <Link href="/login" className="text-cyan-300 hover:text-cyan-100">
              {t("signIn")}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
