import { useTranslation } from "react-i18next";

import { DownloadButton, Hero, Points, ProductMeta, Section } from "~/components/sections";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("robin").accent };

const POINTS = [
    { title: "robin.dictate_anywhere", body: "robin.dictate_anywhere_body" },
    { title: "robin.desktop_actions", body: "robin.desktop_actions_body" },
    { title: "robin.screen_answers", body: "robin.screen_answers_body" },
    { title: "robin.voice_editing", body: "robin.voice_editing_body" },
];

export default function Robin() {
    const { t } = useTranslation();
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="robin" />
            <Hero
                id="robin"
                tint="#4f46e5 18%"
                action={<DownloadButton repo="zhang-hongshen/Vox" />}
                note={t("robin.requirements")}
            />
            <Section className="pt-8">
                <Points points={POINTS} headingAs="h2" />
            </Section>
        </main>
    );
}
