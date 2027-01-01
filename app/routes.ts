import { type RouteConfig, prefix, route } from "@react-router/dev/routes";
import siteData from "./lib/site-data.json";

export default [
    ...prefix(":locale?", [
        route("", "routes/home.tsx"),
        ...Object.keys(siteData.products).map((id) => route(`products/${id}`, `routes/${id}.tsx`)),
        route("resume", "routes/resume.tsx"),
    ]),
    // /404 is prerendered and copied to 404.html for Cloudflare Pages.
    route("404", "routes/not-found.tsx", { id: "not-found" }),
    route("*", "routes/not-found.tsx", { id: "catch-all" }),
] satisfies RouteConfig;
