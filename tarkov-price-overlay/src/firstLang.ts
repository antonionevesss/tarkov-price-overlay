// New installs use English. The OS language is kept for the one-time setup metric.

export type UiLang = "ko" | "en" | "ru" | "zh";

/** Returns the first OS language tag for telemetry and English for the initial UI. */
export function pickUiLang(langs: readonly string[] | null | undefined): { lang: UiLang; os: string } {
  const first = (langs ?? []).find((l) => typeof l === "string" && l.trim()) ?? "";
  const os = first.trim().toLowerCase().split(/[-_]/)[0].replace(/[^a-z]/g, "").slice(0, 3);
  return { lang: "en", os };
}

const ENGLISH_FIRST_MIGRATION_KEY = "tarkov.langEnglishFirst.v1";

export function migrateUiLangToEnglishFirst(
  lang: UiLang,
  storage: Pick<Storage, "getItem" | "setItem">,
): UiLang {
  if (storage.getItem(ENGLISH_FIRST_MIGRATION_KEY) === "1") return lang;
  storage.setItem(ENGLISH_FIRST_MIGRATION_KEY, "1");
  return lang === "ko" ? "en" : lang;
}
