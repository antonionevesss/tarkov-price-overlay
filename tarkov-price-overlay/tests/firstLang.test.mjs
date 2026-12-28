import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/firstLang.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2020 },
});
const { migrateUiLangToEnglishFirst, pickUiLang } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

test("English is the first-run UI for every OS language", () => {
  assert.deepEqual(pickUiLang(["ko-KR", "ko"]), { lang: "en", os: "ko" });
  assert.deepEqual(pickUiLang(["en-US", "en"]), { lang: "en", os: "en" });
  assert.deepEqual(pickUiLang(["en-GB"]), { lang: "en", os: "en" });
  assert.deepEqual(pickUiLang(["ru-RU", "ru"]), { lang: "en", os: "ru" });
  assert.deepEqual(pickUiLang(["zh-CN"]), { lang: "en", os: "zh" });
  assert.deepEqual(pickUiLang(["zh-TW"]), { lang: "en", os: "zh" });
  assert.deepEqual(pickUiLang(["de-DE", "en-US"]), { lang: "en", os: "de" });
  assert.deepEqual(pickUiLang(["ja-JP"]), { lang: "en", os: "ja" });
});

test("unsupported and Russian-family OS languages keep the English first-run UI", () => {
  for (const l of ["be-BY", "kk-KZ", "ky-KG", "uz-UZ", "tg-TJ"]) assert.equal(pickUiLang([l]).lang, "en", l);
  assert.equal(pickUiLang(["uk-UA"]).lang, "en");
});

test("the first OS language is retained for telemetry", () => {
  assert.deepEqual(pickUiLang(["en-US", "ko-KR"]), { lang: "en", os: "en" });
  assert.deepEqual(pickUiLang(["ko-KR", "en-US"]), { lang: "en", os: "ko" });
});

test("unknown or empty OS language lists still use English", () => {
  assert.deepEqual(pickUiLang([]), { lang: "en", os: "" });
  assert.deepEqual(pickUiLang(undefined), { lang: "en", os: "" });
  assert.deepEqual(pickUiLang(["", "  "]), { lang: "en", os: "" });
  assert.equal(pickUiLang(["x-invalid!!"]).os.length <= 3, true);
});

test("existing Korean default migrates to English once and later choices persist", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };

  assert.equal(migrateUiLangToEnglishFirst("ko", storage), "en");
  assert.equal(migrateUiLangToEnglishFirst("ko", storage), "ko");
});

test("existing non-Korean language choices are preserved by migration", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };

  assert.equal(migrateUiLangToEnglishFirst("ru", storage), "ru");
});
