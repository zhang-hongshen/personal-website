// Every product the site shows. Icons come in a light and a dark variant.
import modelcraftIconLight from "~/assets/modelcraft/icon-light.png";
import modelcraftIconDark from "~/assets/modelcraft/icon-dark.png";
import arthubIconLight from "~/assets/arthub/icon-light.svg";
import arthubIconDark from "~/assets/arthub/icon-dark.svg";
import keelIconLight from "~/assets/keel/icon-light.png";
import keelIconDark from "~/assets/keel/icon-dark.png";
import tunestudioIconLight from "~/assets/tunestudio/icon-light.svg";
import tunestudioIconDark from "~/assets/tunestudio/icon-dark.svg";
import containerIconLight from "~/assets/container/icon-light.svg";
import containerIconDark from "~/assets/container/icon-dark.svg";
import cellarIconLight from "~/assets/cellar/icon-light.svg";
import cellarIconDark from "~/assets/cellar/icon-dark.svg";
import quaeroIconLight from "~/assets/quaero/icon-light.svg";
import quaeroIconDark from "~/assets/quaero/icon-dark.svg";
import pinchIconLight from "~/assets/pinch/icon-light.svg";
import pinchIconDark from "~/assets/pinch/icon-dark.svg";
import screenshotIconLight from "~/assets/screenshot/icon-light.png";
import screenshotIconDark from "~/assets/screenshot/icon-dark.png";
import ferryIconLight from "~/assets/ferry/icon-light.png";
import ferryIconDark from "~/assets/ferry/icon-dark.png";

import voxIconLight from "~/assets/vox/icon-light.png";
import voxIconDark from "~/assets/vox/icon-dark.png";
import stenoIconLight from "~/assets/steno/icon-light.svg";
import stenoIconDark from "~/assets/steno/icon-dark.svg";

/** Groups on the home page and in the Products menu, in display order. */
export const CATEGORIES = ["ai", "developer", "media", "productivity"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Product = {
    id: string;
    name: string;
    category: Category;
    icon: { light: string; dark: string };
    /** Card glow on the home page. */
    brand: string;
    /** Page accent in light and dark mode. */
    accent: { light: string; dark: string };
    /** Sits at the top of the product ring; otherwise two products sit left and right. */
    ringTop?: boolean;
    /** false: doesn't connect with the AI hubs yet, so it stays off the ring. */
    ring?: boolean;
};

export const PRODUCTS: Product[] = [
    {
        id: "modelcraft", name: "ModelCraft", category: "ai", brand: "#e08a4e",
        icon: { light: modelcraftIconLight, dark: modelcraftIconDark },
        accent: { light: "#b85a24", dark: "#f0a06a" },
    },
    {
        id: "vox", name: "Vox", category: "ai", brand: "#4f46e5",
        icon: { light: voxIconLight, dark: voxIconDark },
        accent: { light: "#4338ca", dark: "#8b7cff" },
    },
    {
        id: "steno", name: "Steno", category: "ai", brand: "#246ff0", ring: false,
        icon: { light: stenoIconLight, dark: stenoIconDark },
        accent: { light: "#2143c7", dark: "#63bbff" },
    },
    {
        id: "arthub", name: "Arthub", category: "media", brand: "#e5484d",
        icon: { light: arthubIconLight, dark: arthubIconDark },
        accent: { light: "#d93a3a", dark: "#ff5a52" },
    },
    {
        id: "keel", name: "Keel", category: "developer", brand: "#d6293e",
        icon: { light: keelIconLight, dark: keelIconDark },
        accent: { light: "#c8283a", dark: "#f0565f" },
    },
    {
        id: "tunestudio", name: "TuneStudio", category: "media", brand: "#6a5cf0",
        icon: { light: tunestudioIconLight, dark: tunestudioIconDark },
        accent: { light: "#5240e4", dark: "#8f85ff" },
    },
    {
        id: "container", name: "Container", category: "developer", brand: "#1a5cf2", ringTop: true,
        icon: { light: containerIconLight, dark: containerIconDark },
        accent: { light: "#1a5cf2", dark: "#4d9eff" },
    },
    {
        id: "cellar", name: "Cellar", category: "productivity", brand: "#ee9a3a",
        icon: { light: cellarIconLight, dark: cellarIconDark },
        accent: { light: "#b0560f", dark: "#f5ad4c" },
    },
    {
        id: "quaero", name: "Quaero", category: "developer", brand: "#3a3f9e",
        icon: { light: quaeroIconLight, dark: quaeroIconDark },
        accent: { light: "#3a3f9e", dark: "#8f96ff" },
    },
    {
        id: "pinch", name: "Pinch", category: "productivity", brand: "#ff6b4a", ring: false,
        icon: { light: pinchIconLight, dark: pinchIconDark },
        accent: { light: "#d94a2b", dark: "#ff8c6e" },
    },
    {
        id: "screenshot", name: "Screenshot", category: "productivity", brand: "#4a5cf0", ring: false,
        icon: { light: screenshotIconLight, dark: screenshotIconDark },
        accent: { light: "#3a4ae0", dark: "#7f8cff" },
    },
    {
        id: "ferry", name: "Ferry", category: "developer", brand: "#1f5fd6", ring: false,
        icon: { light: ferryIconLight, dark: ferryIconDark },
        accent: { light: "#1f5fd6", dark: "#5f9bff" },
    },
];

/** Products grouped by category, in category order. */
export const PRODUCT_GROUPS = CATEGORIES.map((category) => ({
    category,
    products: PRODUCTS.filter((p) => p.category === category),
}));

export function getProduct(id: string): Product {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) throw new Error(`Unknown product ${id}`);
    return product;
}

/** Translation key for each product's short role label (used in cards, page titles, and related links). */
export const PRODUCT_LABEL_KEYS: Record<string, string> = {
    modelcraft: "home.on_device_ai_assistant",
    arthub: "home.media_library",
    keel: "home.redis_client",
    tunestudio: "home.vocal_pitch_correction",
    container: "home.linux_containers",
    cellar: "home.notes_and_databases",
    quaero: "home.database_client",
    pinch: "home.trackpad_scale",
    screenshot: "home.scrolling_screenshots",
    ferry: "home.file_transfer",
    vox: "home.voice_desktop_assistant",
    steno: "home.local_dictation",
};

/** Route handle that tints the page accent (read by root.tsx). */
export type AccentHandle = { accent?: { light: string; dark: string } };
