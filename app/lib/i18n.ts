import { createInstance } from "i18next";
import { FALLBACK, type LANGUAGES } from "./languages";
import de from "~/locales/de.json";
import en from "~/locales/en.json";
import es from "~/locales/es.json";
import fr from "~/locales/fr.json";
import ja from "~/locales/ja.json";
import ko from "~/locales/ko.json";
import ptBR from "~/locales/pt-BR.json";
import zhCN from "~/locales/zh-CN.json";
import zhTW from "~/locales/zh-TW.json";

export const LANGUAGE_KEY = "selectedLanguage";

// Self-contained so root.tsx can also inline it into <head> (via toString) and hide
// the page before first paint when the visitor's language isn't the prerendered one.
export function detectLanguage(languages: typeof LANGUAGES, fallback: string, key: string): string {
    try {
        const stored = localStorage.getItem(key);
        if (languages.some((l) => l.code === stored)) return stored as string;
    } catch (e) { /* storage unavailable */ }
    const preferred = (navigator.languages || [navigator.language || ""]).map((l) => l.toLowerCase());
    for (const pref of preferred) {
        // Most specific prefix wins, so zh-TW is not caught by plain "zh".
        const hits: [number, string][] = [];
        for (const l of languages) for (const m of l.match) if (pref.indexOf(m) === 0) hits.push([m.length, l.code]);
        if (hits.length) return hits.sort((a, b) => b[0] - a[0])[0][1];
    }
    return fallback;
}

const resources = {
    en: { translation: en },
    "zh-CN": { translation: zhCN },
    "zh-TW": { translation: zhTW },
    ja: { translation: ja },
    ko: { translation: ko },
    de: { translation: de },
    fr: { translation: fr },
    es: { translation: es },
    "pt-BR": { translation: ptBR },
};

// A per-render instance keeps concurrent prerenders from changing each other's language.
export function createI18n(language: string) {
    const instance = createInstance();
    instance.init({
        resources,
        lng: language,
        fallbackLng: FALLBACK,
        initAsync: false,
        interpolation: { escapeValue: false, prefix: "{", suffix: "}" },
    });
    return instance;
}
