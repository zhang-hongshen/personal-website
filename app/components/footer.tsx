import { NavLink } from "~/components/localized-link";
import { useTranslation } from "react-i18next";

import { cn } from "~/lib/utils";

const link =
    "text-[13px] text-muted-foreground transition-colors hover:text-foreground hover:no-underline";

export function Footer() {
    const { t } = useTranslation();
    return (
        <footer className="no-print mt-auto shrink-0 border-t border-border">
            <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-7 max-sm:flex-col max-sm:text-center">
                <div className="flex items-center gap-2.5 text-[13px] text-faint">
                    <img src="/assets/site/icon.svg" alt="" width={18} height={18} className="size-[18px] shrink-0 rounded-[4px]" aria-hidden="true" />
                    <span>{t("common.footer.copyright")}</span>
                </div>
                <nav className="flex items-center gap-5" aria-label={t("common.footer.links")}>
                    <NavLink
                        to="/resume/"
                        className={({ isActive }) => cn(link, isActive && "font-medium text-foreground")}
                    >
                        {t("common.nav.about")}
                    </NavLink>
                    <a className={link} href="https://github.com/zhang-hongshen" target="_blank" rel="noreferrer">
                        GitHub
                    </a>
                    <a className={link} href="mailto:zhanghongshen716@gmail.com">
                        {t("common.footer.contact")}
                    </a>
                </nav>
            </div>
        </footer>
    );
}
