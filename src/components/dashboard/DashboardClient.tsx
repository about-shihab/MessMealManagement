"use client";

import { useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/navigation";
import { Loader2, LogOut, Menu, RefreshCcw } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useMessData } from "@/hooks/useMessData";
import { CreateMessForm } from "@/components/forms/CreateMessForm";
import { GlowCard } from "@/components/ui/GlowCard";
import { LocaleSwitcher } from "@/components/navigation/LocaleSwitcher";
import { MetricCard } from "@/components/ui/MetricCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { InviteMemberForm } from "@/components/forms/InviteMemberForm";
import { MemberFixedCostForm } from "@/components/forms/MemberFixedCostForm";
import { ExpenseForm } from "@/components/forms/ExpenseForm";
import { MealEntryForm } from "@/components/forms/MealEntryForm";
import { MealRestrictionForm } from "@/components/forms/MealRestrictionForm";
import { MarketDateForm } from "@/components/forms/MarketDateForm";
import { TransferManagerForm } from "@/components/forms/TransferManagerForm";
import { MealRateChart } from "@/components/dashboard/MealRateChart";
import { ExpensesList } from "@/components/dashboard/ExpensesList";
import { MealActivityList } from "@/components/dashboard/MealActivityList";
import { NotificationsPanel } from "@/components/dashboard/NotificationsPanel";
import { MonthlyReportPanel } from "@/components/dashboard/MonthlyReportPanel";
import Link from "next/link";

export const DashboardClient = () => {
  const t = useTranslations("dashboard");
  const { user, loading, logout } = useAuth();
  const { profile, loading: profileLoading } = useUserProfile();
  const messId = profile?.messId;
  const router = useRouter();

  const {
    mess,
    members,
    expenses,
    meals,
    notifications,
    mealHistory,
    loading: messLoading,
  } = useMessData(messId);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  const currentMember = useMemo(
    () => members.find((member) => member.uid === user?.uid),
    [members, user?.uid]
  );
  const isManager = currentMember?.role === "manager";

  const totals = useMemo(() => {
    const totalExpenses = expenses.reduce(
      (sum, expense) => sum + Number(expense.amount || 0),
      0
    );
    const totalMeals = meals.reduce(
      (sum, meal) => sum + Number(meal.mealCount || 0),
      0
    );
    const fixedCosts = members.reduce(
      (sum, member) => sum + Number(member.fixedCosts?.total || 0),
      0
    );
    const mealRate = totalMeals ? totalExpenses / totalMeals : 0;
    return {
      totalExpenses,
      totalMeals,
      fixedCosts,
      mealRate,
    };
  }, [expenses, meals, members]);

  if (loading || profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!messId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-black to-slate-950 px-6 py-16 text-slate-100">
        <div className="mx-auto max-w-3xl">
          <GlowCard title={t("createMessTitle")}>
            <p>{t("createMessSubtitle")}</p>
            <CreateMessForm />
          </GlowCard>
          <div className="mt-8 text-sm text-slate-300">
            <p>
              {t("alreadyInvited")}{" "}
              <Link href="/dashboard" className="text-cyan-300 underline">
                {t("refreshLink")}
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (messLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/40 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200/40 bg-white/80 backdrop-blur-lg dark:border-slate-800/60 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-6">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-slate-500 dark:text-slate-300">
              Nebula Mess ï¿½ {mess?.name ?? ""}
            </p>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
              {t("title")}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <LocaleSwitcher />
            <button
              type="button"
              onClick={() => router.refresh()}
              className="flex items-center gap-2 rounded-full border border-slate-200/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-600 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700/60 dark:text-slate-200"
            >
              <RefreshCcw className="h-4 w-4" /> {t("refresh")}
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-slate-900 to-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white shadow-lg transition hover:opacity-90"
            >
              <LogOut className="h-4 w-4" /> {t("signOut")}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10">
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label={t("metrics.mealRate")}
            value={totals.mealRate ? totals.mealRate.toFixed(2) : "0.00"}
            hint={t("metrics.mealRateHint")}
            accent="cyan"
          />
          <MetricCard
            label={t("metrics.expenses")}
            value={totals.totalExpenses.toFixed(2)}
            hint={t("metrics.expensesHint")}
            accent="emerald"
          />
          <MetricCard
            label={t("metrics.meals")}
            value={totals.totalMeals.toString()}
            hint={t("metrics.mealsHint")}
            accent="violet"
          />
          <MetricCard
            label={t("metrics.fixed")}
            value={totals.fixedCosts.toFixed(2)}
            hint={t("metrics.fixedHint")}
            accent="amber"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <GlowCard title={t("chartTitle")}>
            <MealRateChart data={mealHistory} />
          </GlowCard>
          <GlowCard title={t("notificationsTitle")} subtle>
            <NotificationsPanel messId={messId} notifications={notifications} />
          </GlowCard>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <GlowCard title={t("expensesTitle")} subtle>
            <ExpensesList expenses={expenses} members={members} />
          </GlowCard>
          <GlowCard title={t("mealActivityTitle")} subtle>
            <MealActivityList meals={meals} members={members} />
          </GlowCard>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <GlowCard title={t("logExpense")}>
            <ExpenseForm messId={messId} />
          </GlowCard>
          <GlowCard title={t("logMeal")}>
            <MealEntryForm
              messId={messId}
              restriction={mess?.restrictedRange}
            />
          </GlowCard>
        </section>

        {isManager && (
          <section className="space-y-6">
            <SectionHeading
              label={t("manager.title")}
              caption={t("manager.caption")}
              actions={
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/60 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-600 dark:border-slate-700/60 dark:text-slate-200">
                  <Menu className="h-4 w-4" /> {t("manager.badge")}
                </span>
              }
            />
            <div className="grid gap-6 lg:grid-cols-3">
              <GlowCard title={t("manager.invite")}>
                <InviteMemberForm messId={messId} />
              </GlowCard>
              <GlowCard title={t("manager.mealRestriction")}>
                <MealRestrictionForm
                  messId={messId}
                  restriction={mess?.restrictedRange ?? undefined}
                />
              </GlowCard>
              <GlowCard title={t("manager.transfer")}>
                <TransferManagerForm messId={messId} members={members} />
              </GlowCard>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <GlowCard title={t("manager.fixedCosts")}>
                {
                  <div className="space-y-4">
                    {members.map((member) => (
                      <MemberFixedCostForm
                        key={member.uid}
                        messId={messId}
                        member={member}
                      />
                    ))}
                  </div>
                }
              </GlowCard>
              <GlowCard title={t("manager.marketDates")}>
                <div className="space-y-4">
                  {members.map((member) => (
                    <MarketDateForm
                      key={member.uid}
                      messId={messId}
                      member={member}
                    />
                  ))}
                </div>
              </GlowCard>
            </div>
            <GlowCard title={t("manager.reports")}>
              <MonthlyReportPanel messId={messId} />
            </GlowCard>
          </section>
        )}
      </main>
    </div>
  );
};
