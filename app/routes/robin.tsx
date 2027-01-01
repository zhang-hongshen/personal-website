import { Hero, Points, ProductPage, Section } from "~/components/sections";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("robin").accent };

const POINTS = [
    { title: "robin.dictate_anywhere", body: "robin.dictate_anywhere_body" },
    { title: "robin.desktop_actions", body: "robin.desktop_actions_body" },
    { title: "robin.screen_answers", body: "robin.screen_answers_body" },
    { title: "robin.voice_editing", body: "robin.voice_editing_body" },
];

export default function Robin() {
    return (
        <ProductPage id="robin">
            <Hero id="robin" tint="#4f46e5 18%" />
            <Section className="pt-8">
                <Points points={POINTS} headingAs="h2" />
            </Section>
        </ProductPage>
    );
}
