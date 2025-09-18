import { defaultLocale, locales } from "./src/i18n/locales";
import { defineConfig } from "next-intl";

export default defineConfig({
  locales,
  defaultLocale,
  localePrefix: "always",
});