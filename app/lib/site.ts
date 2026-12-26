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
    requirementsKey: string;
};

const rawEnvUrl =
    (typeof process !== "undefined" ? process.env?.SITE_URL : undefined) ??
    (import.meta.env?.VITE_SITE_URL as string | undefined) ??
    siteData.defaultSiteUrl;

export const SITE_URL = rawEnvUrl.replace(/\/+$/, "");
export const SITE_NAME = siteData.siteName;
export const AUTHOR = siteData.author;
export const OG_IMAGE = {
    path: siteData.ogImage,
    url: `${SITE_URL}${siteData.ogImage}`,
    width: siteData.ogImageWidth,
    height: siteData.ogImageHeight,
};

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
        alumniOf: AUTHOR.alumniOf.map((school) => ({
            "@type": "CollegeOrUniversity",
            name: school.name,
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
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
        author: { "@id": PERSON_ID },
    };
}

export function buildHomeJsonLd() {
    const productIds = Object.keys(PRODUCT_SEO) as ProductSeoId[];
    return {
        "@context": "https://schema.org",
        "@graph": [
            buildPersonEntity(),
            buildWebsiteEntity(),
            {
                "@type": "CollectionPage",
                "@id": `${SITE_URL}/#webpage`,
                url: absoluteUrl("/"),
                name: `${SITE_NAME} — Native macOS Apps for Local AI & Developers`,
                description: getEnValue("home.meta.description"),
                isPartOf: { "@id": WEBSITE_ID },
                about: { "@id": PERSON_ID },
                mainEntity: {
                    "@type": "ItemList",
                    name: "Native macOS Applications by Hongshen Zhang",
                    numberOfItems: productIds.length,
                    itemListElement: productIds.map((id, index) => {
                        const meta = PRODUCT_SEO[id];
                        return {
                            "@type": "ListItem",
                            position: index + 1,
                            item: {
                                "@type": "SoftwareApplication",
                                "@id": `${SITE_URL}/products/${id}/#app`,
                                name: meta.name,
                                url: absoluteUrl(`/products/${id}/`),
                                description: getEnValue(`${id}.meta.description`),
                                applicationCategory: meta.applicationCategory,
                                operatingSystem: meta.operatingSystem,
                                author: { "@id": PERSON_ID },
                            },
                        };
                    }),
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

    const softwareApp: Record<string, unknown> = {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#app`,
        name: meta.name,
        url: pageUrl,
        description,
        applicationCategory: meta.applicationCategory,
        applicationSubCategory: meta.applicationSubCategory,
        operatingSystem: meta.operatingSystem,
        softwareRequirements: requirements || meta.operatingSystem,
        downloadUrl,
        installUrl: downloadUrl,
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
        publisher: { "@id": PERSON_ID },
        sameAs,
    };

    if (meta.processorRequirements) {
        softwareApp.processorRequirements = meta.processorRequirements;
    }

    return {
        "@context": "https://schema.org",
        "@graph": [
            buildPersonEntity(),
            buildWebsiteEntity(),
            softwareApp,
            {
                "@type": "WebPage",
                "@id": `${pageUrl}#webpage`,
                url: pageUrl,
                name: `${meta.name} — ${meta.role} for macOS`,
                description,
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
        ],
    };
}

export function buildResumeJsonLd() {
    const pageUrl = absoluteUrl("/resume/");
    const description = getEnValue("about.meta.description") || AUTHOR.description;
    const honors = (en.about.honors as { name: string; date: string }[]).map((h) => `${h.name} (${h.date})`);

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
