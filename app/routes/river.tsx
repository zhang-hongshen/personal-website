import { useTranslation } from "react-i18next";

import { RiverTransferPreview } from "~/components/feature-widgets";
import { RiverDemo } from "~/components/river-demo";
import { RiverModel } from "~/components/river-model";
import { Glyph } from "~/components/glyph";
import {
    DownloadButton, FeatureGrid, Hero, Points, ProductMeta, Section, SectionLead, SectionTitle, Statement,
    type Feature,
} from "~/components/sections";
import { getProduct, type AccentHandle } from "~/lib/products";

export const handle: AccentHandle = { accent: getProduct("river").accent };

const FEATURES: Feature[] = [
    { icon: <Glyph><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M9 9v11" /></Glyph>, title: "river.browse_like_finder", body: "river.tabs_list_icon_and_column" },
    { icon: <Glyph><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" /></Glyph>, title: "river.resumable_transfers", body: "river.a_queue_with_retries_and" },
    { icon: <Glyph><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13 7 4 4" /></Glyph>, title: "river.edit_in_place", body: "river.open_a_remote_file_in" },
    { icon: <Glyph><circle cx="11" cy="11" r="7" /><path d="M11 8v6M8 11h6" /></Glyph>, title: "river.inspector", body: "river.attributes_thumbnails_and_s3_metadata" },
    { icon: <Glyph><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" /><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" /></Glyph>, title: "river.share_links", body: "river.presigned_s3_links_valid_for" },
    { icon: <Glyph><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Glyph>, title: "river.secrets_in_the_keychain", body: "river.passwords_keys_and_passphrases_never" },
];

const PROTOCOLS = [
    { title: "river.s3", body: "river.aws_and_any_s3_compatible" },
    { title: "river.sftp", body: "river.password_or_ed25519_and_ecdsa" },
    { title: "river.webdav", body: "river.nextcloud_and_other_webdav_servers" },
    { title: "river.ftp_and_smb", body: "river.on_the_way" },
];

export default function River() {
    const { t } = useTranslation();
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="river" />
            <Hero
                id="river"
                tint="#1f5fd6 18%"
                visual={<RiverModel className="mb-2 max-w-[560px]" />}
                action={<DownloadButton repo="zhang-hongshen/Ferry" />}
                note={t("river.requirements")}
            >
                <RiverDemo className="mt-16" />
                <p className="mt-5 text-center text-[13px] text-faint">{t("river.demo_hint")}</p>
            </Hero>

            <Section>
                <SectionTitle>{t("river.remote_files_feel_local")}</SectionTitle>
                <SectionLead>{t("river.river_browses_buckets_and_servers")}</SectionLead>
                <FeatureGrid features={FEATURES} />
            </Section>

            <Statement className="pb-6" eyebrow="river.drag_between_servers" title="river.copy_across_connections" body="river.paste_or_drag_between_tabs" />
            <Section className="pt-0">
                <RiverTransferPreview />
            </Section>

            <Statement className="pb-8" eyebrow="river.protocols" title="river.one_interface_for_every_protocol" />
            <Section className="pt-6">
                <Points points={PROTOCOLS} />
            </Section>
        </main>
    );
}
