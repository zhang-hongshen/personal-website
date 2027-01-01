import { useTranslation } from "react-i18next";

import { LANGUAGES, localizedPath } from "~/lib/languages";
import { pageMetadata, SERIES, SITE_NAME, SITE_URL, type PageId } from "~/lib/site";

export function PageMeta({ page }: { page: PageId | "404" }) {
    const { t, i18n } = useTranslation();
    if (page === "404") {
        return (
            <>
                <title>{`${t("common.not_found.title")} · ${SITE_NAME}`}</title>
                <meta name="robots" content="noindex, follow" />
            </>
        );
    }

    const { path, title, description, canonical, markdown, image, imageWidth, imageHeight, jsonLd } =
        pageMetadata(page, i18n.language, t);
    const locale = LANGUAGES.find(({ code }) => code === i18n.language)!;
    const profile = page === "resume";
    return (
        <>
            <title>{title}</title>
            <meta name="description" content={description} />
            <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
            <link rel="canonical" href={canonical} />
            {LANGUAGES.map(({ code }) => (
                <link key={code} rel="alternate" hrefLang={code} href={SITE_URL + localizedPath(path, code)} />
            ))}
            <link rel="alternate" hrefLang="x-default" href={SITE_URL + path} />
            <link rel="alternate" type="text/markdown" title={`${title} (Markdown)`} href={markdown} />

            <meta property="og:type" content={profile ? "profile" : "website"} />
            <meta property="og:site_name" content={SERIES} />
            {profile && (
                <>
                    <meta property="profile:first_name" content="Hongshen" />
                    <meta property="profile:last_name" content="Zhang" />
                    <meta property="profile:username" content="zhang-hongshen" />
                </>
            )}
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={canonical} />
            <meta property="og:locale" content={locale.og} />
            {LANGUAGES.filter((l) => l !== locale).map(({ og }) => (
                <meta key={og} property="og:locale:alternate" content={og} />
            ))}
            <meta property="og:image" content={image} />
            <meta property="og:image:type" content="image/png" />
            <meta property="og:image:width" content={String(imageWidth)} />
            <meta property="og:image:height" content={String(imageHeight)} />
            <meta property="og:image:alt" content={title} />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={image} />
            <meta name="twitter:image:alt" content={title} />

            <script type="application/ld+json" dangerouslySetInnerHTML={{
                __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
            }} />
        </>
    );
}
