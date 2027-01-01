// Check the deployed files and run the Pages request handler against those same assets.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";
import { LANGUAGES, localizedPath, markdownPath } from "../app/lib/languages.ts";
import site from "../app/lib/site-data.json" with { type: "json" };

// Use Vite to load the same plain JSON import that Pages bundles for the request handler.
const handler = fileURLToPath(new URL("../functions/[[path]].ts", import.meta.url));
const { module: { onRequest } } = await runnerImport(handler);

const out = new URL("../build/client/", import.meta.url);
const read = (path) => readFileSync(new URL(path.slice(1), out), "utf8");
const origin = (process.env.SITE_URL || process.env.VITE_SITE_URL || site.defaultSiteUrl).replace(/\/+$/, "");
const pages = ["/", "/resume/", ...Object.keys(site.products).map((id) => `/products/${id}/`)];
const sitemap = [...read("/sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const blocked = /\b(?:mac(?:book|os|intosh)?|iphone|ipad(?:os)?|ios|devices?|apple silicon|kindle|smartphones?|laptops?|on[- ‑]device|local ai|hard drive)\b|设备|裝置|端侧|端側|本機|本机|本地|手机|手機|電腦|电脑|硬盘|硬碟|顯示器|显示器|デバイス|パソコン|온디바이스|기기에서|dispositivo|appareil|\bgeräte?\b/i;

function checkCopy(text, path) {
    const match = text.match(blocked);
    assert.ok(!match, `${path} contains “${match?.[0]}”`);
}

// Include accessible labels and metadata without treating asset names or viewport settings as copy.
function checkHtml(html, graph, url) {
    const markup = html.replace(/<(script|style)\b[^>]*>.*?<\/\1>/gs, "");
    checkCopy(markup.replace(/<[^>]+>/g, " "), url);
    checkCopy(JSON.stringify(graph), url);
    for (const [, text] of markup.matchAll(/\s(?:aria-label|title|alt|placeholder)="([^"]*)"/g)) checkCopy(text, url);
    for (const [tag] of markup.matchAll(/<meta (?:name|property)="(?:description|og:[^"]+|twitter:[^"]+)"[^>]*>/g)) checkCopy(tag, url);
}

function keys(obj, prefix = "") {
    return Object.entries(obj).flatMap(([key, val]) =>
        typeof val === "object" && !Array.isArray(val) ? keys(val, prefix + key + ".") : [prefix + key]);
}

const locale = (code) => JSON.parse(readFileSync(new URL(`../app/locales/${code}.json`, import.meta.url), "utf8"));
const expectedKeys = keys(locale("en")).sort();
const request = (path, accept, method = "GET") => onRequest({
    request: new Request(origin + path, { method, headers: { Accept: accept } }),
    env: {
        SITE_URL: origin,
        ASSETS: { fetch: (input) => new Response(read(new URL(input).pathname)) },
    },
    next: () => new Response("pass through", { headers: { Vary: "Accept-Encoding" } }),
});

assert.equal(sitemap.length, LANGUAGES.length * pages.length);
assert.match(read("/404.html"), /content="noindex, follow"/);
assert.ok(read("/robots.txt").includes(`Sitemap: ${origin}/sitemap.xml`));
for (const file of ["/llms.txt", "/llms-full.txt"]) checkCopy(read(file), file);

for (const { code } of LANGUAGES) {
    const messages = locale(code);
    assert.deepEqual(keys(messages).filter((k) => k !== "about.certificate").sort(), expectedKeys, code);
    checkCopy(JSON.stringify(messages), code);
    const titles = new Set();
    for (const base of pages) {
        const path = localizedPath(base, code);
        const url = origin + path;
        const md = markdownPath(base, code);
        const html = read(path + "index.html");
        const text = read(md);
        const head = html.split("</head>")[0];
        const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
        const page = graph.find((item) => item["@id"] === url + "#webpage");
        assert.ok(sitemap.includes(url), url);
        assert.equal(page?.inLanguage, code, url);
        assert.ok(head.includes(`<html lang="${code}"`), url);
        assert.equal(html.match(/<h1\b/g)?.length, 1, url);
        assert.equal(head.match(/<title>/g)?.length, 1, url);
        assert.equal(head.match(/rel="canonical"/g)?.length, 1, url);
        assert.ok(head.includes(`rel="canonical" href="${url}"`), url);
        assert.ok(head.includes(`property="og:url" content="${url}"`), url);
        assert.ok(head.includes(`href="${origin}${md}"`), url);
        for (const { code: other } of [...LANGUAGES, { code: "x-default" }]) {
            const alternate = other === "x-default" ? base : localizedPath(base, other);
            assert.ok(head.includes(`hrefLang="${other}" href="${origin}${alternate}"`), `${url} → ${other}`);
        }
        assert.ok(text.includes(page.description) && text.includes(`(${url})`), md);
        assert.ok(graph.some((entry) => entry["@id"] === page.mainEntity["@id"]), url);
        assert.ok(!titles.has(page.name), `Duplicate title: ${page.name}`);
        titles.add(page.name);
        const png = readFileSync(new URL(new URL(page.image).pathname.slice(1), out));
        assert.equal(png.readUInt32BE(16), site.ogImageWidth);
        assert.equal(png.readUInt32BE(20), site.ogImageHeight);
        checkHtml(html, graph, url);
        checkCopy(text, md);
        for (const [, href] of html.matchAll(/<a\b[^>]*\shref="(\/[^"]*)"/g)) {
            assert.ok(sitemap.includes(origin + href), href);
            assert.ok(href.startsWith(localizedPath("/", code)), href);
        }
        if (page["@type"] === "CollectionPage") {
            const apps = graph.find((obj) => obj["@type"] === "ItemList");
            const cards = [...html.matchAll(/<article\b[^>]*><a\b[^>]*href="([^"]+)"/g)];
            assert.equal(cards.length, Object.keys(site.products).length);
            assert.deepEqual(cards.map((m) => origin + m[1]), apps.itemListElement.map((entry) => entry.item.url));
        }

        const response = await request(path, "text/markdown");
        assert.equal(response.headers.get("Content-Language"), code);
        assert.equal(await response.text(), text, md);
        const direct = await request(md, "*/*");
        assert.ok(direct.headers.get("Link").includes(`<${url}>; rel="canonical"`), md);
        const browser = await request(path, "text/html, text/markdown;q=0.1");
        assert.equal(browser.headers.get("Vary"), "Accept-Encoding, Accept");
        assert.equal(await browser.text(), "pass through");
    }
}

assert.equal((await request("/zh-cn/", "text/markdown", "HEAD")).body, null);
assert.equal(await (await request("/ja/products/pebble/index.html", "text/markdown")).text(), read("/ja/products/pebble.md"));
assert.equal((await request("/fr/products/pinch.md", "*/*")).headers.get("Location"), origin + "/fr/products/pebble.md");
assert.equal((await request("/products/pinch/?a=1", "*/*")).headers.get("Location"), origin + "/products/pebble/?a=1");
assert.equal(await (await request("/unknown/", "text/markdown")).text(), "pass through");
console.log(`Verified ${sitemap.length} pages, localized Markdown, metadata, sitemap, social cards and content negotiation.`);
