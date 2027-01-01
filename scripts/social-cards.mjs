import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createElement as h } from "react";
import { ImageResponse } from "@vercel/og";

// Keep the artwork language-neutral. Each translation supplies its own title and description.
function icon(id, size) {
    const file = new URL(id ? `../app/assets/${id}/icon-light.svg` : "../public/assets/site/icon.svg", import.meta.url);
    if (!existsSync(file)) file.pathname = file.pathname.replace(/\.svg$/, ".png");
    const mime = file.pathname.endsWith(".svg") ? "image/svg+xml" : "image/png";
    const src = `data:${mime};base64,${readFileSync(file).toString("base64")}`;
    return h("img", { src, width: size, height: size });
}

const row = (style, ...children) => h("div", { style: { display: "flex", alignItems: "center", ...style } }, ...children);

export async function renderCards(out, site) {
    const { ogImageWidth: width, ogImageHeight: height, series, products, author } = site;
    const ids = Object.keys(products);
    const dir = new URL("assets/social/", out);
    mkdirSync(dir, { recursive: true });

    for (const page of ["home", ...ids, "resume"]) {
        const home = page === "home";
        const resume = page === "resume";
        const title = home ? series : resume ? author.name : products[page].name;
        const art = home
            ? row({ width: 532, flexWrap: "wrap" }, ...ids.map((id) => icon(id, 133)))
            : icon(resume ? null : page, resume ? 286 : 400);
        const card = row({
            width, height, boxSizing: "border-box", color: "#fafafa", backgroundColor: "#09090b", padding: "68px 86px",
            justifyContent: "space-between",
            backgroundImage: "radial-gradient(ellipse at 78% 22%, #35334e, #131524 43%, #09090b 78%)",
        },
            row({ height: "100%", flexDirection: "column", alignItems: "flex-start", justifyContent: "space-between" },
                row({ fontSize: 32, letterSpacing: "-1px", gap: 16, color: "#dadbe3" },
                    icon(null, 52), home ? author.name : series),
                row({ fontSize: home ? 152 : resume ? 86 : 124, fontWeight: 700, letterSpacing: "-0.025em" }, title),
                row({ fontSize: 27, color: "#b1b3c2" }, new URL(site.defaultSiteUrl).hostname),
            ),
            art,
        );
        const png = new ImageResponse(card, { width, height });
        writeFileSync(new URL(`${page}.png`, dir), Buffer.from(await png.arrayBuffer()));
    }
}
