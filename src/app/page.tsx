import { defaultLocale, locales } from "@/i18n/locales";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

type AppLocale = (typeof locales)[number];

function matchLocale(candidate: string): AppLocale | null {
  for (const locale of locales) {
    if (candidate === locale) {
      return locale;
    }

    const [languageCode] = candidate.split("-");
    if (languageCode === locale) {
      return locale;
    }
  }

  return null;
}

function resolvePreferredLocale(): AppLocale {
  const acceptLanguage = headers().get("accept-language");
  if (!acceptLanguage) {
    return defaultLocale;
  }

  const candidates = acceptLanguage
    .split(",")
    .map((part) => part.split(";")[0]?.trim().toLowerCase())
    .filter(Boolean) as string[];

  for (const candidate of candidates) {
    const match = matchLocale(candidate);
    if (match) {
      return match;
    }
  }

  return defaultLocale;
}

export default function RootPage() {
  const locale = resolvePreferredLocale();
  redirect(`/${locale}`);
}
