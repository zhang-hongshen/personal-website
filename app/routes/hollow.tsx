import { useState } from "react";
import { useTranslation } from "react-i18next";

import { HollowDemo, type HollowStop } from "~/components/hollow-demo";
import {
    DownloadButton, Eyebrow, Hero, Points, ProductMeta, Section, Split, Statement,
} from "~/components/sections";
import { FeatureTour, type TourStop } from "~/components/tour";
import { getProduct, type AccentHandle } from "~/lib/products";
import { cn } from "~/lib/utils";

export const handle: AccentHandle = { accent: getProduct("hollow").accent };

const STOPS: TourStop<HollowStop>[] = [
    { id: "containers", title: "hollow.demo_containers_title", body: "hollow.demo_containers_body" },
    { id: "images", title: "hollow.demo_images_title", body: "hollow.demo_images_body" },
    { id: "networks", title: "hollow.demo_networks_title", body: "hollow.demo_networks_body" },
    { id: "volumes", title: "hollow.demo_volumes_title", body: "hollow.demo_volumes_body" },
];

const SETUP = [
    { name: "hollow.ports", body: "hollow.choose_host_ports_or_leave" },
    { name: "hollow.folders", body: "hollow.pick_a_folder_read_only" },
    { name: "hollow.resources", body: "hollow.set_cpu_cores_and_memory" },
];

const CONTAINERS = [
    { name: "nginx", image: "nginx:latest", port: ":8080", running: true },
    { name: "postgres", image: "postgres:17", port: ":5432", running: true },
    { name: "redis", image: "redis:8", port: ":6379", running: false },
    { name: "ubuntu", image: "ubuntu:24.04", port: "shell", running: false },
];

const STEPS = [
    { title: "hollow.pull", body: "hollow.type_an_image_name_like" },
    { title: "hollow.create", body: "hollow.ports_and_volumes_are_already" },
    { title: "hollow.run", body: "hollow.click_create_and_start_and" },
];

export default function Hollow() {
    const { t } = useTranslation();
    const [stop, setStop] = useState<HollowStop>("containers");
    const [running, setRunning] = useState<Record<string, boolean>>(
        () => Object.fromEntries(CONTAINERS.map((c) => [c.name, c.running])),
    );
    const toggle = (name: string) => setRunning((r) => ({ ...r, [name]: !r[name] }));
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="hollow" />
            <Hero
                id="hollow"
                tint="#339eff 18%"
                action={<DownloadButton repo="zhang-hongshen/Container" />}
                note={t("hollow.requirements")}
            >
                <FeatureTour className="mt-16" stops={STOPS} stop={stop} onStop={setStop}>
                    <HollowDemo tour={{ stop, onStop: setStop }} />
                </FeatureTour>
            </Hero>

            <Section className="pt-6">
                <Split>
                    <div>
                        <Eyebrow>{t("hollow.setup")}</Eyebrow>
                        <h2>{t("hollow.everything_in_one_form")}</h2>
                        <ul className="list-none !pl-0 [&>li]:!my-3">
                            {SETUP.map((s) => (
                                <li key={s.name}>
                                    <strong className="text-foreground">{t(s.name)}</strong> — {t(s.body)}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
                        {CONTAINERS.map((c) => {
                            const isRunning = running[c.name];
                            return (
                                <button
                                    key={c.name}
                                    type="button"
                                    aria-pressed={isRunning}
                                    onClick={() => toggle(c.name)}
                                    className="flex w-full cursor-pointer items-center gap-3 border-t border-border px-[18px] py-3.5 text-left text-[15px] transition-colors first:border-t-0 hover:bg-muted/50"
                                >
                                    <span className={cn("size-2 shrink-0 rounded-full transition-colors", isRunning ? "bg-[#1f9d55]" : "bg-faint/40")} aria-hidden="true" />
                                    <span className="flex-none font-semibold">{c.name}</span>
                                    <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
                                        {c.image}{isRunning ? ` · ${c.port}` : ""}
                                    </span>
                                    <span
                                        className={cn(
                                            "flex-none rounded-full px-2.5 py-[3px] text-xs font-semibold transition-colors",
                                            isRunning
                                                ? "bg-[color-mix(in_oklab,#1f9d55_14%,transparent)] text-[#1f9d55]"
                                                : "bg-[color-mix(in_oklab,var(--text)_8%,transparent)] text-muted-foreground",
                                        )}
                                    >
                                        {t(isRunning ? "hollow.running" : "hollow.stopped")}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </Split>
            </Section>

            <Statement className="pb-8" eyebrow="hollow.simple_by_default" title="hollow.pull_create_run" />
            <Section className="pt-6">
                <Points points={STEPS} steps columns={3} />
            </Section>
        </main>
    );
}
