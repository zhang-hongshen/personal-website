// Every product the site shows. Icons come in a light and a dark variant.
import cedarIconLight from "~/assets/cedar/icon-light.svg";
import cedarIconDark from "~/assets/cedar/icon-dark.svg";
import laurelIconLight from "~/assets/laurel/icon-light.svg";
import laurelIconDark from "~/assets/laurel/icon-dark.svg";
import acornIconLight from "~/assets/acorn/icon-light.png";
import acornIconDark from "~/assets/acorn/icon-dark.png";
import willowIconLight from "~/assets/willow/icon-light.svg";
import willowIconDark from "~/assets/willow/icon-dark.svg";
import hollowIconLight from "~/assets/hollow/icon-light.svg";
import hollowIconDark from "~/assets/hollow/icon-dark.svg";
import amberIconLight from "~/assets/amber/icon-light.svg";
import amberIconDark from "~/assets/amber/icon-dark.svg";
import hazelIconLight from "~/assets/hazel/icon-light.svg";
import hazelIconDark from "~/assets/hazel/icon-dark.svg";
import pebbleIconLight from "~/assets/pebble/icon-light.svg";
import pebbleIconDark from "~/assets/pebble/icon-dark.svg";
import mapleIconLight from "~/assets/maple/icon-light.png";
import mapleIconDark from "~/assets/maple/icon-dark.png";
import riverIconLight from "~/assets/river/icon-light.png";
import riverIconDark from "~/assets/river/icon-dark.png";

import robinIconLight from "~/assets/robin/icon-light.svg";
import robinIconDark from "~/assets/robin/icon-dark.svg";
import featherIconLight from "~/assets/feather/icon-light.svg";
import featherIconDark from "~/assets/feather/icon-dark.svg";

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
        id: "cedar", name: "Cedar", category: "ai", brand: "#159c79",
        icon: { light: cedarIconLight, dark: cedarIconDark },
        accent: { light: "#066d54", dark: "#62dfb7" },
    },
    {
        id: "robin", name: "Robin", category: "ai", brand: "#4f46e5",
        icon: { light: robinIconLight, dark: robinIconDark },
        accent: { light: "#4338ca", dark: "#8b7cff" },
    },
    {
        id: "feather", name: "Feather", category: "ai", brand: "#246ff0", ring: false,
        icon: { light: featherIconLight, dark: featherIconDark },
        accent: { light: "#2143c7", dark: "#63bbff" },
    },
    {
        id: "laurel", name: "Laurel", category: "media", brand: "#e5484d",
        icon: { light: laurelIconLight, dark: laurelIconDark },
        accent: { light: "#d93a3a", dark: "#ff5a52" },
    },
    {
        id: "acorn", name: "Acorn", category: "developer", brand: "#d6293e",
        icon: { light: acornIconLight, dark: acornIconDark },
        accent: { light: "#c8283a", dark: "#f0565f" },
    },
    {
        id: "willow", name: "Willow", category: "media", brand: "#6a5cf0",
        icon: { light: willowIconLight, dark: willowIconDark },
        accent: { light: "#5240e4", dark: "#8f85ff" },
    },
    {
        id: "hollow", name: "Hollow", category: "developer", brand: "#1a5cf2", ringTop: true,
        icon: { light: hollowIconLight, dark: hollowIconDark },
        accent: { light: "#1a5cf2", dark: "#4d9eff" },
    },
    {
        id: "amber", name: "Amber", category: "productivity", brand: "#ee9a3a",
        icon: { light: amberIconLight, dark: amberIconDark },
        accent: { light: "#b0560f", dark: "#f5ad4c" },
    },
    {
        id: "hazel", name: "Hazel", category: "developer", brand: "#3a3f9e",
        icon: { light: hazelIconLight, dark: hazelIconDark },
        accent: { light: "#3a3f9e", dark: "#8f96ff" },
    },
    {
        id: "pebble", name: "Pebble", category: "productivity", brand: "#ff6b4a", ring: false,
        icon: { light: pebbleIconLight, dark: pebbleIconDark },
        accent: { light: "#d94a2b", dark: "#ff8c6e" },
    },
    {
        id: "maple", name: "Maple", category: "productivity", brand: "#4a5cf0", ring: false,
        icon: { light: mapleIconLight, dark: mapleIconDark },
        accent: { light: "#3a4ae0", dark: "#7f8cff" },
    },
    {
        id: "river", name: "River", category: "developer", brand: "#1f5fd6", ring: false,
        icon: { light: riverIconLight, dark: riverIconDark },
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
    cedar: "home.on_device_ai_assistant",
    laurel: "home.media_library",
    acorn: "home.redis_client",
    willow: "home.vocal_pitch_correction",
    hollow: "home.linux_containers",
    amber: "home.notes_and_databases",
    hazel: "home.database_client",
    pebble: "home.trackpad_scale",
    maple: "home.scrolling_screenshots",
    river: "home.file_transfer",
    robin: "home.voice_desktop_assistant",
    feather: "home.local_dictation",
};

/** Route handle that tints the page accent (read by root.tsx). */
export type AccentHandle = { accent?: { light: string; dark: string } };
