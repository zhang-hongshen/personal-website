import { useTranslation } from "react-i18next";

import { AmberDemo } from "~/components/amber-demo";
import { AmberViewsPreview } from "~/components/feature-widgets";
import { Glyph } from "~/components/glyph";
import {
    DownloadButton, FeatureGrid, Hero, Points, ProductMeta, Section, SectionLead, SectionTitle, Statement,
    type Feature,
} from "~/components/sections";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("amber").accent };

const FEATURES: Feature[] = [
    { icon: <Glyph><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></Glyph>, title: "amber.pages_and_blocks", body: "amber.headings_lists_to_dos_code" },
    { icon: <Glyph><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18M9 3v18" /></Glyph>, title: "amber.databases", body: "amber.custom_properties_relations_rollups_and" },
    { icon: <Glyph><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></Glyph>, title: "amber.saved_views", body: "amber.table_board_and_list_views" },
    { icon: <Glyph><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></Glyph>, title: "amber.quick_search", body: "amber.k_finds_any_page_or" },
    { icon: <Glyph><path d="M12 3v12m0 0-5-5m5 5 5-5M5 21h14" /></Glyph>, title: "amber.import", body: "amber.bring_in_markdown_obsidian_vaults" },
    { icon: <Glyph><path d="M12 21V9m0 0-5 5m5-5 5 5M5 3h14" /></Glyph>, title: "amber.export", body: "amber.pages_to_markdown_html_or" },
];

const POINTS = [
    { title: "amber.stored_locally", body: "amber.every_page_and_row_is" },
    { title: "amber.no_network", body: "amber.amber_never_connects_to_the" },
    { title: "amber.undo_everything", body: "amber.edits_deletes_and_whole_imports" },
    { title: "amber.yours_to_take", body: "amber.export_to_open_formats_whenever" },
];

export default function Amber() {
    const { t } = useTranslation();
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="amber" />
            <Hero
                id="amber"
                tint="#ee9a3a 18%"
                action={<DownloadButton repo="zhang-hongshen/Cellar" />}
                note={t("amber.requirements")}
            >
                <AmberDemo className="mt-16" />
            </Hero>

            <Section>
                <SectionTitle>{t("amber.everything_is_a_block")}</SectionTitle>
                <SectionLead>{t("amber.write_notes_build_databases_and")}</SectionLead>
                <FeatureGrid features={FEATURES} />
            </Section>

            <Statement className="pb-6" eyebrow="amber.databases" title="amber.structure_when_you_need_it" body="amber.turn_any_page_into_a" />
            <Section className="pt-0">
                <AmberViewsPreview />
            </Section>

            <Statement className="pb-8" eyebrow="amber.privacy" title="amber.local_first_by_design" />
            <Section className="pt-6">
                <Points points={POINTS} />
            </Section>
        </main>
    );
}
