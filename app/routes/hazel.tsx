import { useState } from "react";
import { useTranslation } from "react-i18next";

import { HazelSafetyPreview } from "~/components/feature-widgets";
import { HazelDemo, type HazelStop } from "~/components/hazel-demo";
import {
    DownloadButton, Hero, Points, ProductMeta, Section, Statement,
} from "~/components/sections";
import { FeatureTour, type TourStop } from "~/components/tour";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("hazel").accent };

const STOPS: TourStop<HazelStop>[] = [
    { id: "sql", title: "hazel.demo_sql_title", body: "hazel.demo_sql_body" },
    { id: "console", title: "hazel.sql_next_to_your_rows", body: "hazel.demo_console_body" },
    { id: "vector", title: "hazel.demo_vector_title", body: "hazel.demo_vector_body" },
];

const POINTS = [
    { title: "hazel.passwords_in_keychain", body: "hazel.passwords_are_kept_in_the" },
    { title: "hazel.tls_when_you_want_it", body: "hazel.require_encryption_or_verify_the" },
    { title: "hazel.no_dependencies", body: "hazel.the_mysql_and_postgresql_protocols" },
    { title: "hazel.null_is_null", body: "hazel.sql_null_shows_as_a" },
];

export default function Hazel() {
    const { t } = useTranslation();
    const [stop, setStop] = useState<HazelStop>("sql");
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="hazel" />
            <Hero
                id="hazel"
                tint="#5b62d6 18%"
                action={<DownloadButton repo="zhang-hongshen/Quaero" />}
                note={t("hazel.requirements")}
            >
                <FeatureTour className="mt-16" stops={STOPS} stop={stop} onStop={setStop}>
                    <HazelDemo tour={{ stop, onStop: setStop }} />
                </FeatureTour>
            </Hero>

            <Statement className="pb-6" eyebrow="hazel.security" title="hazel.careful_with_your_credentials" />
            <Section className="pt-0 pb-10">
                <HazelSafetyPreview />
            </Section>
            <Section className="pt-6">
                <Points points={POINTS} />
            </Section>
        </main>
    );
}
