const englishCatalog = "https://www.duolingo.com/p/";
const cantoneseCatalog = "https://blog.duolingo.com/chinese-languages/";
const catalanCatalog = "https://es.duolingo.com/enroll/ca/es/Aprender-catalan";
const zuluCatalog = "https://www.duolingo.com/enroll/zu/en/Leer-Zulu";
const catalogChecked = "2026-12-10";

// The language catalog describes course targets, independently of site editions.
// Use normal platform script fonts until a licensed local face has been reviewed.
const listedTargets = [
  ["en", "en", "English", "English"],
  ["es", "es", "Español", "Spanish"], ["fr", "fr", "Français", "French"],
  ["de", "de", "Deutsch", "German"], ["it", "it", "Italiano", "Italian"],
  ["pt", "pt", "Português", "Portuguese"], ["nl", "nl", "Nederlands", "Dutch"],
  ["ja", "ja", "日本語", "Japanese"], ["ar", "ar", "العربية", "Arabic", "rtl"],
  ["cs", "cs", "Čeština", "Czech"], ["cy", "cy", "Cymraeg", "Welsh"],
  ["da", "da", "Dansk", "Danish"], ["el", "el", "Ελληνικά", "Greek"],
  ["eo", "eo", "Esperanto", "Esperanto"], ["fi", "fi", "Suomi", "Finnish"],
  ["ga", "ga", "Gaeilge", "Irish"], ["gd", "gd", "Gàidhlig", "Scottish Gaelic"],
  ["he", "he", "עברית", "Hebrew", "rtl"], ["hi", "hi", "हिन्दी", "Hindi"],
  ["ht", "ht", "Kreyòl ayisyen", "Haitian Creole"], ["hu", "hu", "Magyar", "Hungarian"],
  ["hv", "art-x-valyrian", "Valyrio Uēpo", "High Valyrian"],
  ["haw", "haw", "ʻŌlelo Hawaiʻi", "Hawaiian"], ["id", "id", "Bahasa Indonesia", "Indonesian"],
  ["ko", "ko", "한국어", "Korean"], ["la", "la", "Latina", "Latin"],
  ["nb", "nb", "Norsk bokmål", "Norwegian Bokmål"], ["nv", "nv", "Diné bizaad", "Navajo"],
  ["pl", "pl", "Polski", "Polish"], ["ro", "ro", "Română", "Romanian"],
  ["ru", "ru", "Русский", "Russian"], ["sv", "sv", "Svenska", "Swedish"],
  ["sw", "sw", "Kiswahili", "Swahili"], ["tlh", "tlh", "tlhIngan Hol", "Klingon"],
  ["tr", "tr", "Türkçe", "Turkish"], ["uk", "uk", "Українська", "Ukrainian"],
  ["vi", "vi", "Tiếng Việt", "Vietnamese"], ["yi", "yi", "ייִדיש", "Yiddish", "rtl"],
  ["zh", "zh-Hans", "简体中文", "Mandarin Chinese"],
  ["zu", "zu", "isiZulu", "Zulu", "ltr", zuluCatalog],
  ["ca", "ca", "Català", "Catalan", "ltr", catalanCatalog],
  ["yue", "yue-Hant", "粵語", "Cantonese", "ltr", cantoneseCatalog],
];

const checkedTargets = listedTargets.map(([id, locale, autonym, name, dir = "ltr", source = englishCatalog]) =>
  Object.freeze({id, locale, autonym, name, dir, source, checked: catalogChecked, catalogStatus: "listed", fallback: "en", font: "system"}));

export const languageTargets = Object.freeze([
  ...checkedTargets,
  ...[
    ["gn", "gn", "Avañe’ẽ", "Guaraní", "https://www.duolingo.com/courses/all"],
    ["wuu", "wuu-Hans", "上海话", "Shanghainese", cantoneseCatalog],
  ].map(([id, locale, autonym, name, source]) => Object.freeze({
    id, locale, autonym, name, dir: "ltr", source, checked: catalogChecked,
    catalogStatus: "confirmation-needed", fallback: "en", font: "system",
  })),
].sort((a, b) => a.name.localeCompare(b.name, "en")));

export const languageFor = locale => languageTargets.find(target => target.locale === locale);
