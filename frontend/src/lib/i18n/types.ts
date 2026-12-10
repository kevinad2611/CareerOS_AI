export type Locale = "vi" | "en";

export const DEFAULT_LOCALE: Locale = "vi";
export const LOCALE_COOKIE_NAME = "careeros_locale";
export const LOCALE_STORAGE_KEY = "careeros_locale";

export function normalizeLocale(value: string | null | undefined): Locale {
  return value === "en" ? "en" : "vi";
}
