import { useState } from "react";
import { useTranslation } from "react-i18next";

import { LaurelDemo, type LaurelStop } from "~/components/laurel-demo";
import { LaurelDialogueSearch } from "~/components/feature-widgets";
import {
    DownloadButton, Eyebrow, FileTree, Hero, Points, ProductMeta, Section, Split, Statement, type FileNode,
} from "~/components/sections";
import { FeatureTour, type TourStop } from "~/components/tour";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("laurel").accent };

const STOPS: TourStop<LaurelStop>[] = [
    { id: "movies", title: "laurel.demo_movies_title", body: "laurel.demo_movies_body" },
    { id: "shows", title: "laurel.demo_shows_title", body: "laurel.demo_shows_body" },
    { id: "music", title: "laurel.demo_music_title", body: "laurel.demo_music_body" },
    { id: "library", title: "laurel.add_a_folder_laurel_does", body: "laurel.demo_library_body" },
];

const POINTS = [
    { title: "laurel.automatic", body: "laurel.new_and_changed_files_are" },
    { title: "laurel.offline_friendly", body: "laurel.disconnect_a_drive_and_its" },
    { title: "laurel.move_freely", body: "laurel.moves_and_renames_on_the" },
    { title: "laurel.non_destructive", body: "laurel.removing_a_folder_never_touches" },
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
                        { name: "Doctor Who S01E01.mkv", icon: "film", note: "laurel.file_episode_1" },
                        { name: "Doctor Who S01E01.en.srt", icon: "captions.bubble", note: "laurel.file_subtitles" },
                        { name: "Doctor Who S01E02-E03.mkv", icon: "film", note: "laurel.file_episodes_2_3" },
                    ],
                },
                {
                    name: "Specials",
                    children: [{ name: "Doctor Who S00E01.mkv", icon: "film", note: "laurel.file_special" }],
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
                    { name: "cover.jpg", icon: "doc", note: "laurel.file_album_art" },
                    { name: "01 Hello.flac", icon: "music.note", note: "laurel.file_track_1" },
                    { name: "01 Hello.lrc", icon: "quote.bubble", note: "laurel.file_lyrics" },
                ],
            }],
        }],
    },
];

export default function Laurel() {
    const { t } = useTranslation();
    const [stop, setStop] = useState<LaurelStop>("movies");
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="laurel" />
            <Hero
                id="laurel"
                tint="#e5484d 18%"
                action={<DownloadButton repo="zhang-hongshen/Arthub" />}
                note={t("laurel.apple_silicon_m1_or_later")}
            >
                <FeatureTour className="mt-16" stops={STOPS} stop={stop} onStop={setStop}>
                    <LaurelDemo tour={{ stop, onStop: setStop }} />
                </FeatureTour>
            </Hero>

            <Section className="pt-6">
                <Split>
                    <div>
                        <Eyebrow>{t("laurel.recognition")}</Eyebrow>
                        <h2>{t("laurel.understands_real_world_file_names")}</h2>
                        <p>{t("laurel.resolution_and_source_tags_are")}</p>
                    </div>
                    <FileTree nodes={TREE} />
                </Split>
            </Section>

            <Statement className="pb-6" eyebrow="laurel.dialogue_search" title="laurel.jump_to_the_scene" body="laurel.search_dialogue_and_versions" />
            <Section className="pt-0">
                <LaurelDialogueSearch />
            </Section>

            <Statement className="pb-8" eyebrow="laurel.library" title="laurel.always_in_sync" />
            <Section className="pt-6">
                <Points points={POINTS} />
            </Section>
        </main>
    );
}
