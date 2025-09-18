"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/navigation";
import { locales } from "@/i18n/locales";

export const LocaleSwitcher = () => {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("locale");

  const handleSwitch = (targetLocale: string) => {
    router.replace(pathname, { locale: targetLocale });
  };

  return (
    <div className="flex items-center gap-1 rounded-full border border-slate-200/50 bg-white/60 p-1 text-xs backdrop-blur dark:border-slate-700/50 dark:bg-slate-900/60">
      {locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => handleSwitch(loc)}
          className={`rounded-full px-3 py-1 font-semibold transition ${
            loc === locale
              ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
          }`}
        >
          {t(loc)}
        </button>
      ))}
    </div>
  );
};