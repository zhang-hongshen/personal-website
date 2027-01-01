import type { TFunction } from "i18next";
import { LANGUAGES, localizedPath, markdownPath } from "./languages";
import { PRODUCT_GROUPS } from "./products";
import siteData from "./site-data.json";

export type ProductSeoId = keyof typeof siteData.products;
export type PageId = ProductSeoId | "home" | "resume";

type ProductSeoEntry = {
    name: string;
    category: string;
    labelKey: string;
    repo: string;
    cliRepo?: string;
    applicationCategory: string;
    connectedTo?: string[];
    connectedBy?: string[];
    featureKeys: string[][];
    stepsTitleKey?: string;
    stepsKeys?: string[][];
};

const rawEnvUrl =
    (typeof process !== "undefined" ? process.env?.SITE_URL : undefined) ||
    import.meta.env.VITE_SITE_URL ||
    siteData.defaultSiteUrl;

export const SITE_URL = rawEnvUrl.replace(/\/+$/, "");
export const SITE_NAME = siteData.siteName;
export const SERIES = siteData.series;
export const AUTHOR = siteData.author;

export function getProductSeo(id: string): ProductSeoEntry {
    const entry = siteData.products[id as ProductSeoId];
    if (!entry) throw new Error(`Missing SEO config for product: ${id}`);
    return entry;
}

const person = { "@id": `${SITE_URL}/#person` };
const website = { "@id": `${SITE_URL}/#website` };
const brand = { "@type": "Brand", "@id": `${SITE_URL}/#siva`, name: SERIES };
const appId = (id: string) => `${SITE_URL}/products/${id}/#app`;

export function pageMetadata(page: PageId, language: string, t: TFunction) {
    const home = page === "home";
    const profile = page === "resume";
    const product = home || profile ? undefined : getProductSeo(page);
    const path = home ? "/" : profile ? "/resume/" : `/products/${page}/`;
    const title = product
        ? `${product.name} — ${t(product.labelKey)} · ${SERIES}`
        : profile
            ? `${AUTHOR.name} — ${t("about.meta.title")}`
            : `${SERIES} — ${t("home.meta.title")}`;
    const description = t(`${profile ? "about" : page}.meta.description`);
    const url = (base: string) => SITE_URL + localizedPath(base, language);
    const canonical = url(path);
    const image = `${SITE_URL}/assets/social/${page}.png`;
    const pageId = `${canonical}#webpage`;
    const breadcrumbId = `${canonical}#breadcrumb`;

    const graph: Record<string, unknown>[] = [
        {
            "@type": "WebSite",
            ...website,
            name: SERIES,
            alternateName: `${SERIES} · ${SITE_NAME}`,
            url: `${SITE_URL}/`,
            inLanguage: LANGUAGES.map(({ code }) => code),
            publisher: person,
        },
        {
            "@type": "Person",
            ...person,
            name: AUTHOR.name,
            alternateName: AUTHOR.alternateName,
            url: url("/resume/"),
            sameAs: [AUTHOR.github],
            ...(profile && {
                email: `mailto:${AUTHOR.email}`,
                jobTitle: AUTHOR.jobTitle,
                description,
                knowsLanguage: AUTHOR.knowsLanguage,
                knowsAbout: AUTHOR.knowsAbout,
                worksFor: { "@type": "Organization", name: t("about.china_mobile") },
                alumniOf: AUTHOR.alumniOf.map((school) => ({
                    "@type": "CollegeOrUniversity", name: school.name, sameAs: school.url,
                })),
                hasCredential: AUTHOR.alumniOf.map((school) => ({
                    "@type": "EducationalOccupationalCredential",
                    credentialCategory: "degree",
                    name: school.degree,
                    recognizedBy: { "@type": "CollegeOrUniversity", name: school.name },
                })),
                award: (t("about.honors", { returnObjects: true }) as { name: string; date: string }[])
                    .map((honor) => `${honor.name} (${honor.date})`),
                mainEntityOfPage: { "@id": pageId },
            }),
        },
        {
            "@type": home ? "CollectionPage" : profile ? "ProfilePage" : "WebPage",
            "@id": pageId,
            name: title,
            description,
            url: canonical,
            inLanguage: language,
            isPartOf: website,
            author: person,
            image,
            dateModified: profile ? "2026-09-19" : siteData.lastUpdated,
            mainEntity: profile ? person : { "@id": home ? `${canonical}#apps` : appId(page) },
            ...(!home && { breadcrumb: { "@id": breadcrumbId } }),
            ...(product?.stepsKeys && { hasPart: { "@id": `${canonical}#howto` } }),
        },
    ];

    if (home) {
        const ids = PRODUCT_GROUPS.flatMap(({ products }) => products.map(({ id }) => id));
        graph.push({
            "@type": "ItemList",
            "@id": `${canonical}#apps`,
            name: title,
            numberOfItems: ids.length,
            itemListElement: ids.map((id, index) => {
                const app = getProductSeo(id);
                return {
                    "@type": "ListItem",
                    position: index + 1,
                    item: {
                        "@type": "SoftwareApplication",
                        "@id": appId(id),
                        name: app.name,
                        url: url(`/products/${id}/`),
                        description: t(`${id}.tagline`),
                        applicationCategory: app.applicationCategory,
                        applicationSubCategory: t(app.labelKey),
                        author: person,
                        brand,
                    },
                };
            }),
        });
    } else {
        graph.push({
            "@type": "BreadcrumbList",
            "@id": breadcrumbId,
            itemListElement: [
                { "@type": "ListItem", position: 1, name: t("common.nav.home"), item: url("/") },
                { "@type": "ListItem", position: 2, name: product?.name ?? t("common.nav.about"), item: canonical },
            ],
        });
    }

    if (product) {
        const repo = `https://github.com/${product.repo}`;
        const downloadUrl = `${repo}/releases/latest`;
        const related = [...(product.connectedTo ?? []), ...(product.connectedBy ?? [])];
        graph.push({
            "@type": "SoftwareApplication",
            "@id": appId(page),
            name: product.name,
            description,
            url: canonical,
            mainEntityOfPage: { "@id": pageId },
            image,
            brand,
            author: person,
            applicationCategory: product.applicationCategory,
            applicationSubCategory: t(product.labelKey),
            featureList: product.featureKeys.map(([heading, body]) => `${t(heading)} — ${t(body)}`),
            downloadUrl,
            releaseNotes: `${repo}/releases`,
            sameAs: [repo],
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD", url: downloadUrl },
            ...(related.length > 0 && { mentions: related.map((id) => ({
                "@type": "SoftwareApplication", "@id": appId(id), name: getProductSeo(id).name, url: url(`/products/${id}/`),
            })) }),
            ...(product.cliRepo && {
                softwareAddOn: {
                    "@type": "SoftwareApplication",
                    name: `${product.name} CLI`,
                    url: `https://github.com/${product.cliRepo}`,
                    applicationCategory: "DeveloperApplication",
                    author: person,
                },
            }),
        });

        if (product.stepsTitleKey && product.stepsKeys) {
            graph.push({
                "@type": "HowTo",
                "@id": `${canonical}#howto`,
                name: `${product.name} — ${t(product.stepsTitleKey)}`,
                inLanguage: language,
                step: product.stepsKeys.map(([heading, body], index) => ({
                    "@type": "HowToStep", position: index + 1, name: t(heading), text: t(body),
                })),
            });
        }
    }

    return {
        path, title, description, canonical, image,
        imageWidth: siteData.ogImageWidth,
        imageHeight: siteData.ogImageHeight,
        markdown: SITE_URL + markdownPath(path, language),
        jsonLd: { "@context": "https://schema.org", "@graph": graph },
    };
}
