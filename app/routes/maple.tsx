import { useTranslation } from "react-i18next";

import { MapleStitchPreview } from "~/components/feature-widgets";
import { Glyph } from "~/components/glyph";
import { MapleDemo } from "~/components/maple-demo";
import {
    DownloadButton, FeatureGrid, Hero, Points, ProductMeta, Section, SectionLead, SectionTitle, Statement,
    type Feature,
} from "~/components/sections";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("maple").accent };

const FEATURES: Feature[] = [
    { icon: <Glyph><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><circle cx="12" cy="12" r="2.5" /></Glyph>, title: "maple.capture", body: "maple.click_a_window_or_drag" },
    { icon: <Glyph><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></Glyph>, title: "maple.markup_in_place", body: "maple.the_overlay_turns_into_an" },
    { icon: <Glyph><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M12 7v10m0 0-3-3m3 3 3-3" /></Glyph>, title: "maple.scrolling_capture", body: "maple.scroll_the_way_you_always" },
    { icon: <Glyph><rect x="3" y="3" width="18" height="18" rx="2" /><rect x="12" y="12" width="7" height="7" rx="1" /></Glyph>, title: "maple.preview_and_edit", body: "maple.a_thumbnail_floats_in_the" },
    { icon: <Glyph><rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="8" rx="1" /><rect x="3" y="13" width="18" height="8" rx="1" /></Glyph>, title: "maple.combine", body: "maple.drag_several_screenshots_together_edges" },
    { icon: <Glyph><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Glyph>, title: "maple.memory_only", body: "maple.no_history_no_cloud_sync" },
];

const POINTS = [
    { title: "maple.any_direction", body: "maple.vertical_or_horizontal_one_scroll" },
    { title: "maple.any_input", body: "maple.scroll_wheel_trackpad_dragging_the" },
    { title: "maple.auto_scroll", body: "maple.on_a_window_auto_scrolls" },
    { title: "maple.never_moves_the_pointer", body: "maple.you_stay_in_control_frames" },
];

export default function Maple() {
    const { t } = useTranslation();
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="maple" />
            <Hero
                id="maple"
                tint="#4a5cf0 18%"
                action={<DownloadButton repo="zhang-hongshen/Screenshot" />}
                note={t("maple.requirements")}
            >
                <MapleDemo className="mt-16" />
                <p className="mt-5 text-center text-[13px] text-faint">{t("maple.demo_hint")}</p>
            </Hero>

            <Section>
                <SectionTitle>{t("maple.everything_from_the_menu_bar")}</SectionTitle>
                <SectionLead>{t("maple.screenshot_lives_in_the_menu")}</SectionLead>
                <FeatureGrid features={FEATURES} />
            </Section>

            <Statement className="pb-6" eyebrow="maple.scrolling_capture" title="maple.like_an_endless_screen" body="maple.the_result_looks_like_the" />
            <Section className="pt-0">
                <MapleStitchPreview />
            </Section>

            <Statement className="pb-8" eyebrow="maple.scrolling" title="maple.scroll_however_you_like" />
            <Section className="pt-6">
                <Points points={POINTS} />
            </Section>
        </main>
    );
}
