import { useLayoutEffect, useMemo, useState } from "react";
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useMatches, useParams } from "react-router";
import { I18nextProvider } from "react-i18next";

import "./app.css";
import { Footer } from "~/components/footer";
import { Navbar } from "~/components/navbar";
import { createI18n, detectLanguage, LANGUAGE_KEY } from "~/lib/i18n";
import { FALLBACK, LANGUAGES, splitPath } from "~/lib/languages";
import type { AccentHandle } from "~/lib/products";
import { AUTHOR } from "~/lib/site";
import { applyStoredTheme, THEME_KEY } from "~/lib/theme";
import NotFound from "./routes/not-found";
import type { Route } from "./+types/root";

// Runs in <head> before the first paint: applies the stored theme, and hides the page
// (at most ~1.5 s) when it is about to switch from the prerendered English.
const headScript =
    `(${applyStoredTheme})(${JSON.stringify(THEME_KEY)});` +
    `(function(){var d=document.documentElement;` +
    `if(d.lang==="${FALLBACK}"&&(${detectLanguage})(${JSON.stringify(LANGUAGES)},${JSON.stringify(FALLBACK)},${JSON.stringify(LANGUAGE_KEY)})!==${JSON.stringify(FALLBACK)}){` +
    `d.classList.add("i18n-pending");setTimeout(function(){d.classList.remove("i18n-pending")},1500)}})();`;

export const links: Route.LinksFunction = () => [
    { rel: "icon", href: "/assets/site/icon.svg", type: "image/svg+xml" },
    { rel: "alternate icon", href: "/assets/site/icon-32.png", type: "image/png" },
    { rel: "apple-touch-icon", href: "/assets/site/apple-touch-icon.png" },
    { rel: "alternate", type: "text/plain", href: "/llms.txt", title: "LLMs.txt" },
    { rel: "alternate", type: "text/plain", href: "/llms-full.txt", title: "LLMs Full Knowledge Base" },
    { rel: "sitemap", type: "application/xml", href: "/sitemap.xml", title: "Sitemap" },
    { rel: "preconnect", href: "https://fonts.googleapis.com" },
    { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
    { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" },
];

export function Layout({ children }: { children: React.ReactNode }) {
    const { locale } = splitPath(useLocation().pathname);
    const [preferred, setPreferred] = useState<string>();
    // Hydrate in the language of the actual document. All unknown URLs share one 404.html.
    const language = !preferred && typeof document !== "undefined"
        ? document.documentElement.lang
        : locale?.code ?? preferred ?? FALLBACK;
    const i18n = useMemo(() => createI18n(language), [language]);

    // Explicit language URLs always win. Keep browser detection on the original unprefixed URLs.
    useLayoutEffect(() => {
        setPreferred(detectLanguage(LANGUAGES, FALLBACK, LANGUAGE_KEY));
        document.documentElement.classList.remove("i18n-pending");
    }, []);
    // The deepest route with an accent in its handle tints the whole page.
    const accent = useMatches()
        .map((m) => (m.handle as AccentHandle | undefined)?.accent)
        .filter(Boolean)
        .pop();
    const style = accent ? ({ "--accent-l": accent.light, "--accent-d": accent.dark } as React.CSSProperties) : undefined;

    return (
        <html lang={i18n.language} style={style} suppressHydrationWarning>
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <meta name="author" content={AUTHOR.name} />
                <meta name="theme-color" content="#fafafa" media="(prefers-color-scheme: light)" />
                <meta name="theme-color" content="#09090b" media="(prefers-color-scheme: dark)" />
                <script dangerouslySetInnerHTML={{ __html: headScript }} />
                <Meta />
                <Links />
            </head>
            <body className="flex min-h-dvh flex-col print:block print:min-h-0">
                <I18nextProvider i18n={i18n}>
                    <a href="#main-content" className="skip-link no-print">
                        {i18n.t("common.nav.skip_to_content")}
                    </a>
                    <Navbar onLanguageChange={setPreferred} />
                    {children}
                    <Footer />
                </I18nextProvider>
                <ScrollRestoration />
                <Scripts />
            </body>
        </html>
    );
}

export default function App() {
    const { locale } = useParams();
    if (locale && !splitPath(`/${locale}`).locale) return <NotFound />;
    return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : "Something went wrong";
    return (
        <main className="wrap py-24 text-center">
            <h1 className="text-4xl font-bold">{message}</h1>
        </main>
    );
}
