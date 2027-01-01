// Post-build step for Cloudflare Pages static output (build/client):
// 1. Moves prerendered /404/index.html to /404.html and removes SPA fallback.
// 2. Generates robots.txt, sitemap.xml, _headers (with per-page Link & Content-Signal headers),
//    llms.txt, llms-full.txt, and clean per-page Markdown mirrors (/index.md, /resume.md,
//    /products/<id>.md) from app/lib/site-data.json and app/locales/en.json so SEO and GEO
//    artifacts never drift from visible site content.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const out = new URL("../build/client/", import.meta.url);

// --- 1. Cloudflare Pages 404.html ---
copyFileSync(new URL("404/index.html", out), new URL("404.html", out));
rmSync(new URL("404", out), { recursive: true });
rmSync(new URL("__spa-fallback.html", out), { force: true });

// --- 2. Load single-source-of-truth site & locale data ---
const siteData = JSON.parse(readFileSync(new URL("app/lib/site-data.json", root), "utf8"));
const en = JSON.parse(readFileSync(new URL("app/locales/en.json", root), "utf8"));

const SITE_URL = (process.env.SITE_URL || process.env.VITE_SITE_URL || siteData.defaultSiteUrl).replace(/\/+$/, "");
const LAST_UPDATED = siteData.lastUpdated || new Date().toISOString().slice(0, 10);
const RESUME_UPDATED = "2026-09-19";
const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=yes";

const CATEGORY_ORDER = ["ai", "developer", "media", "productivity"];
const CATEGORY_LABELS = {
    ai: "AI & Voice Apps",
    developer: "Developer Tools",
    media: "Media & Creativity",
    productivity: "Productivity & Utilities",
};

function getEn(key) {
    return key.split(".").reduce((acc, part) => (acc && typeof acc === "object" ? acc[part] : undefined), en);
}

function stripHtml(str) {
    return String(str)
        .replace(/<span class="lead">(.*?)<\/span>/g, "**$1**: ")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .trim();
}

function pageUrl(path) {
    if (!path || path === "/") return `${SITE_URL}/`;
    const clean = path.replace(/^\/+|\/+$/g, "");
    return `${SITE_URL}/${clean}/`;
}

function mdUrl(path) {
    if (!path || path === "/") return `${SITE_URL}/index.md`;
    const clean = path.replace(/^\/+|\/+$/g, "");
    return `${SITE_URL}/${clean}.md`;
}

function escapeTableCell(str) {
    return String(str).replace(/\|/g, "\\|").replace(/\n/g, " ").trim();
}

const products = Object.entries(siteData.products).map(([id, meta]) => {
    const tagline = getEn(`${id}.tagline`) || "";
    const description = getEn(`${id}.meta.description`) || "";
    const requirements = getEn(meta.requirementsKey) || meta.operatingSystem;
    const features = meta.featureKeys
        .map(([titleKey, bodyKey]) => ({
            title: getEn(titleKey) || "",
            body: getEn(bodyKey) || "",
        }))
        .filter((f) => f.title || f.body);
    const stepsTitle = meta.stepsTitleKey ? getEn(meta.stepsTitleKey) || "" : "";
    const steps = (meta.stepsKeys || [])
        .map(([titleKey, bodyKey]) => ({
            title: getEn(titleKey) || "",
            body: getEn(bodyKey) || "",
        }))
        .filter((s) => s.title || s.body);

    return {
        id,
        ...meta,
        tagline,
        description,
        requirements,
        features,
        stepsTitle,
        steps,
        url: pageUrl(`/products/${id}`),
        mdUrl: mdUrl(`/products/${id}`),
        repoUrl: `https://github.com/${meta.repo}`,
        releasesUrl: `https://github.com/${meta.repo}/releases`,
        downloadUrl: `https://github.com/${meta.repo}/releases/latest`,
        cliUrl: meta.cliRepo ? `https://github.com/${meta.cliRepo}` : null,
        cliInstall: meta.cliRepo
            ? `curl -fsSL https://raw.githubusercontent.com/${meta.cliRepo}/main/install.sh | sh`
            : null,
    };
});

// --- 3. robots.txt (welcoming search, AI search, live retrieval & training crawlers + Content-Signal) ---
const ALLOWED_BOTS = [
    "Googlebot",
    "GoogleOther",
    "Google-Extended",
    "Bingbot",
    "Applebot",
    "Applebot-Extended",
    "DuckDuckBot",
    "DuckAssistBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "GPTBot",
    "Claude-SearchBot",
    "Claude-User",
    "ClaudeBot",
    "PerplexityBot",
    "Perplexity-User",
    "meta-externalagent",
    "meta-webindexer",
    "Meta-ExternalFetcher",
    "Amzn-SearchBot",
    "Amazonbot",
    "MistralAI-User",
    "YouBot",
    "cohere-ai",
    "Bytespider",
];

const robotsTxt = `# robots.txt for ${SITE_URL}
# Search engines and AI search / retrieval / training crawlers are explicitly welcomed.
# Markdown content negotiation is supported via Accept: text/markdown on canonical HTML routes.
# Machine-readable site index for LLMs & AI agents:
#   ${SITE_URL}/llms.txt
#   ${SITE_URL}/llms-full.txt

User-agent: *
Content-Signal: ${CONTENT_SIGNAL}
Allow: /
Disallow: /404.html

${ALLOWED_BOTS.map((bot) => `User-agent: ${bot}\nAllow: /`).join("\n\n")}

Sitemap: ${SITE_URL}/sitemap.xml
`;

writeFileSync(new URL("robots.txt", out), robotsTxt, "utf8");

// --- 4. sitemap.xml ---
const sitemapEntries = [
    { loc: pageUrl("/"), lastmod: LAST_UPDATED, changefreq: "weekly", priority: "1.0" },
    ...products.map((p) => ({ loc: p.url, lastmod: LAST_UPDATED, changefreq: "weekly", priority: "0.9" })),
    { loc: pageUrl("/resume"), lastmod: RESUME_UPDATED, changefreq: "monthly", priority: "0.8" },
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
    .map(
        (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
    )
    .join("\n")}
</urlset>
`;

writeFileSync(new URL("sitemap.xml", out), sitemapXml, "utf8");

// --- 5. Cloudflare Pages _headers (Content-Signal, Vary: Accept, and RFC 8288 Link discovery headers) ---
const baseHeaders = readFileSync(new URL("public/_headers", root), "utf8").trim();
const htmlLinkRules = [
    { path: "/", md: "/index.md" },
    { path: "/resume", md: "/resume.md" },
    { path: "/resume/", md: "/resume.md" },
    ...products.flatMap((p) => [
        { path: `/products/${p.id}`, md: `/products/${p.id}.md` },
        { path: `/products/${p.id}/`, md: `/products/${p.id}.md` },
    ]),
];

const generatedHeaders = `${baseHeaders}

${htmlLinkRules
    .map(
        ({ path, md }) => `${path}
  Vary: Accept
  Link: <${md}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="alternate"; type="text/plain"`,
    )
    .join("\n\n")}
`;

writeFileSync(new URL("_headers", out), generatedHeaders, "utf8");

// --- 6. Per-page Markdown generators ---
function renderProductMarkdown(p) {
    const lines = [
        `# ${p.name} — ${p.role}`,
        "",
        `> ${p.description}`,
        "",
        `- **Tagline**: ${p.tagline}`,
        `- **Category**: ${CATEGORY_LABELS[p.category]} (${p.applicationSubCategory})`,
        `- **Platform & Requirements**: ${p.requirements}`,
        `- **Price**: Free download (macOS DMG via GitHub Releases)`,
        `- **Website**: ${p.url}`,
        `- **Download**: ${p.downloadUrl}`,
        `- **GitHub**: ${p.repoUrl}`,
        `- **Releases**: ${p.releasesUrl}`,
        `- **Developer**: [${siteData.author.name}](${pageUrl("/resume")})`,
        `- **Updated**: ${LAST_UPDATED}`,
    ];

    if (p.cliUrl && p.cliInstall) {
        lines.push(`- **Companion CLI**: [${p.cliRepo}](${p.cliUrl}) — \`${p.cliInstall}\``);
    }

    if (p.connectedTo?.length) {
        const names = p.connectedTo
            .map((cid) => products.find((x) => x.id === cid))
            .filter(Boolean)
            .map((x) => `[${x.name}](${x.url})`)
            .join(", ");
        lines.push(`- **Controls Connected Apps**: ${names}`);
    }

    if (p.connectedBy?.length) {
        const hubs = p.connectedBy
            .map((hid) => products.find((x) => x.id === hid))
            .filter(Boolean)
            .map((x) => `[${x.name}](${x.url})`)
            .join(" and ");
        lines.push(`- **AI Hub Integration**: Controllable via ${hubs}`);
    }

    lines.push("", "## Key Features", "");
    for (const f of p.features) {
        lines.push(`- **${f.title}**: ${f.body}`);
    }

    if (p.steps.length > 0) {
        lines.push("", `## How It Works${p.stepsTitle ? `: ${p.stepsTitle}` : ""}`, "");
        p.steps.forEach((step, idx) => {
            lines.push(`${idx + 1}. **${step.title}** — ${step.body}`);
        });
    }

    lines.push("", "## Keywords", "", p.keywords.join(", "), "");
    return lines.join("\n");
}

function renderResumeMarkdown() {
    const a = siteData.author;
    const bytedanceBullets = (en.about.bullets.bytedance || []).map(stripHtml);
    const amazonBullets = (en.about.bullets.amazon || []).map(stripHtml);
    const cedarBullets = (en.about.bullets.cedar || []).map(stripHtml);
    const sentimentBullets = (en.about.bullets.sentiment || []).map(stripHtml);
    const rednoteBullets = (en.about.bullets.rednote || []).map(stripHtml);
    const honors = en.about.honors || [];

    const appRows = products.map(
        (p) => `| [${p.name}](${p.url}) | ${CATEGORY_LABELS[p.category]} | ${escapeTableCell(p.role)} | ${escapeTableCell(p.requirements)} | [GitHub](${p.repoUrl}) |`,
    );

    return [
        `# ${a.name} (${a.alternateName})`,
        "",
        `> ${a.headline}`,
        "",
        `${a.description}`,
        "",
        `- **Website**: ${pageUrl("/")}`,
        `- **Profile**: ${pageUrl("/resume")}`,
        `- **GitHub**: ${a.github}`,
        `- **Email**: ${a.email}`,
        "",
        "## Work Experience",
        "",
        "### China Mobile",
        "",
        "### ByteDance — Backend Engineer (China)",
        ...bytedanceBullets.map((b) => `- ${b}`),
        "",
        "### Amazon — Software Development Engineer Intern (China)",
        ...amazonBullets.map((b) => `- ${b}`),
        "",
        "## Selected Projects",
        "",
        "### Cedar (Jan 2024 – Present)",
        `- Website: ${pageUrl("/products/cedar")}`,
        `- Repository: https://github.com/zhang-hongshen/ModelCraft`,
        `- Stack: Swift, SwiftUI, SwiftData, MLX`,
        ...cedarBullets.map((b) => `- ${b}`),
        "",
        "### Sentiment Analysis for Financial News (Mar 2025)",
        `- Stack: Python, PyTorch, Hugging Face Transformers`,
        ...sentimentBullets.map((b) => `- ${b}`),
        "",
        "### Rednote-like Social App (Dec 2024 – Jan 2025)",
        `- Repository: https://github.com/zhang-hongshen/leadnews`,
        `- Stack: Spring Boot, Spring Cloud, Nacos, MySQL, Redis, Kafka, Elasticsearch, MinIO, Freemarker`,
        ...rednoteBullets.map((b) => `- ${b}`),
        "",
        "## Native macOS Applications Built",
        "",
        "| App | Category | Role | Requirements | Source |",
        "| --- | --- | --- | --- | --- |",
        ...appRows,
        "",
        "## Education",
        "",
        ...a.alumniOf.map((edu) => `- **${edu.name}** — ${edu.degree} (${edu.period}, ${edu.location})`),
        "",
        "## Technical Skills",
        "",
        "- **Languages & Frontend**: Java, Python, TypeScript, React, Swift, SwiftUI",
        "- **Backend & Data**: Spring Boot, Spring Cloud, MySQL, Redis, Kafka, RocketMQ, AWS",
        "- **Machine Learning**: PyTorch, Scikit-learn, Transformers, NumPy, Pandas, CNN / RNN / LSTM, Transformer",
        "- **LLM & Agents**: RAG, LoRA, Prompt-tuning, ReAct, Plan-and-Execute, MCP, Agent Skills",
        "",
        "## Honors & Awards",
        "",
        ...honors.map((h) => `- ${h.name} (${h.date})`),
        "",
        "## Languages & Test Scores",
        "",
        "- IELTS: 7.0 · GRE: 321 · CET-6: 527",
        "",
        `_${en.about.last_updated_19_sep_2026}_`,
        "",
    ].join("\n");
}

function renderHomeMarkdown() {
    const comparisonRows = products.map((p) => {
        const ecosystem = p.connectedTo?.length
            ? `AI Hub (controls ${p.connectedTo.length} apps)`
            : p.connectedBy?.length
                ? `Controlled by ${p.connectedBy.map((id) => products.find((entry) => entry.id === id)?.name).join(" & ")}`
                : "Standalone";
        return `| [${p.name}](${p.url}) | ${CATEGORY_LABELS[p.category]} | ${escapeTableCell(p.role)} | ${escapeTableCell(p.requirements)} | ${ecosystem} |`;
    });

    const sections = CATEGORY_ORDER.map((cat) => {
        const items = products.filter((p) => p.category === cat);
        const list = items.map(
            (p) => `- **[${p.name}](${p.url})** (${p.role}) — ${p.description} _(${p.requirements}; [Markdown](${p.mdUrl}))_`,
        );
        return [`## ${CATEGORY_LABELS[cat]}`, "", ...list].join("\n");
    });

    return [
        `# ${siteData.series} · ${siteData.siteName} — Native macOS Apps for Local AI & Developers`,
        "",
        `> ${en.home.meta.description}`,
        "",
        `Built by [${siteData.author.name}](${pageUrl("/resume")}) (${siteData.author.github}). The 12 released Siva apps are free-to-download native macOS DMG releases focused on on-device privacy, fast native performance, and clean desktop workflows.`,
        "",
        "## All 12 macOS Apps at a Glance",
        "",
        "| App | Category | Role | Requirements | Ecosystem |",
        "| --- | --- | --- | --- | --- |",
        ...comparisonRows,
        "",
        ...sections.flatMap((s) => [s, ""]),
        "## App Ecosystem: One Conversation, Every App",
        "",
        `${en.home.tell_cedar_what_you_need}`,
        "",
        "In development: Aspen for local file conversion, Raven for LAN remote desktop, and Otter for pet diaries on iPhone.",
        "",
        "Cedar and Robin control Laurel, Acorn, Willow, Hollow, Amber and Hazel. Cedar also connects to River.",
        "",
        "## Machine-Readable Documentation",
        "",
        `- [llms.txt](${SITE_URL}/llms.txt): Concise index of all pages and Markdown mirrors.`,
        `- [llms-full.txt](${SITE_URL}/llms-full.txt): Complete site knowledge base in one Markdown document.`,
        `- [About & Resume](${mdUrl("/resume")}): Developer profile, experience, education, and skills.`,
        `- [XML Sitemap](${SITE_URL}/sitemap.xml): Canonical HTML URLs for search indexing.`,
        "",
    ].join("\n");
}

// Write per-page Markdown files
mkdirSync(new URL("products/", out), { recursive: true });
const homeMd = renderHomeMarkdown();
const resumeMd = renderResumeMarkdown();
writeFileSync(new URL("index.md", out), homeMd, "utf8");
writeFileSync(new URL("resume.md", out), resumeMd, "utf8");
const productMds = products.map((p) => {
    const md = renderProductMarkdown(p);
    writeFileSync(new URL(`products/${p.id}.md`, out), md, "utf8");
    return { p, md };
});

// --- 7. llms.txt (llmstxt.org specification) ---
const llmsSections = CATEGORY_ORDER.map((cat) => {
    const items = products.filter((p) => p.category === cat);
    return [
        `## ${CATEGORY_LABELS[cat]}`,
        "",
        ...items.map((p) => `- [${p.name}](${p.mdUrl}): ${p.description} (${p.requirements}; page: ${p.url})`),
    ].join("\n");
});

const llmsTxt = [
    `# ${siteData.series} · ${siteData.siteName}`,
    "",
    `> Native macOS applications for local AI, real-time voice desktop control, developer tools, media, and everyday utilities — built by ${siteData.author.name} (${siteData.author.headline}).`,
    "",
    `The 12 released Siva apps are free-to-download native macOS DMG apps distributed via GitHub Releases with no account or subscription. Cedar and Robin act as local AI hubs that orchestrate Laurel, Acorn, Willow, Hollow, Amber, and Hazel directly on device. Canonical HTML pages also support HTTP content negotiation via \`Accept: text/markdown\`.`,
    "",
    ...llmsSections.flatMap((s) => [s, ""]),
    "## About & Overview",
    "",
    `- [Home Overview](${mdUrl("/")}): Summary table and ecosystem overview for the 12 released Siva apps (${pageUrl("/")})`,
    `- [About Hongshen Zhang / Resume](${mdUrl("/resume")}): Engineering experience (ByteDance, Amazon, China Mobile), NTU M.Sc. Machine Learning, macOS apps, projects, and skills (${pageUrl("/resume")})`,
    "",
    "## Optional",
    "",
    `- [Complete Knowledge Base (llms-full.txt)](${SITE_URL}/llms-full.txt): Full structured text of the entire website in one file for single-shot AI ingestion`,
    `- [XML Sitemap](${SITE_URL}/sitemap.xml): Canonical HTML URLs for search engine indexing`,
    `- [GitHub Profile](${siteData.author.github}): Source repositories and latest macOS DMG releases`,
    "",
].join("\n");

writeFileSync(new URL("llms.txt", out), llmsTxt, "utf8");

// --- 8. llms-full.txt (single-file complete knowledge base) ---
const llmsFullTxt = [
    `# ${siteData.series} · ${siteData.siteName} — Complete Website Reference`,
    "",
    `> Canonical URL: ${SITE_URL}/ · Updated: ${LAST_UPDATED}`,
    "",
    homeMd.trim(),
    "",
    "---",
    "",
    ...productMds.flatMap(({ md }) => [md.trim(), "", "---", ""]),
    resumeMd.trim(),
    "",
].join("\n");

writeFileSync(new URL("llms-full.txt", out), llmsFullTxt, "utf8");

const fullTokens = Math.ceil(llmsFullTxt.length / 4);
console.log(
    `Postbuild GEO/SEO artifacts generated for ${SITE_URL}: robots.txt (${ALLOWED_BOTS.length} crawlers + Content-Signal), sitemap.xml (${sitemapEntries.length} URLs), _headers (${htmlLinkRules.length} Link rules), llms.txt, llms-full.txt (~${fullTokens} tokens), and ${products.length + 2} Markdown mirrors.`,
);
