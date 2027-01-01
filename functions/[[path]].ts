import { FALLBACK, localizedPath, markdownPath, splitPath } from "../app/lib/languages.ts";
import site from "../app/lib/site-data.json" with { type: "json" };

// Cloudflare Pages Function for HTTP Markdown content negotiation (Accept: text/markdown).
// Normal browser requests (Accept: text/html, ...) pass straight through to static HTML.
// AI agents explicitly requesting text/markdown receive the pre-generated static .md mirror
// at the canonical URL with Vary: Accept, Content-Signal, and X-Markdown-Tokens headers.

type PagesContext = {
    request: Request;
    env: {
        SITE_URL?: string;
        ASSETS: {
            fetch: (input: Request | URL | string) => Promise<Response>;
        };
    };
    next: () => Promise<Response>;
};

const previousProducts: Record<string, string> = {
    modelcraft: "cedar",
    vox: "robin",
    cellar: "amber",
    ferry: "river",
    steno: "feather",
    screenshot: "maple",
    arthub: "laurel",
    container: "hollow",
    keel: "acorn",
    pinch: "pebble",
    quaero: "hazel",
    tunestudio: "willow",
};

const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=yes";

/** Parse an HTTP Accept header and return whether text/markdown is explicitly preferred over text/html. */
function prefersMarkdown(acceptHeader: string): boolean {
    if (!acceptHeader || !acceptHeader.toLowerCase().includes("text/markdown")) return false;

    let markdownQ = 0;
    let htmlQ = 0;

    for (const rawPart of acceptHeader.split(",")) {
        const [rawType, ...params] = rawPart.trim().split(";");
        const mediaType = rawType.trim().toLowerCase();
        if (mediaType !== "text/markdown" && mediaType !== "text/html") continue;

        let q = 1;
        for (const param of params) {
            const [k, v] = param.trim().split("=");
            if (k?.toLowerCase() === "q" && v !== undefined) {
                const parsed = Number.parseFloat(v);
                if (!Number.isNaN(parsed)) q = Math.max(0, Math.min(1, parsed));
            }
        }

        if (mediaType === "text/markdown") markdownQ = Math.max(markdownQ, q);
        if (mediaType === "text/html") htmlQ = Math.max(htmlQ, q);
    }

    return markdownQ > 0 && markdownQ >= htmlQ;
}

const pages = ["/", "/resume/", ...Object.keys(site.products).map((id) => `/products/${id}/`)];

// Limit negotiation to published pages. Unknown URLs and assets keep their original status.
export async function onRequest({ request, env, next }: PagesContext): Promise<Response> {
    if (request.method !== "GET" && request.method !== "HEAD") return next();

    const url = new URL(request.url);
    const { locale, path } = splitPath(url.pathname);
    const language = locale?.code ?? FALLBACK;
    if (path === "/products" || path === "/products/") {
        url.pathname = localizedPath("/", language);
        return Response.redirect(url.toString(), 301);
    }
    const legacy = /^\/products\/([a-z]+)(\.md|\/)?$/.exec(path);
    if (legacy && Object.hasOwn(previousProducts, legacy[1])) {
        const target = `/products/${previousProducts[legacy[1]]}${legacy[2] === ".md" ? ".md" : "/"}`;
        url.pathname = localizedPath(target, language);
        return Response.redirect(url.toString(), 301);
    }

    const direct = path.endsWith(".md");
    const base = pages.find((p) => direct
        ? path === markdownPath(p, FALLBACK)
        : path === p || path === p.slice(0, -1) || path === `${p}index.html`);
    if (!base) return next();

    const md = markdownPath(base, language);
    const negotiate = !direct && prefersMarkdown(request.headers.get("Accept") ?? "");
    const asset = negotiate ? await env.ASSETS.fetch(new URL(md, url.origin).toString()) : await next();
    if (!asset.ok) return negotiate ? next() : asset;

    const headers = new Headers(asset.headers);
    headers.set("Content-Signal", CONTENT_SIGNAL);
    headers.set("Content-Language", language);
    if (!direct && !headers.get("Vary")?.toLowerCase().split(/,\s*/).includes("accept")) {
        headers.append("Vary", "Accept");
    }
    const canonical = new URL(localizedPath(base, language), env.SITE_URL || site.defaultSiteUrl);
    const link = direct || negotiate
        ? `<${canonical}>; rel="canonical"`
        : `<${md}>; rel="alternate"; type="text/markdown"`;
    headers.append("Link", `${link}, </llms.txt>; rel="alternate"; type="text/plain"`);

    if (direct || negotiate) {
        headers.set("Content-Type", "text/markdown; charset=utf-8");
        headers.set("Cache-Control", "public, max-age=3600");
    }
    let body: BodyInit | null = asset.body;
    if (negotiate) {
        const markdown = await asset.text();
        headers.set("X-Markdown-Tokens", String(Math.ceil(markdown.length / 4)));
        headers.delete("Content-Encoding");
        headers.delete("Content-Length");
        body = markdown;
    }
    return new Response(request.method === "HEAD" ? null : body, { status: asset.status, headers });
}
