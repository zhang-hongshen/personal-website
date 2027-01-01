// Shared by routing, prerendering, page metadata and the Markdown exporter.
export const LANGUAGES = [
    { code: "zh-CN", name: "简体中文", og: "zh_CN", match: ["zh-cn", "zh-sg", "zh-hans", "zh"] },
    { code: "zh-TW", name: "繁體中文", og: "zh_TW", match: ["zh-tw", "zh-hk", "zh-mo", "zh-hant"] },
    { code: "en", name: "English", og: "en_US", match: ["en"] },
    { code: "ja", name: "日本語", og: "ja_JP", match: ["ja"] },
    { code: "ko", name: "한국어", og: "ko_KR", match: ["ko"] },
    { code: "de", name: "Deutsch", og: "de_DE", match: ["de"] },
    { code: "fr", name: "Français", og: "fr_FR", match: ["fr"] },
    { code: "es", name: "Español", og: "es_ES", match: ["es"] },
    { code: "pt-BR", name: "Português", og: "pt_BR", match: ["pt-br", "pt"] },
];
export const FALLBACK = "en";

export function localizedPath(path: string, language: string) {
    return language === FALLBACK ? path : `/${language.toLowerCase()}${path}`;
}

export function splitPath(pathname: string) {
    const first = pathname.split("/")[1]?.toLowerCase();
    const locale = LANGUAGES.find(({ code }) => code !== FALLBACK && code.toLowerCase() === first);
    const path = locale ? pathname.slice(first.length + 1) || "/" : pathname;
    return { locale, path };
}

export function markdownPath(path: string, language: string) {
    return localizedPath(path === "/" ? "/index.md" : path.replace(/\/$/, "") + ".md", language);
}
