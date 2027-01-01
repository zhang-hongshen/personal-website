import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import aspenLight from "~/assets/aspen/icon-light.svg";
import aspenDark from "~/assets/aspen/icon-dark.svg";
import ravenLight from "~/assets/raven/icon-light.svg";
import ravenDark from "~/assets/raven/icon-dark.svg";
import otter from "~/assets/otter/icon.png";
import { ThemedImage } from "~/components/themed-image";
import { ProductIcon } from "~/components/product-icon";
import { ProductRing } from "~/components/product-ring";
import { PageMeta } from "~/components/seo";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { CATEGORIES, PRODUCT_GROUPS, PRODUCT_LABEL_KEYS, type Category } from "~/lib/products";
import { buildHomeJsonLd, SERIES, SITE_NAME } from "~/lib/site";
import { cn } from "~/lib/utils";

type Filter = "all" | Category;

const PREVIEWS = [
    { name: "Aspen", category: "productivity", label: "home.aspen_label", light: aspenLight, dark: aspenDark },
    { name: "Raven", category: "developer", label: "home.raven_label", light: ravenLight, dark: ravenDark },
    { name: "Otter", category: "productivity", label: "home.otter_label", light: otter, dark: otter },
] as const;

const HOME_KEYWORDS = [
    SERIES,
    "Hongshen Zhang",
    "macOS apps",
    "local AI macOS",
    "Apple Silicon apps",
    "Cedar",
    "Robin",
    "Feather",
    "Acorn",
    "Hazel",
    "Hollow",
    "Laurel",
    "Willow",
    "Amber",
    "River",
    "Pebble",
    "Maple",
];

export default function Home() {
    const { t } = useTranslation();
    const [filter, setFilter] = useState<Filter>("all");
    const previews = PREVIEWS.filter((p) => filter === "all" || filter === p.category);
    const visibleGroups = filter === "all" ? PRODUCT_GROUPS : PRODUCT_GROUPS.filter((g) => g.category === filter);

    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <PageMeta
                title={`${SERIES} · ${SITE_NAME} — ${t("home.meta.title")}`}
                description={t("home.meta.description")}
                path="/"
                keywords={HOME_KEYWORDS}
                jsonLd={buildHomeJsonLd()}
            />

            <section className="pt-16 pb-12 text-center">
                <div className="wrap">
                    <h1 className="text-[clamp(56px,7vw,84px)] leading-[1.04] font-bold tracking-[-0.055em]">{SERIES}</h1>
                    <p className="mt-3 text-xl tracking-tight text-muted-foreground text-balance">{t("home.made_for_every_day")}</p>
                    <search className="mt-7 flex justify-center" aria-label={t("home.filter_by_category")}>
                        <div
                            role="group"
                            aria-label={t("home.filter_by_category")}
                            className="liquid-glass inline-flex max-w-full flex-nowrap items-center gap-0.5 overflow-x-auto rounded-full p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            {(["all", ...CATEGORIES] as Filter[]).map((cat) => {
                                const active = filter === cat;
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setFilter(cat)}
                                        className={cn(
                                            "flex-none cursor-pointer rounded-full px-3.5 py-1.5 text-[13.5px] font-medium whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.97]",
                                            active
                                                ? "liquid-glass-active text-foreground"
                                                : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]",
                                        )}
                                    >
                                        {cat === "all" ? t("home.all_categories") : t(`common.category.${cat}`)}
                                    </button>
                                );
                            })}
                        </div>
                    </search>
                </div>
            </section>

            <section className="pb-20">
                {visibleGroups.map(({ category, products }) => (
                    <div key={category} className="wrap mb-14 last:mb-0">
                        <h2 className="mb-5 text-[22px] font-bold tracking-[-0.01em]">{t(`common.category.${category}`)}</h2>
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-5">
                            {products.map((p) => {
                                const href = `/products/${p.id}/`;
                                return (
                                    <Card
                                        as="article"
                                        key={p.id}
                                        className="product-card relative flex flex-col gap-[16px] overflow-hidden p-7 transition-[transform,box-shadow,border-color] duration-250 hover:-translate-y-1 hover:border-border-strong hover:shadow-float sm:p-8"
                                        style={{ "--brand": p.brand } as React.CSSProperties}
                                    >
                                        <Link className="flex items-center gap-[18px] text-inherit hover:no-underline" to={href}>
                                            <ProductIcon id={p.id} className="-m-1 size-[80px] sm:size-[88px]" width={80} height={80} />
                                            <div>
                                                <h3 className="text-2xl font-bold">{p.name}</h3>
                                                <p className="mt-1 text-[15px] text-muted-foreground">{t(PRODUCT_LABEL_KEYS[p.id])}</p>
                                            </div>
                                        </Link>
                                        <p className="text-muted-foreground">{t(`${p.id}.tagline`)}</p>
                                        <div className="mt-auto flex flex-wrap items-center gap-3">
                                            <Button asChild variant="outline">
                                                <Link to={href}>
                                                    {t("home.learn_more")}
                                                    <span className="sr-only"> — {p.name}</span>
                                                </Link>
                                            </Button>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                ))}
                {previews.length > 0 && (
                    <div className="wrap">
                        <h2 className="mb-5 text-[22px] font-bold tracking-[-0.01em]">{t("home.in_development")}</h2>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                            {previews.map((p) => (
                                <Card as="article" key={p.name} className="flex items-center gap-4 p-6">
                                    <ThemedImage light={p.light} dark={p.dark} width={68} height={68}
                                        className={p.name === "Otter" ? "mx-1.5 size-14 rounded-[23%]" : "size-[68px]"} />
                                    <div>
                                        <h3 className="text-xl font-bold">{p.name}</h3>
                                        <p className="mt-1 text-[15px] text-muted-foreground">{t(p.label)}</p>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            <section className="py-20 text-center">
                <div className="wrap">
                    <p className="mb-3 inline-flex items-center gap-2 text-[13px] font-semibold text-primary">{t("home.better_together")}</p>
                    <h2 className="mb-3.5 text-[clamp(28px,4vw,40px)] font-bold">{t("home.one_conversation_every_app")}</h2>
                    <p className="mx-auto max-w-[640px] text-[17px] text-muted-foreground">{t("home.tell_cedar_what_you_need")}</p>
                    <ProductRing hubs={["cedar", "robin"]} className="mt-10" />
                </div>
            </section>
        </main>
    );
}
