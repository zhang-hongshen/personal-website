import en from "~/locales/en.json";
import siteData from "./site-data.json";

export type ProductSeoId = keyof typeof siteData.products;

export type ProductSeoEntry = {
    name: string;
    category: "ai" | "developer" | "media" | "productivity";
    role: string;
    repo: string;
    cliRepo?: string;
    applicationCategory: string;
    applicationSubCategory: string;
    operatingSystem: string;
    processorRequirements?: string;
    keywords: string[];
    connectedTo?: string[];
    connectedBy?: string[];
    featureKeys: [string, string][];
    stepsTitleKey?: string;
    stepsKeys?: [string, string][];
    requirementsKey: string;
};

const rawEnvUrl =
    (typeof process !== "undefined" ? process.env?.SITE_URL : undefined) ??
    (import.meta.env?.VITE_SITE_URL as string | undefined) ??
    siteData.defaultSiteUrl;

export const SITE_URL = rawEnvUrl.replace(/\/+$/, "");
export const SITE_NAME = siteData.siteName;
export const SERIES = siteData.series;
export const LAST_UPDATED = siteData.lastUpdated;
export const AUTHOR = siteData.author;
export const OG_IMAGE = {
    path: siteData.ogImage,
    url: `${SITE_URL}${siteData.ogImage}`,
    width: siteData.ogImageWidth,
    height: siteData.ogImageHeight,
};

export const SITE_LANGUAGES = ["en", "zh-CN", "zh-TW", "ja", "ko", "de", "fr", "es", "pt-BR"] as const;

export const PRODUCT_SEO = siteData.products as Record<ProductSeoId, ProductSeoEntry>;

export function getProductSeo(id: string): ProductSeoEntry {
    const entry = PRODUCT_SEO[id as ProductSeoId];
    if (!entry) throw new Error(`Missing SEO config for product: ${id}`);
    return entry;
}

/** Canonical URL with consistent trailing slash for HTML pages and exact path for files (.md, .png, etc.). */
export function absoluteUrl(path: string): string {
    if (!path || path === "/") return `${SITE_URL}/`;
    const normalized = path.startsWith("/") ? path : `/${path}`;
    if (/\.[a-z0-9]+$/i.test(normalized)) return `${SITE_URL}${normalized}`;
    return `${SITE_URL}${normalized.replace(/\/+$/, "")}/`;
}

export function markdownUrlFor(path: string): string {
    if (!path || path === "/") return absoluteUrl("/index.md");
    const clean = path.replace(/^\/+|\/+$/g, "");
    return absoluteUrl(`/${clean}.md`);
}

function getEnValue(key: string): string {
    const parts = key.split(".");
    let cur: unknown = en;
    for (const part of parts) {
        if (cur && typeof cur === "object" && part in cur) {
            cur = (cur as Record<string, unknown>)[part];
        } else {
            return "";
        }
    }
    return typeof cur === "string" ? cur : "";
}

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function buildPersonEntity() {
    return {
        "@type": "Person",
        "@id": PERSON_ID,
        name: AUTHOR.name,
        alternateName: AUTHOR.alternateName,
        url: absoluteUrl("/resume/"),
        email: `mailto:${AUTHOR.email}`,
        jobTitle: AUTHOR.jobTitle,
        description: AUTHOR.description,
        sameAs: [AUTHOR.github],
        knowsLanguage: AUTHOR.knowsLanguage,
        alumniOf: AUTHOR.alumniOf.map((school) => ({
            "@type": "CollegeOrUniversity",
            name: school.name,
            sameAs: school.url,
        })),
        hasCredential: AUTHOR.alumniOf.map((school) => ({
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "degree",
            name: school.degree,
            recognizedBy: {
                "@type": "CollegeOrUniversity",
                name: school.name,
            },
        })),
        knowsAbout: AUTHOR.knowsAbout,
    };
}

export function buildWebsiteEntity() {
    return {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        url: absoluteUrl("/"),
        description: getEnValue("home.meta.description"),
        inLanguage: [...SITE_LANGUAGES],
        dateModified: LAST_UPDATED,
        publisher: { "@id": PERSON_ID },
        author: { "@id": PERSON_ID },
        copyrightHolder: { "@id": PERSON_ID },
    };
}

function buildProductSummaryItem(id: ProductSeoId) {
    const meta = PRODUCT_SEO[id];
    const pageUrl = absoluteUrl(`/products/${id}/`);
    const repoUrl = `https://github.com/${meta.repo}`;
    const downloadUrl = `${repoUrl}/releases/latest`;
    return {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#app`,
        name: meta.name,
        brand: { "@type": "Brand", name: SERIES },
        url: pageUrl,
        description: getEnValue(`${id}.meta.description`),
        applicationCategory: meta.applicationCategory,
        applicationSubCategory: meta.applicationSubCategory,
        operatingSystem: meta.operatingSystem,
        softwareRequirements: getEnValue(meta.requirementsKey) || meta.operatingSystem,
        isAccessibleForFree: true,
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: downloadUrl,
        },
        sameAs: [repoUrl],
        author: { "@id": PERSON_ID },
    };
}

export function buildHomeJsonLd() {
    const pageUrl = absoluteUrl("/");
    const productIds = Object.keys(PRODUCT_SEO) as ProductSeoId[];
    return {
        "@context": "https://schema.org",
        "@graph": [
            buildPersonEntity(),
            buildWebsiteEntity(),
            {
                "@type": "CollectionPage",
                "@id": `${pageUrl}#webpage`,
                url: pageUrl,
                name: `${SITE_NAME} — Native macOS Apps for Local AI & Developers`,
                description: getEnValue("home.meta.description"),
                dateModified: LAST_UPDATED,
                inLanguage: "en",
                isPartOf: { "@id": WEBSITE_ID },
                about: { "@id": PERSON_ID },
                mainEntity: {
                    "@type": "ItemList",
                    "@id": `${pageUrl}#apps`,
                    name: "Siva apps by Hongshen Zhang",
                    numberOfItems: productIds.length,
                    itemListElement: productIds.map((id, index) => ({
                        "@type": "ListItem",
                        position: index + 1,
                        item: buildProductSummaryItem(id),
                    })),
                },
            },
        ],
    };
}

export function buildProductJsonLd(id: string) {
    const meta = getProductSeo(id);
    const pageUrl = absoluteUrl(`/products/${id}/`);
    const repoUrl = `https://github.com/${meta.repo}`;
    const downloadUrl = `${repoUrl}/releases/latest`;
    const description = getEnValue(`${id}.meta.description`);
    const requirements = getEnValue(meta.requirementsKey);
    const featureList = meta.featureKeys
        .map(([titleKey, bodyKey]) => {
            const title = getEnValue(titleKey);
            const body = getEnValue(bodyKey);
            return title && body ? `${title}: ${body}` : title || body;
        })
        .filter(Boolean);

    const sameAs = [repoUrl];
    if (meta.cliRepo) sameAs.push(`https://github.com/${meta.cliRepo}`);

    const relatedIds = [...(meta.connectedTo ?? []), ...(meta.connectedBy ?? [])];

    const softwareApp: Record<string, unknown> = {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#app`,
        name: meta.name,
        brand: { "@type": "Brand", name: SERIES },
        url: pageUrl,
        description,
        applicationCategory: meta.applicationCategory,
        applicationSubCategory: meta.applicationSubCategory,
        operatingSystem: meta.operatingSystem,
        softwareRequirements: requirements || meta.operatingSystem,
        downloadUrl,
        installUrl: downloadUrl,
        releaseNotes: `${repoUrl}/releases`,
        dateModified: LAST_UPDATED,
        image: OG_IMAGE.url,
        keywords: meta.keywords.join(", "),
        featureList,
        isAccessibleForFree: true,
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: downloadUrl,
        },
        author: { "@id": PERSON_ID },
        creator: { "@id": PERSON_ID },
        maintainer: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        sameAs,
    };

    if (meta.processorRequirements) {
        softwareApp.processorRequirements = meta.processorRequirements;
    }

    if (relatedIds.length > 0) {
        softwareApp.isRelatedTo = relatedIds.map((rid) => {
            const rel = getProductSeo(rid);
            return {
                "@type": "SoftwareApplication",
                "@id": `${absoluteUrl(`/products/${rid}/`)}#app`,
                name: rel.name,
                url: absoluteUrl(`/products/${rid}/`),
            };
        });
    }

    if (meta.cliRepo) {
        softwareApp.softwareAddOn = {
            "@type": "SoftwareApplication",
            name: `${meta.name} CLI (mc)`,
            applicationCategory: "DeveloperApplication",
            operatingSystem: meta.operatingSystem,
            url: `https://github.com/${meta.cliRepo}`,
            installUrl: `https://github.com/${meta.cliRepo}`,
            isAccessibleForFree: true,
            author: { "@id": PERSON_ID },
        };
    }

    const graph: Record<string, unknown>[] = [
        buildPersonEntity(),
        buildWebsiteEntity(),
        softwareApp,
        {
            "@type": "WebPage",
            "@id": `${pageUrl}#webpage`,
            url: pageUrl,
            name: `${meta.name} — ${meta.role} for macOS`,
            description,
            dateModified: LAST_UPDATED,
            isPartOf: { "@id": WEBSITE_ID },
            mainEntity: { "@id": `${pageUrl}#app` },
            breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
            inLanguage: "en",
        },
        {
            "@type": "BreadcrumbList",
            "@id": `${pageUrl}#breadcrumb`,
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
                { "@type": "ListItem", position: 2, name: meta.name, item: pageUrl },
            ],
        },
    ];

    if (meta.stepsKeys && meta.stepsKeys.length > 0) {
        const steps = meta.stepsKeys
            .map(([titleKey, bodyKey], index) => {
                const name = getEnValue(titleKey);
                const text = getEnValue(bodyKey);
                if (!name && !text) return null;
                return {
                    "@type": "HowToStep",
                    position: index + 1,
                    name,
                    text,
                };
            })
            .filter(Boolean);

        if (steps.length > 0) {
            graph.push({
                "@type": "HowTo",
                "@id": `${pageUrl}#howto`,
                name: meta.stepsTitleKey ? `${meta.name}: ${getEnValue(meta.stepsTitleKey)}` : `How to use ${meta.name}`,
                description,
                inLanguage: "en",
                step: steps,
            });
        }
    }

    return {
        "@context": "https://schema.org",
        "@graph": graph,
    };
}

export function buildResumeJsonLd() {
    const pageUrl = absoluteUrl("/resume/");
    const description = getEnValue("about.meta.description") || AUTHOR.description;
    const honors = (en.about.honors as { name: string; date: string }[]).map((h) => `${h.name} (${h.date})`);
    const productIds = Object.keys(PRODUCT_SEO) as ProductSeoId[];

    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                ...buildPersonEntity(),
                award: honors,
                worksFor: { "@type": "Organization", name: "China Mobile" },
                mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
            },
            buildWebsiteEntity(),
            {
                "@type": "ProfilePage",
                "@id": `${pageUrl}#webpage`,
                url: pageUrl,
                name: `${AUTHOR.name} — ${AUTHOR.jobTitle}`,
                description,
                dateModified: "2026-09-19",
                isPartOf: { "@id": WEBSITE_ID },
                mainEntity: { "@id": PERSON_ID },
                breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
                inLanguage: "en",
            },
            {
                "@type": "ItemList",
                "@id": `${pageUrl}#apps`,
                name: "Siva apps by Hongshen Zhang",
                numberOfItems: productIds.length,
                itemListElement: productIds.map((id, index) => ({
                    "@type": "ListItem",
                    position: index + 1,
                    item: {
                        "@type": "SoftwareApplication",
                        "@id": `${absoluteUrl(`/products/${id}/`)}#app`,
                        name: PRODUCT_SEO[id].name,
                        url: absoluteUrl(`/products/${id}/`),
                        operatingSystem: PRODUCT_SEO[id].operatingSystem,
                    },
                })),
            },
            {
                "@type": "BreadcrumbList",
                "@id": `${pageUrl}#breadcrumb`,
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
                    { "@type": "ListItem", position: 2, name: "About", item: pageUrl },
                ],
            },
        ],
    };
}
