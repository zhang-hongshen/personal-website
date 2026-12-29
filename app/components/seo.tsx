import { useTranslation } from "react-i18next";

import { absoluteUrl, markdownUrlFor, OG_IMAGE, SITE_NAME } from "~/lib/site";

type PageMetaProps = {
    title: string;
    description?: string;
    path?: string;
    type?: "website" | "profile";
    keywords?: string[];
    imageAlt?: string;
    noIndex?: boolean;
    jsonLd?: Record<string, unknown>;
};

const OG_LOCALES: Record<string, string> = {
    en: "en_US",
    "zh-CN": "zh_CN",
    "zh-TW": "zh_TW",
    ja: "ja_JP",
    ko: "ko_KR",
    de: "de_DE",
    fr: "fr_FR",
    es: "es_ES",
    "pt-BR": "pt_BR",
};

function serializeJsonLd(data: Record<string, unknown>): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Emits SEO, Open Graph, Twitter Card, canonical, Markdown alternate, and JSON-LD tags
 * into <head> (React 19 automatically hoists <title>, <meta>, and <link> elements).
 */
export function PageMeta({
    title,
    description,
    path,
    type = "website",
    keywords,
    imageAlt,
    noIndex = false,
    jsonLd,
}: PageMetaProps) {
    const { i18n } = useTranslation();
    const canonical = path ? absoluteUrl(path) : undefined;
    const markdownAlternate = path && !noIndex ? markdownUrlFor(path) : undefined;
    const ogLocale = OG_LOCALES[i18n.language] ?? "en_US";
    const alternateOgLocales = Object.values(OG_LOCALES).filter((loc) => loc !== ogLocale);
    const resolvedImageAlt = imageAlt ?? title;

    return (
        <>
            <title>{title}</title>
            {description && <meta name="description" content={description} />}
            {keywords && keywords.length > 0 && <meta name="keywords" content={keywords.join(", ")} />}
            <meta
                name="robots"
                content={
                    noIndex
                        ? "noindex, follow"
                        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
                }
            />
            {canonical && !noIndex && <link rel="canonical" href={canonical} />}
            {markdownAlternate && (
                <link rel="alternate" type="text/markdown" title={`${title} (Markdown)`} href={markdownAlternate} />
            )}

            {!noIndex && (
                <>
                    <meta property="og:type" content={type} />
                    <meta property="og:site_name" content={SITE_NAME} />
                    {type === "profile" && (
                        <>
                            <meta property="profile:first_name" content="Hongshen" />
                            <meta property="profile:last_name" content="Zhang" />
                            <meta property="profile:username" content="zhang-hongshen" />
                        </>
                    )}
                    <meta property="og:title" content={title} />
                    {description && <meta property="og:description" content={description} />}
                    {canonical && <meta property="og:url" content={canonical} />}
                    <meta property="og:locale" content={ogLocale} />
                    {alternateOgLocales.map((loc) => (
                        <meta key={loc} property="og:locale:alternate" content={loc} />
                    ))}
                    <meta property="og:image" content={OG_IMAGE.url} />
                    <meta property="og:image:width" content={String(OG_IMAGE.width)} />
                    <meta property="og:image:height" content={String(OG_IMAGE.height)} />
                    <meta property="og:image:alt" content={resolvedImageAlt} />

                    <meta name="twitter:card" content="summary_large_image" />
                    <meta name="twitter:title" content={title} />
                    {description && <meta name="twitter:description" content={description} />}
                    <meta name="twitter:image" content={OG_IMAGE.url} />
                    <meta name="twitter:image:alt" content={resolvedImageAlt} />
                </>
            )}

            {jsonLd && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
                />
            )}
        </>
    );
}
