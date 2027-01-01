import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("products/cedar", "routes/cedar.tsx"),
    route("products/laurel", "routes/laurel.tsx"),
    route("products/acorn", "routes/acorn.tsx"),
    route("products/willow", "routes/willow.tsx"),
    route("products/hollow", "routes/hollow.tsx"),
    route("products/amber", "routes/amber.tsx"),
    route("products/hazel", "routes/hazel.tsx"),
    route("products/pebble", "routes/pebble.tsx"),
    route("products/maple", "routes/maple.tsx"),
    route("products/river", "routes/river.tsx"),
    route("products/robin", "routes/robin.tsx"),
    route("products/feather", "routes/feather.tsx"),
    route("resume", "routes/resume.tsx"),
    // /404 is prerendered and copied to 404.html for Cloudflare Pages (scripts/postbuild.mjs).
    route("404", "routes/not-found.tsx", { id: "not-found" }),
    route("*", "routes/not-found.tsx", { id: "catch-all" }),
] satisfies RouteConfig;
