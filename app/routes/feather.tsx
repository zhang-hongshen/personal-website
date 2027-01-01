import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { DownloadButton, Points, ProductMeta, Section } from "~/components/sections";
import { getProduct, type AccentHandle } from "~/lib/products";
import "./feather.css";

export const handle: AccentHandle = { accent: getProduct("feather").accent };

const FLOW_HEIGHT = 264;
const HUB_Y = FLOW_HEIGHT / 2;
const CAPSULE_WIDTH = 120;
const CAPSULE_HEIGHT = 48;

function signalSample(travel: number) {
    const envelope = 4 + 17 * (.5 + .5 * Math.sin(travel * .026)) ** 2;
    return envelope * (.76 * Math.sin(travel * .13) + .24 * Math.sin(travel * .29));
}

// Sample one uninterrupted signal from the left edge to the app.
function signalPath(center: number, seconds: number, phase: number) {
    const points: string[] = [];
    if (center <= 0) return "";
    const entryY = 2 + (FLOW_HEIGHT - 4) * (.5 + .5 * Math.sin(phase + seconds * .24));
    const steps = Math.ceil(center / 3);
    for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = center * u;
        const travel = x - center - seconds * 74;
        const blend = u * u * (3 - 2 * u);
        const baseline = entryY + (HUB_Y - entryY) * blend;
        const sample = signalSample(travel);
        const taper = Math.min(1, x / 24, (center - x) / 24);
        const y = Math.max(2, Math.min(FLOW_HEIGHT - 2, baseline + sample * taper));
        points.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return points.join("");
}

function Dictation({ phrases, language }: { phrases: string[]; language: string }) {
    const { t } = useTranslation();
    const pathId = useId();
    const scene = useRef<HTMLDivElement>(null);
    const waveform = useRef<SVGPathElement>(null);
    const meter = useRef<SVGPathElement>(null);
    const ribbon = useRef<SVGTextPathElement>(null);
    const measures = useRef<SVGTextElement>(null);
    const [width, setWidth] = useState(1000);
    const [playing, setPlaying] = useState(false);
    const elapsed = useRef(0);
    const phase = useRef(0);
    const separator = language.startsWith("zh") || language === "ja" ? "　" : "  ";
    const cycleText = phrases.join(separator) + separator;
    const center = width / 2;
    const inlet = center - CAPSULE_WIDTH / 2;
    const outlet = center + CAPSULE_WIDTH / 2;
    const ribbonPath = `M ${outlet + 6} ${HUB_Y} C ${outlet + (width - outlet) * .4} ${HUB_Y}, ${width * .85} 68, ${width + 50} 54`;

    useEffect(() => {
        phase.current = Math.random() * 2 * Math.PI;
        const motion = matchMedia("(prefers-reduced-motion: reduce)");
        const syncMotion = () => setPlaying(!motion.matches);
        syncMotion();
        motion.addEventListener("change", syncMotion);
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(scene.current!);
        return () => {
            observer.disconnect();
            motion.removeEventListener("change", syncMotion);
        };
    }, []);

    useEffect(() => {
        const wave = waveform.current!;
        const words = ribbon.current!;
        const cycleLength = measures.current!.getComputedTextLength();
        if (!cycleLength) return;
        words.textContent = cycleText.repeat(3 + Math.ceil(width / cycleLength));
        let frame = 0;
        let last = 0;
        function draw(now: number) {
            if (playing && last) elapsed.current += Math.min(now - last, 100);
            last = now;
            const seconds = elapsed.current / 1000;
            const offset = (seconds * 60) % cycleLength;
            words.setAttribute("startOffset", String(offset - cycleLength));
            wave.setAttribute("d", signalPath(inlet, seconds, phase.current));
            // Sample the incoming signal at the capsule edge, 1/30 s apart as in Feather.
            const bars = Array.from({ length: 7 }, (_, i) => {
                const time = seconds - (6 - i) / 30;
                const level = Math.abs(signalSample(-time * 74)) / 21;
                const height = Math.max(.1, 17 * level);
                return `M${(i - 3) * 4.5} ${-height / 2}v${height}`;
            });
            meter.current!.setAttribute("d", bars.join(""));
            if (playing) frame = requestAnimationFrame(draw);
        }
        draw(performance.now());
        return () => cancelAnimationFrame(frame);
    }, [playing, inlet, width, cycleText]);

    return (
        <figure>
            <figcaption className="sr-only">{t("feather.demo_label")} {phrases.join(" ")}</figcaption>
            <div ref={scene} className="feather-flow" aria-hidden="true">
                <svg width="100%" height={FLOW_HEIGHT} viewBox={`0 0 ${width} ${FLOW_HEIGHT}`}>
                    <defs><path id={pathId} d={ribbonPath} /></defs>
                    <text className="feather-transcript" ref={measures} visibility="hidden">{cycleText}</text>
                    <path ref={waveform} className="feather-signal" />
                    <text className="feather-transcript" dy=".34em">
                        <textPath href={`#${pathId}`} ref={ribbon} startOffset="0">{cycleText.repeat(4)}</textPath>
                    </text>
                    <g className="feather-capsule" transform={`translate(${center} ${HUB_Y})`}>
                        <rect x={-CAPSULE_WIDTH / 2} y={-CAPSULE_HEIGHT / 2}
                            width={CAPSULE_WIDTH} height={CAPSULE_HEIGHT} rx={CAPSULE_HEIGHT / 2} className="feather-capsule-shell" />
                        <path d="M-42-3l6 6m0-6-6 6" />
                        <path ref={meter} className="feather-capsule-meter" />
                        <circle cx="39" cy="0" r="12" fill="currentColor" opacity=".08" stroke="none" />
                        <path d="m35 0 3 3 5-6" />
                    </g>
                </svg>
            </div>
        </figure>
    );
}

const POINTS = [
    { title: "feather.dictate_anywhere", body: "feather.dictate_anywhere_body" },
    { title: "feather.hundred_languages", body: "feather.hundred_languages_body" },
    { title: "feather.automatic_polish", body: "feather.automatic_polish_body" },
    { title: "feather.voice_editing", body: "feather.voice_editing_body" },
];

export default function Feather() {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage ?? "en";
    const phrases = i18n.getResource(language, "translation", "feather.phrases") as string[];
    return (
        <main id="main-content" tabIndex={-1} className="pb-12">
            <ProductMeta id="feather" />
            <section className="pt-24 pb-16 text-center">
                <h1 className="text-[clamp(44px,8vw,76px)] leading-tight font-extrabold tracking-tight">Feather</h1>
                <p className="mx-auto mt-4 max-w-[680px] px-6 text-[clamp(18px,2.6vw,22px)] text-balance text-muted-foreground">{t("feather.tagline")}</p>
                <Dictation language={language} phrases={phrases} />
                <div className="mt-6 flex justify-center">
                    <DownloadButton repo="zhang-hongshen/Steno" />
                </div>
                <p className="mt-3.5 text-[13px] text-faint">{t("feather.requirements")}</p>
            </section>
            <Section className="pt-8">
                <Points points={POINTS} headingAs="h2" />
            </Section>
        </main>
    );
}
