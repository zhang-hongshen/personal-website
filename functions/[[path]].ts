// Cloudflare Pages Function for HTTP Markdown content negotiation (Accept: text/markdown).
// Normal browser requests (Accept: text/html, ...) pass straight through to static HTML.
// AI agents explicitly requesting text/markdown receive the pre-generated static .md mirror
// at the canonical URL with Vary: Accept, Content-Signal, and X-Markdown-Tokens headers.

type PagesContext = {
    request: Request;
    env: {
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

/** Map a canonical HTML page pathname to its pre-generated static Markdown path, or null for non-HTML assets. */
function markdownPathFor(pathname: string): string | null {
    if (pathname === "/" || pathname === "/index.html") return "/index.md";
    const trimmed = pathname.replace(/\/+$/, "");
    if (!trimmed) return "/index.md";
    // Ignore paths targeting static files (images, scripts, styles, .md, .txt, .xml, etc.).
    if (/\.[a-z0-9]+$/i.test(trimmed)) return null;
    return `${trimmed}.md`;
}

export async function onRequest(context: PagesContext): Promise<Response> {
    const { request, env, next } = context;
    if (request.method !== "GET" && request.method !== "HEAD") {
        return next();
    }

    const url = new URL(request.url);
    const legacy = /^\/products\/([a-z]+)(\.md|\/)?$/.exec(url.pathname);
    if (legacy && Object.hasOwn(previousProducts, legacy[1])) {
        url.pathname = `/products/${previousProducts[legacy[1]]}${legacy[2] === ".md" ? ".md" : "/"}`;
        return Response.redirect(url.toString(), 301);
    }

    const accept = request.headers.get("Accept") ?? "";
    if (!prefersMarkdown(accept)) {
        return next();
    }

    const mdPath = markdownPathFor(url.pathname);
    if (!mdPath) {
        return next();
    }

    const assetUrl = new URL(mdPath, url.origin);
    const assetResponse = await env.ASSETS.fetch(assetUrl.toString());
    if (!assetResponse.ok) {
        return next();
    }

    const markdown = await assetResponse.text();
    const estimatedTokens = Math.ceil(markdown.length / 4);
    const canonicalPath = url.pathname === "/" ? "/" : `${url.pathname.replace(/\/+$/, "")}/`;
    const canonicalUrl = `${url.origin}${canonicalPath}`;

    const headers = new Headers();
    headers.set("Content-Type", "text/markdown; charset=utf-8");
    headers.set("Cache-Control", "public, max-age=3600");
    headers.set("Vary", "Accept");
    headers.set("Content-Signal", CONTENT_SIGNAL);
    headers.set("X-Markdown-Tokens", String(estimatedTokens));
    headers.set("Link", `<${canonicalUrl}>; rel="canonical", </llms.txt>; rel="alternate"; type="text/plain"`);

    return new Response(request.method === "HEAD" ? null : markdown, {
        status: 200,
        headers,
    });
}
