// Export the same catalog and translations as the prerendered site for crawlers and readers.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { LANGUAGES, FALLBACK, localizedPath, markdownPath } from "../app/lib/languages.ts";
import site from "../app/lib/site-data.json" with { type: "json" };
import { renderCards } from "./social-cards.mjs";

const out = new URL("../build/client/", import.meta.url);
const origin = (process.env.SITE_URL || process.env.VITE_SITE_URL || site.defaultSiteUrl).replace(/\/+$/, "");
const write = (path, text) => writeFileSync(new URL(path.replace(/^\//, ""), out), text.trim() + "\n");
const ids = Object.keys(site.products);
const categories = ["ai", "developer", "media", "productivity"];
const pages = ["/", ...ids.map((id) => `/products/${id}/`), "/resume/"];
const { author, series } = site;

copyFileSync(new URL("404/index.html", out), new URL("404.html", out));
rmSync(new URL("404", out), { recursive: true });
rmSync(new URL("__spa-fallback.html", out), { force: true });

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

write("robots.txt", `# ${origin}/llms.txt
# ${origin}/llms-full.txt
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

${ALLOWED_BOTS.map((bot) => `User-agent: ${bot}\nAllow: /`).join("\n\n")}

Sitemap: ${origin}/sitemap.xml`);

const urls = LANGUAGES.flatMap(({ code }) => pages.map((path) => {
    const modified = path === "/resume/" ? "2026-09-19" : site.lastUpdated;
    return `  <url><loc>${origin}${localizedPath(path, code)}</loc><lastmod>${modified}</lastmod></url>`;
}));
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`);

function plainText(html) {
    return html.replace(/<span class="lead">(.*?)<\/span>/g, "**$1** — ")
        .replace(/<[^>]+>/g, "").replaceAll("&amp;", "&").replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">").replaceAll("&quot;", '"').trim();
}

function resumeMarkdown(about, url) {
    const bullets = (key) => about.bullets[key].map((line) => `- ${plainText(line)}`);
    return [
        `# ${author.name} (${author.alternateName})`, "",
        `> ${about.meta.description}`, "",
        `[${author.name}](${url("/resume/")}) · [GitHub](${author.github}) · ${author.email}`, "",
        `## ${about.work_experience}`, "",
        `- ${about.china_mobile}`,
        `- ${about.bytedance} — ${about.backend_engineer}`, "",
        ...bullets("bytedance"), "",
        `## ${about.internship}`, "",
        `### ${about.amazon} — ${about.software_development_engineer_intern}`, "",
        ...bullets("amazon"), "",
        `## ${about.projects}`, "",
        `### [Cedar](${url("/products/cedar/")}) · ${about.jan_2024_present}`, "",
        ...bullets("cedar"), "",
        `### ${about.sentiment_analysis_for_financial_news} · ${about.mar_2025}`, "",
        ...bullets("sentiment"), "",
        `### [${about.rednote_like_social_app}](${author.github}/leadnews) · ${about.dec_2024_jan_2025}`, "",
        ...bullets("rednote"), "",
        `## ${about.education}`, "",
        `- ${about.nanyang_technological_university} — ${about.m_sc_in_machine_learning} (${about.jan_2025_may_2026})`,
        `- ${about.southwest_jiaotong_university} — ${about.b_eng_in_computer_science} (${about.sep_2018_jun_2022})`, "",
        `## ${about.skills}`, "",
        `- ${about.languages_frontend} — Java, Python, TypeScript, React, Swift, SwiftUI`,
        `- ${about.backend_data} — Spring Boot, Spring Cloud, MySQL, Redis, Kafka, RocketMQ, AWS`,
        `- ${about.machine_learning} — PyTorch, Scikit-learn, Transformers, NumPy, Pandas, CNN / RNN / LSTM, Transformer`,
        `- ${about.llm_agents} — RAG, LoRA, Prompt-tuning, ReAct, Plan-and-Execute, MCP, Agent Skills`, "",
        `## ${about.honors_title}`, "",
        ...about.honors.map((h) => `- ${h.name} (${h.date})`), "",
        `## ${about.languages_certificates}`, "",
        "IELTS 7.0 · GRE 321 · CET-6 527", about.certificate ?? "", "",
        `_${about.last_updated_19_sep_2026}_`,
    ].join("\n");
}

for (const { code } of LANGUAGES) {
    const text = JSON.parse(readFileSync(new URL(`../app/locales/${code}.json`, import.meta.url), "utf8"));
    const { home, common, about } = text;
    const url = (path) => origin + localizedPath(path, code);
    const md = (path) => markdownPath(path, code);
    const appPath = (id) => `/products/${id}/`;
    const link = (id) => `[${site.products[id].name}](${url(appPath(id))})`;
    const authorLink = `[${author.name}](${url("/resume/")})`;
    const label = (key) => {
        const value = key.split(".").reduce((obj, segment) => obj?.[segment], text);
        if (!value || typeof value !== "string") throw new Error(`Missing ${code} translation for ${key}`);
        return value;
    };

    mkdirSync(new URL(localizedPath("/products/", code).slice(1), out), { recursive: true });
    const documents = [];
    const save = (path, contents) => {
        write(md(path), contents);
        documents.push(contents.trim());
    };
    const groups = categories.map((category) => ({
        label: common.category[category],
        apps: ids.filter((id) => site.products[id].category === category),
    }));

    save("/", [
        `# ${series} — ${home.meta.title}`, "", `> ${home.meta.description}`, "",
        `[${series}](${url("/")}) · ${authorLink}`, "",
        ...groups.flatMap(({ label, apps }) => [
            `## ${label}`, "",
            ...apps.map((id) => `- ${link(id)} — ${text[id].meta.description}`), "",
        ]),
        `## ${home.in_development}`, "",
        ...["Aspen", "Raven", "Otter"].map((name) => `- ${name} — ${label(`home.${name.toLowerCase()}_label`)}`), "",
        `## ${home.one_conversation_every_app}`, "", home.tell_cedar_what_you_need, "",
        ...ids.filter((id) => site.products[id].connectedTo).map((id) =>
            `- ${link(id)} → ${site.products[id].connectedTo.map(link).join(", ")}`),
    ].join("\n"));

    for (const id of ids) {
        const app = site.products[id];
        const repo = `https://github.com/${app.repo}`;
        const related = [...(app.connectedTo ?? []), ...(app.connectedBy ?? [])];
        const lines = [
            `# ${app.name} — ${label(app.labelKey)}`, "", `> ${text[id].meta.description}`, "",
            `${link(id)} · [${series}](${url("/")}) · ${authorLink}`, "",
            `[${common.download}](${repo}/releases/latest) · [${common.requirements}](${repo}#requirements) · [GitHub](${repo})`, "",
            `## ${text[id].tagline}`, "",
            ...app.featureKeys.map(([title, body]) => `- **${label(title)}** — ${label(body)}`),
        ];
        if (app.stepsKeys) {
            lines.push("", `## ${label(app.stepsTitleKey)}`, "",
                ...app.stepsKeys.map(([title, body], i) => `${i + 1}. **${label(title)}** — ${label(body)}`));
        }
        if (app.cliRepo) {
            lines.push("", `[${text[id].cli_github}](https://github.com/${app.cliRepo})`, "",
                `\`curl -fsSL https://raw.githubusercontent.com/${app.cliRepo}/main/install.sh | sh\``);
        }
        if (related.length) lines.push("", `## ${home.better_together}`, "", related.map(link).join(", "));
        save(appPath(id), lines.join("\n"));
    }
    save("/resume/", resumeMarkdown(about, url));

    if (code !== FALLBACK) continue;
    write("llms.txt", [
        `# ${series} · ${author.name}`, "", `> ${home.meta.description}`, "",
        ...groups.flatMap(({ label, apps }) => [
            `## ${label}`, "",
            ...apps.map((id) => `- [${site.products[id].name}](${origin}${md(appPath(id))}): ${text[id].meta.description}`), "",
        ]),
        "## About", "",
        `- [${series} catalog](${origin}/index.md): Released apps, integrations and upcoming projects.`,
        `- [${author.name}](${origin}/resume.md): ${about.meta.description}`, "",
        "## Other languages", "",
        ...LANGUAGES.filter((l) => l.code !== FALLBACK).map((l) => `- [${l.name}](${origin}${markdownPath("/", l.code)})`), "",
        "## Optional", "",
        `- [Complete English reference](${origin}/llms-full.txt)`,
        `- [Sitemap](${origin}/sitemap.xml)`,
        `- [GitHub](${author.github})`,
    ].join("\n"));
    write("llms-full.txt", documents.join("\n\n---\n\n"));
}

await renderCards(out, site);
// Preserve external links to the previous shared card.
copyFileSync(new URL("assets/social/home.png", out), new URL("assets/site/og-image.png", out));
console.log(`Generated ${urls.length} sitemap entries and Markdown mirrors in ${LANGUAGES.length} languages, ${pages.length} share cards and two AI indexes.`);
