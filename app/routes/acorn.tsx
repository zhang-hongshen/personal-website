import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AcornPatternDeletePreview } from "~/components/feature-widgets";
import { AcornDemo, type AcornStop } from "~/components/acorn-demo";
import {
    DownloadButton, Hero, Points, ProductMeta, Section, Statement,
} from "~/components/sections";
import { FeatureTour, type TourStop } from "~/components/tour";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("acorn").accent };

const STOPS: TourStop<AcornStop>[] = [
    { id: "browse", title: "acorn.demo_browse_title", body: "acorn.demo_browse_body" },
    { id: "insights", title: "acorn.demo_insights_title", body: "acorn.demo_insights_body" },
    { id: "console", title: "acorn.demo_console_title", body: "acorn.demo_console_body" },
];

const POINTS = [
    { title: "acorn.confirm_first", body: "acorn.deletes_flushdb_and_other_dangerous" },
    { title: "acorn.preview_then_delete", body: "acorn.delete_by_pattern_shows_the" },
    { title: "acorn.transactional_edits", body: "acorn.changes_to_a_value_are" },
    { title: "acorn.large_values_handled", body: "acorn.strings_over_1_mb_load" },
];

export default function Acorn() {
    const { t } = useTranslation();
    const [stop, setStop] = useState<AcornStop>("browse");
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="acorn" />
            <Hero
                id="acorn"
                tint="#d6293e 18%"
                action={<DownloadButton repo="zhang-hongshen/Keel" />}
                note={t("acorn.requirements")}
            >
                <FeatureTour className="mt-16" stops={STOPS} stop={stop} onStop={setStop}>
                    <AcornDemo tour={{ stop, onStop: setStop }} />
                </FeatureTour>
            </Hero>

            <Statement eyebrow="acorn.connections" title="acorn.tls_acl_and_ssh_tunnels" body="acorn.connect_with_a_username_pick" />

            <Statement className="pb-6" eyebrow="acorn.safety" title="acorn.careful_by_default" />
            <Section className="pt-0 pb-10">
                <AcornPatternDeletePreview />
            </Section>
            <Section className="pt-6">
                <Points points={POINTS} />
            </Section>
        </main>
    );
}
