import type { Config } from "@react-router/dev/config";

// Static site: every page is rendered to HTML at build time (build/client), which
// Cloudflare Pages serves as-is. No server code runs.
export default {
    ssr: false,
    prerender: [
        "/",
        "/products/cedar",
        "/products/laurel",
        "/products/acorn",
        "/products/willow",
        "/products/hollow",
        "/products/amber",
        "/products/hazel",
        "/products/pebble",
        "/products/maple",
        "/products/river",
        "/products/robin",
        "/products/feather",
        "/resume",
        "/404",
    ],
} satisfies Config;
