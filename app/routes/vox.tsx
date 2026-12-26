import { useTranslation } from "react-i18next";

import { DownloadButton, Hero, Points, ProductMeta, Section } from "~/components/sections";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("vox").accent };

const POINTS = [
    { title: "vox.dictate_anywhere", body: "vox.dictate_anywhere_body" },
    { title: "vox.desktop_actions", body: "vox.desktop_actions_body" },
    { title: "vox.screen_answers", body: "vox.screen_answers_body" },
    { title: "vox.voice_editing", body: "vox.voice_editing_body" },
];

export default function Vox() {
    const { t } = useTranslation();
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="vox" />
            <Hero
                id="vox"
                tint="#4f46e5 18%"
                action={<DownloadButton repo="zhang-hongshen/Vox" />}
                note={t("vox.requirements")}
            />
            <Section className="pt-8">
                <Points points={POINTS} headingAs="h2" />
            </Section>
        </main>
    );
}
