import { createNavigation } from "next-intl/navigation";
import { locales } from "@/i18n/locales";

export const { Link, usePathname, useRouter, redirect, permanentRedirect, getPathname } = createNavigation({
  locales,
  localePrefix: "always",
});