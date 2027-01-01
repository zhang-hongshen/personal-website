import { Link as RouterLink, NavLink as RouterNavLink } from "react-router";
import { useTranslation } from "react-i18next";
import { localizedPath } from "~/lib/languages";

type SiteLinkProps<T> = Omit<T, "to"> & { to: string };

export function Link({ to, ...props }: SiteLinkProps<React.ComponentProps<typeof RouterLink>>) {
    const { i18n } = useTranslation();
    return <RouterLink {...props} to={localizedPath(to, i18n.language)} />;
}

export function NavLink({ to, ...props }: SiteLinkProps<React.ComponentProps<typeof RouterNavLink>>) {
    const { i18n } = useTranslation();
    return <RouterNavLink {...props} to={localizedPath(to, i18n.language)} />;
}
