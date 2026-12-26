import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ArthubDemo, type ArthubStop } from "~/components/arthub-demo";
import { ArthubDialogueSearch } from "~/components/feature-widgets";
import {
    DownloadButton, Eyebrow, FileTree, Hero, Points, ProductMeta, Section, Split, Statement, type FileNode,
} from "~/components/sections";
import { FeatureTour, type TourStop } from "~/components/tour";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("arthub").accent };

const STOPS: TourStop<ArthubStop>[] = [
    { id: "movies", title: "arthub.demo_movies_title", body: "arthub.demo_movies_body" },
    { id: "shows", title: "arthub.demo_shows_title", body: "arthub.demo_shows_body" },
    { id: "music", title: "arthub.demo_music_title", body: "arthub.demo_music_body" },
    { id: "library", title: "arthub.add_a_folder_arthub_does", body: "arthub.demo_library_body" },
];

const POINTS = [
    { title: "arthub.automatic", body: "arthub.new_and_changed_files_are" },
    { title: "arthub.offline_friendly", body: "arthub.disconnect_a_drive_and_its" },
    { title: "arthub.move_freely", body: "arthub.moves_and_renames_on_the" },
    { title: "arthub.non_destructive", body: "arthub.removing_a_folder_never_touches" },
];

const TREE: FileNode[] = [
    {
        name: "TV Shows",
        children: [{
            name: "Doctor Who (2005)",
            children: [
                {
                    name: "Season 01",
                    children: [
                        { name: "Doctor Who S01E01.mkv", icon: "film", note: "arthub.file_episode_1" },
                        { name: "Doctor Who S01E01.en.srt", icon: "captions.bubble", note: "arthub.file_subtitles" },
                        { name: "Doctor Who S01E02-E03.mkv", icon: "film", note: "arthub.file_episodes_2_3" },
                    ],
                },
                {
                    name: "Specials",
                    children: [{ name: "Doctor Who S00E01.mkv", icon: "film", note: "arthub.file_special" }],
                },
            ],
        }],
    },
    {
        name: "Music",
        children: [{
            name: "Adele",
            children: [{
                name: "25 (2015)",
                children: [
                    { name: "cover.jpg", icon: "doc", note: "arthub.file_album_art" },
                    { name: "01 Hello.flac", icon: "music.note", note: "arthub.file_track_1" },
                    { name: "01 Hello.lrc", icon: "quote.bubble", note: "arthub.file_lyrics" },
                ],
            }],
        }],
    },
];

export default function Arthub() {
    const { t } = useTranslation();
    const [stop, setStop] = useState<ArthubStop>("movies");
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="arthub" />
            <Hero
                id="arthub"
                tint="#e5484d 18%"
                action={<DownloadButton repo="zhang-hongshen/Arthub" />}
                note={t("arthub.apple_silicon_m1_or_later")}
            >
                <FeatureTour className="mt-16" stops={STOPS} stop={stop} onStop={setStop}>
                    <ArthubDemo tour={{ stop, onStop: setStop }} />
                </FeatureTour>
            </Hero>

            <Section className="pt-6">
                <Split>
                    <div>
                        <Eyebrow>{t("arthub.recognition")}</Eyebrow>
                        <h2>{t("arthub.understands_real_world_file_names")}</h2>
                        <p>{t("arthub.resolution_and_source_tags_are")}</p>
                    </div>
                    <FileTree nodes={TREE} />
                </Split>
            </Section>

            <Statement className="pb-6" eyebrow="arthub.dialogue_search" title="arthub.jump_to_the_scene" body="arthub.search_dialogue_and_versions" />
            <Section className="pt-0">
                <ArthubDialogueSearch />
            </Section>

            <Statement className="pb-8" eyebrow="arthub.library" title="arthub.always_in_sync" />
            <Section className="pt-6">
                <Points points={POINTS} />
            </Section>
        </main>
    );
}
