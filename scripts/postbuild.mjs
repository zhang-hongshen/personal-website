// Post-build step for Cloudflare Pages static output (build/client):
// 1. Moves prerendered /404/index.html to /404.html and removes SPA fallback.
// 2. Generates robots.txt, sitemap.xml, llms.txt, llms-full.txt, and clean per-page
//    Markdown mirrors (/index.md, /resume.md, /products/<id>.md) from app/lib/site-data.json
//    and app/locales/en.json so SEO and AI search artifacts never drift from site content.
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
const TODAY = new Date().toISOString().slice(0, 10);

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

    return {
        id,
        ...meta,
        tagline,
        description,
        requirements,
        features,
        url: pageUrl(`/products/${id}`),
        mdUrl: mdUrl(`/products/${id}`),
        repoUrl: `https://github.com/${meta.repo}`,
        downloadUrl: `https://github.com/${meta.repo}/releases/latest`,
        cliUrl: meta.cliRepo ? `https://github.com/${meta.cliRepo}` : null,
        cliInstall: meta.cliRepo
            ? `curl -fsSL https://raw.githubusercontent.com/${meta.cliRepo}/main/install.sh | sh`
            : null,
    };
});

// --- 3. robots.txt (welcoming search & AI crawlers) ---
const robotsTxt = `# robots.txt for ${SITE_URL}
# Search engines and AI search / retrieval / training crawlers are explicitly welcomed.
# Machine-readable site index for LLMs & AI agents:
#   ${SITE_URL}/llms.txt
#   ${SITE_URL}/llms-full.txt

User-agent: *
Allow: /
Disallow: /404.html

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Applebot
Allow: /

User-agent: DuckDuckBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: GPTBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: DuckAssistBot
Allow: /

User-agent: meta-externalagent
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

writeFileSync(new URL("robots.txt", out), robotsTxt, "utf8");

// --- 4. sitemap.xml ---
const sitemapEntries = [
    { loc: pageUrl("/"), changefreq: "weekly", priority: "1.0" },
    ...products.map((p) => ({ loc: p.url, changefreq: "weekly", priority: "0.9" })),
    { loc: pageUrl("/resume"), changefreq: "monthly", priority: "0.8" },
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
    .map(
        (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
    )
    .join("\n")}
</urlset>
`;

writeFileSync(new URL("sitemap.xml", out), sitemapXml, "utf8");

// --- 5. Per-page Markdown generators ---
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
        `- **Developer**: [${siteData.author.name}](${pageUrl("/resume")})`,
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

    lines.push("", "## Keywords", "", p.keywords.join(", "), "");
    return lines.join("\n");
}

function renderResumeMarkdown() {
    const a = siteData.author;
    const bytedanceBullets = (en.about.bullets.bytedance || []).map(stripHtml);
    const amazonBullets = (en.about.bullets.amazon || []).map(stripHtml);
    const modelcraftBullets = (en.about.bullets.modelcraft || []).map(stripHtml);
    const sentimentBullets = (en.about.bullets.sentiment || []).map(stripHtml);
    const rednoteBullets = (en.about.bullets.rednote || []).map(stripHtml);
    const honors = en.about.honors || [];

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
        "### ModelCraft (Jan 2024 – Present)",
        `- Repository: https://github.com/zhang-hongshen/ModelCraft`,
        `- Stack: Swift, SwiftUI, SwiftData, MLX`,
        ...modelcraftBullets.map((b) => `- ${b}`),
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
    const sections = CATEGORY_ORDER.map((cat) => {
        const items = products.filter((p) => p.category === cat);
        const list = items.map(
            (p) => `- **[${p.name}](${p.url})** (${p.role}) — ${p.description} _(${p.requirements})_`,
        );
        return [`## ${CATEGORY_LABELS[cat]}`, "", ...list].join("\n");
    });

    return [
        `# ${siteData.siteName} — Native macOS Apps for Local AI & Developers`,
        "",
        `> ${en.home.meta.description}`,
        "",
        `Built by [${siteData.author.name}](${pageUrl("/resume")}) (${siteData.author.github}). All apps are native macOS applications focused on on-device privacy, fast performance, and clean desktop workflows.`,
        "",
        ...sections.flatMap((s) => [s, ""]),
        "## App Ecosystem: One Conversation, Every App",
        "",
        `${en.home.tell_modelcraft_what_you_need}`,
        "",
        "Connected apps controlled by **ModelCraft** and **Vox**: Arthub, Keel, TuneStudio, Container, Cellar, and Quaero.",
        "",
        "## Machine-Readable Documentation",
        "",
        `- [llms.txt](${SITE_URL}/llms.txt): Concise index of all pages and Markdown mirrors.`,
        `- [llms-full.txt](${SITE_URL}/llms-full.txt): Complete site knowledge base in one Markdown document.`,
        `- [About & Resume](${mdUrl("/resume")}): Developer profile, experience, education, and skills.`,
        "",
    ].join("\n");
}

// Write per-page Markdown files
mkdirSync(new URL("products/", out), { recursive: true });
writeFileSync(new URL("index.md", out), renderHomeMarkdown(), "utf8");
writeFileSync(new URL("resume.md", out), renderResumeMarkdown(), "utf8");
for (const p of products) {
    writeFileSync(new URL(`products/${p.id}.md`, out), renderProductMarkdown(p), "utf8");
}

// --- 6. llms.txt (llmstxt.org specification) ---
const llmsSections = CATEGORY_ORDER.map((cat) => {
    const items = products.filter((p) => p.category === cat);
    return [
        `## ${CATEGORY_LABELS[cat]}`,
        "",
        ...items.map((p) => `- [${p.name}](${p.mdUrl}): ${p.description} (${p.requirements}; page: ${p.url})`),
    ].join("\n");
});

const llmsTxt = [
    `# ${siteData.siteName}`,
    "",
    `> Native macOS applications for local AI, real-time voice desktop control, developer tools, media, and everyday utilities — built by ${siteData.author.name} (${siteData.author.headline}).`,
    "",
    `All products are native macOS apps distributed via GitHub Releases. ModelCraft and Vox act as local AI hubs that can also orchestrate Arthub, Keel, TuneStudio, Container, Cellar, and Quaero directly on device.`,
    "",
    ...llmsSections.flatMap((s) => [s, ""]),
    "## About & Overview",
    "",
    `- [Home Overview](${mdUrl("/")}): Summary of all 12 macOS apps and the ModelCraft/Vox app ecosystem (${pageUrl("/")})`,
    `- [About Hongshen Zhang / Resume](${mdUrl("/resume")}): Engineering experience (ByteDance, Amazon, China Mobile), NTU M.Sc. Machine Learning, projects, and skills (${pageUrl("/resume")})`,
    "",
    "## Optional",
    "",
    `- [Complete Knowledge Base (llms-full.txt)](${SITE_URL}/llms-full.txt): Full structured text of the entire website in one file for single-shot AI ingestion`,
    `- [XML Sitemap](${SITE_URL}/sitemap.xml): Canonical HTML URLs for search engine indexing`,
    `- [GitHub Profile](${siteData.author.github}): Source repositories and latest macOS DMG releases`,
    "",
].join("\n");

writeFileSync(new URL("llms.txt", out), llmsTxt, "utf8");

// --- 7. llms-full.txt (single-file complete knowledge base) ---
const llmsFullTxt = [
    `# ${siteData.siteName} — Complete Website Reference`,
    "",
    `> Canonical URL: ${SITE_URL}/ · Updated: ${TODAY}`,
    "",
    renderHomeMarkdown().trim(),
    "",
    "---",
    "",
    ...products.flatMap((p) => [renderProductMarkdown(p).trim(), "", "---", ""]),
    renderResumeMarkdown().trim(),
    "",
].join("\n");

writeFileSync(new URL("llms-full.txt", out), llmsFullTxt, "utf8");

console.log(
    `Postbuild SEO/AI artifacts generated for ${SITE_URL}: robots.txt, sitemap.xml (${sitemapEntries.length} URLs), llms.txt, llms-full.txt, and ${products.length + 2} Markdown mirrors.`,
);
