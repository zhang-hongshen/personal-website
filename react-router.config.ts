import type { Config } from "@react-router/dev/config";
import { LANGUAGES, localizedPath } from "./app/lib/languages";
import siteData from "./app/lib/site-data.json";

const pages = ["/", ...Object.keys(siteData.products).map((id) => `/products/${id}`), "/resume"];

export default {
    ssr: false,
    prerender: [
        ...LANGUAGES.flatMap(({ code }) => pages.map((path) => localizedPath(path, code).replace(/\/$/, "") || "/")),
        "/404",
    ],
} satisfies Config;
