import { Link } from "@/navigation";
import { LocaleSwitcher } from "@/components/navigation/LocaleSwitcher";
import { getTranslations } from "next-intl/server";

export default async function LandingPage() {
  const t = await getTranslations({ namespace: "landing" });

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-20 h-64 w-64 rounded-full bg-cyan-400/30 blur-3xl" />
        <div className="absolute right-0 top-10 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-purple-500/20 blur-[120px]" />
      </div>
      <header className="relative z-10 flex items-center justify-between px-10 py-8">
        <div>
          <span className="text-xs uppercase tracking-[0.4em] text-slate-500 dark:text-slate-300">
            {t("badge")}
          </span>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">Nebula Mess</h1>
        </div>
        <div className="flex items-center gap-4">
          <LocaleSwitcher />
          <Link
            href="/login"
            className="rounded-full border border-slate-200/60 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-200"
          >
            {t("signin")}
          </Link>
        </div>
      </header>
      <main className="relative z-10 mx-auto flex max-w-6xl flex-col gap-16 px-6 pb-20 pt-10 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
        <div className="space-y-8">
          <h2 className="text-4xl font-semibold leading-tight text-slate-900 dark:text-white md:text-5xl">
            {t("headline")}
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300">{t("subheadline")}</p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white shadow-lg transition hover:opacity-90"
            >
              {t("ctaPrimary")}
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300/80 px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-slate-700 transition hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-200"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
          <ul className="grid gap-3 text-sm text-slate-600 dark:text-slate-300">
            {t.raw("features").map((item: string) => (
              <li
                key={item}
                className="flex items-center gap-3 rounded-2xl border border-slate-200/60 bg-white/60 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/50"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 text-xs font-semibold text-white shadow"
                  aria-hidden
                >
                  ÃƒÂ¢Ã‹Å“Ã¢â‚¬Â 
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-br from-white/60 via-cyan-100/40 to-purple-200/40 shadow-2xl dark:from-slate-900/60 dark:via-slate-800/50 dark:to-indigo-900/20" />
          <div className="rounded-3xl border border-white/60 bg-white/70 p-8 shadow-2xl backdrop-blur-xl dark:border-slate-700/40 dark:bg-slate-900/70">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {t("preview.title")}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t("preview.subtitle")}</p>
            <div className="mt-6 space-y-4 text-sm text-slate-600 dark:text-slate-300">
              <div className="rounded-2xl border border-slate-200/60 bg-white/80 p-4 dark:border-slate-700/50 dark:bg-slate-900/50">
                <p className="text-xs uppercase tracking-[0.4em] text-slate-500 dark:text-slate-400">
                  {t("preview.mealRate.label")}
                </p>
                <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">
                  {t("preview.mealRate.value")}
                </p>
                <p className="mt-1 text-xs text-emerald-500">{t("preview.mealRate.delta")}</p>
              </div>
              <div className="flex gap-3">
                <div className="flex-1 rounded-2xl border border-slate-200/60 bg-white/80 p-4 dark:border-slate-700/50 dark:bg-slate-900/50">
                  <p className="text-xs uppercase tracking-[0.4em] text-slate-500 dark:text-slate-400">
                    {t("preview.expenses")}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">ÃƒÂ Ã‚Â§Ã‚Â³ 12,540</p>
                </div>
                <div className="flex-1 rounded-2xl border border-slate-200/60 bg-white/80 p-4 dark:border-slate-700/50 dark:bg-slate-900/50">
                  <p className="text-xs uppercase tracking-[0.4em] text-slate-500 dark:text-slate-400">
                    {t("preview.meals")}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">128</p>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/60 bg-white/80 p-4 dark:border-slate-700/50 dark:bg-slate-900/50">
                <p className="text-xs uppercase tracking-[0.4em] text-slate-500 dark:text-slate-400">
                  {t("preview.notifications")}
                </p>
                <ul className="mt-3 space-y-2 text-xs">
                  {t.raw("preview.notificationItems").map((item: string) => (
                    <li key={item} className="rounded-xl bg-slate-900/5 px-3 py-2 dark:bg-white/5">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
