import { getRequestConfig } from "next-intl/server";
import { defaultLocale } from "@/i18n/locales";

type Messages = typeof import("@/messages/en.json");

type RequestParams = {
  locale: string;
};

export default getRequestConfig(async ({ locale }: RequestParams) => {
  const localeToUse = locale || defaultLocale;
  const messages: Messages = (await import(`@/messages/${localeToUse}.json`)).default;

  return {
    locale: localeToUse,
    messages,
  };
});
