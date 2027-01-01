import { ChevronDown, Globe, Monitor, Moon, Sun } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Link } from "~/components/localized-link";
import { LANGUAGE_KEY } from "~/lib/i18n";
import { FALLBACK, LANGUAGES, localizedPath, splitPath } from "~/lib/languages";
import { PRODUCT_GROUPS } from "~/lib/products";
import { useTheme } from "~/lib/theme";
import { cn } from "~/lib/utils";
import { ProductIcon } from "./product-icon";

const tab =
    "flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-[color,background-color,box-shadow,transform] duration-150 hover:bg-foreground/[0.06] hover:text-foreground hover:no-underline active:scale-[0.97] dark:hover:bg-white/[0.08] max-sm:px-[10px] max-sm:text-[13.5px] cursor-pointer";
const activeTab = "liquid-glass-active font-semibold text-foreground hover:bg-transparent dark:hover:bg-transparent";
const controlButton =
    "gap-1.5 border-transparent hover:bg-foreground/[0.06] hover:text-foreground active:scale-[0.97] dark:hover:bg-white/[0.08] data-[state=open]:text-foreground";

const THEME_ICONS = { system: Monitor, light: Sun, dark: Moon };

export function Navbar({ onLanguageChange }: { onLanguageChange: (code: string) => void }) {
    const { t, i18n } = useTranslation();
    const location = useLocation();
    const { path: pathname } = splitPath(location.pathname);
    const navigate = useNavigate();
    const setLanguage = (code: string) => {
        try { localStorage.setItem(LANGUAGE_KEY, code); } catch { /* storage unavailable */ }
        onLanguageChange(code);
        navigate({ pathname: localizedPath(pathname, code), search: location.search, hash: location.hash }, { preventScrollReset: true });
    };
    const { theme, next, cycle } = useTheme();
    const language = LANGUAGES.find((l) => l.code === i18n.language) ?? LANGUAGES.find((l) => l.code === FALLBACK) ?? LANGUAGES[0];
    const ThemeIcon = THEME_ICONS[theme];
    const themeLabel = t("common.theme.label", { current: t(`common.theme.${theme}`), next: t(`common.theme.${next}`) });

    return (
        <header className="scroll-edge-top no-print pointer-events-none sticky top-0 z-[100] shrink-0 pt-3.5 pb-3">
            <div className="wrap flex items-center justify-between gap-3 max-sm:px-3">
                <nav
                    aria-label={t("common.nav.primary")}
                    className="liquid-glass pointer-events-auto flex items-center gap-0.5 rounded-full p-1"
                >
                    <Link to="/" aria-current={pathname === "/" ? "page" : undefined} className={cn(tab, pathname === "/" && activeTab)}>
                        {t("common.nav.home")}
                    </Link>
                    <DropdownMenu modal={false}>
                        <DropdownMenuTrigger className={cn(tab, "group", pathname.startsWith("/products/") && activeTab)}>
                            {t("common.nav.products")}
                            <ChevronDown className="size-3.5 opacity-70 transition-transform duration-200 group-data-[state=open]:rotate-180" strokeWidth={2.5} />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="start"
                            collisionPadding={12}
                            className="max-h-[var(--radix-dropdown-menu-content-available-height)] gap-x-1.5 overflow-y-auto min-[560px]:w-[520px] min-[560px]:columns-2"
                        >
                            {/* Groups flow down two columns, so a small group doesn't leave a hole beside a big one. */}
                            {PRODUCT_GROUPS.map(({ category, products }) => (
                                <DropdownMenuGroup key={category} className="break-inside-avoid">
                                    <DropdownMenuLabel>{t(`common.category.${category}`)}</DropdownMenuLabel>
                                    {products.map((p) => (
                                        <DropdownMenuItem key={p.id} asChild className={cn(pathname.startsWith(`/products/${p.id}`) && "liquid-glass-active")}>
                                            <Link to={`/products/${p.id}/`}>
                                                <ProductIcon id={p.id} className="-m-0.5 size-10 flex-none" width={36} height={36} />
                                                <strong className="font-semibold">{p.name}</strong>
                                            </Link>
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuGroup>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </nav>

                <div className="liquid-glass pointer-events-auto flex items-center gap-0.5 rounded-full p-1">
                    <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" lift={false} className={cn(controlButton, "w-auto px-2.5 max-sm:w-9 max-sm:px-0")} aria-label={t("common.nav.language")}>
                                <Globe />
                                <span className="max-sm:hidden">{language.name}</span>
                                <ChevronDown className="!size-3 opacity-60 max-sm:hidden" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto">
                            <DropdownMenuRadioGroup value={language.code} onValueChange={setLanguage}>
                                {LANGUAGES.map((l) => (
                                    <DropdownMenuRadioItem key={l.code} value={l.code} lang={l.code}>
                                        {l.name}
                                    </DropdownMenuRadioItem>
                                ))}
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Button variant="ghost" size="icon" lift={false} className={controlButton} onClick={cycle} title={themeLabel} aria-label={themeLabel}>
                        <ThemeIcon />
                    </Button>
                </div>
            </div>
        </header>
    );
}
