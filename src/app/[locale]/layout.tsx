import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AppProviders } from "@/components/providers/AppProviders";
import { LocaleHydrator } from "@/components/providers/LocaleHydrator";
import { locales } from "@/i18n/locales";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as (typeof locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await import(`@/messages/${locale}.json`)
    .then((mod) => mod.default)
    .catch(() => notFound());

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <AppProviders>
        <LocaleHydrator locale={locale} />
        {children}
      </AppProviders>
    </NextIntlClientProvider>
  );
}
