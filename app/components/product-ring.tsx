import { useState } from "react";
import { Link } from "react-router";

import { useText, type L } from "~/components/demo-text";
import { Button } from "~/components/ui/button";
import { PRODUCTS, type Product } from "~/lib/products";
import { cn } from "~/lib/utils";
import { ProductIcon } from "./product-icon";

type ActionPreview = {
    modelcraft: L;
    vox: L;
    tool: string;
    outcome: L;
};

const ACTIONS: Record<string, ActionPreview> = {
    arthub: {
        modelcraft: ["Play the next episode of the show I'm watching in Arthub.", "在 Arthub 里播放我在追的剧的下一集。", "在 Arthub 裡播放我在追的劇的下一集。"],
        vox: ["“Play the next episode in Arthub”", "「在 Arthub 里放下一集」", "「在 Arthub 裡播下一集」"],
        tool: "Arthub · playback.resume",
        outcome: ["Playing S01E04 from 00:00 · English subtitles on", "已开始播放 第 1 季第 4 集 · 自动开启字幕", "已開始播放 第 1 季第 4 集 · 自動開啟字幕"],
    },
    keel: {
        modelcraft: ["Which keys in Keel are taking up the most memory?", "Keel 里哪些 Key 最占内存？", "Keel 裡哪些 Key 最佔記憶體？"],
        vox: ["“Check the largest Redis keys in Keel”", "「帮我在 Keel 里查最占内存的 Key」", "「幫我在 Keel 裡查最佔記憶體的 Key」"],
        tool: "Keel · redis.topMemory",
        outcome: ["session:feed (48.2 MB) · cache:home (19.6 MB)", "session:feed（48.2 MB）· cache:home（19.6 MB）", "session:feed（48.2 MB）· cache:home（19.6 MB）"],
    },
    tunestudio: {
        modelcraft: ["Apply a natural Auto-Tune pass to my vocal track in TuneStudio.", "用 TuneStudio 给我的人声做一次自然风格的 Auto Tune。", "用 TuneStudio 給我的人聲做一次自然風格的 Auto Tune。"],
        vox: ["“Tune the chorus vocal gently in C major”", "「用 TuneStudio 把副歌人声按 C 大调自然修一下」", "「用 TuneStudio 把副歌人聲按 C 大調自然修一下」"],
        tool: "TuneStudio · pitch.correct",
        outcome: ["Corrected 14 notes · Key C Major · Retune 35 ms", "已修正 14 个音符 · C 大调 · 保留自然颤音", "已修正 14 個音符 · C 大調 · 保留自然顫音"],
    },
    container: {
        modelcraft: ["Start the local Postgres 17 container and check its port.", "启动本地的 Postgres 17 容器并确认端口。", "啟動本機的 Postgres 17 容器並確認連接埠。"],
        vox: ["“Spin up Postgres in Container”", "「把 Container 里的 Postgres 启起来」", "「把 Container 裡的 Postgres 啟起來」"],
        tool: "Container · runtime.start",
        outcome: ["postgres:17 running · localhost:5432 ready in 0.8s", "postgres:17 已启动 · localhost:5432 就绪（0.8s）", "postgres:17 已啟動 · localhost:5432 就緒（0.8s）"],
    },
    cellar: {
        modelcraft: ["Save this paper to my Cellar reading list with tag AI.", "把这篇论文加到 Cellar 的阅读清单里，打上 AI 标签。", "把這篇論文加到 Cellar 的閱讀清單裡，加上 AI 標籤。"],
        vox: ["“Add this link to my Cellar reading list”", "「把当前页面存到 Cellar 阅读清单」", "「把目前頁面存到 Cellar 閱讀清單」"],
        tool: "Cellar · database.insert",
        outcome: ["Added to Reading List · Status: To Read · #AI", "已写入「阅读清单」· 状态：待读 · #AI", "已寫入「閱讀清單」· 狀態：待讀 · #AI"],
    },
    quaero: {
        modelcraft: ["Show the 5 most recent orders from production read-replica in Quaero.", "用 Quaero 查一下最近 5 条订单记录。", "用 Quaero 查一下最近 5 筆訂單紀錄。"],
        vox: ["“Query today's signups in Quaero”", "「在 Quaero 里查一下今天的新增用户数」", "「在 Quaero 裡查一下今天的新增用戶數」"],
        tool: "Quaero · sql.query",
        outcome: ["5 rows returned · 3.1 ms · Read-only connection", "返回 5 条记录 · 耗时 3.1 ms · 只读连接", "傳回 5 筆紀錄 · 耗時 3.1 ms · 唯讀連線"],
    },
};

// Draws one or more hub products in the middle with every other connected product on an
// orbit around them, linked by flowing lines. Clicking a hub or any orbiting app previews
// how ModelCraft or Vox controls it.
export function ProductRing({ hub: hubId, hubs: hubIds, className }: { hub?: string; hubs?: string[]; className?: string }) {
    const s = useText();
    const ids = hubIds?.length ? hubIds : hubId ? [hubId] : [PRODUCTS[0].id];
    const hubs = ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));
    const activeHubs = hubs.length ? hubs : [PRODUCTS[0]];
    const hubSet = new Set(activeHubs.map((p) => p.id));
    const multi = activeHubs.length > 1;
    const radius = multi ? 39 : 36;
    const hubRadius = multi ? 22 : 0;

    const others = PRODUCTS.filter((p) => !hubSet.has(p.id) && p.ring !== false);
    const [selectedHubId, setSelectedHubId] = useState(activeHubs[0].id);
    const [selectedAppId, setSelectedAppId] = useState(others[0]?.id ?? "arthub");

    const selectedHub = activeHubs.find((h) => h.id === selectedHubId) ?? activeHubs[0];
    const selectedApp = others.find((p) => p.id === selectedAppId) ?? others[0];
    const preview = selectedApp ? ACTIONS[selectedApp.id] : undefined;

    const step = 360 / others.length;
    const top = others.findIndex((p) => p.ringTop);
    const start = top >= 0 ? -90 - top * step : -90 + step / 2;
    const at = (deg: number, r = radius) => {
        const a = (deg * Math.PI) / 180;
        return [50 + r * Math.cos(a), 50 + r * Math.sin(a)].map((v) => +v.toFixed(2)) as [number, number];
    };
    const nodes = others.map((p, i) => {
        const deg = start + i * step;
        return { p, from: hubRadius ? at(deg, hubRadius) : ([50, 50] as [number, number]), xy: at(deg) };
    });
    const slots = others.map((_, i) => at(start + (i + 0.5) * step));
    const pos = ([x, y]: [number, number]) => ({ "--x": `${x}%`, "--y": `${y}%` }) as React.CSSProperties;
    const ringStyle = {
        "--ring": activeHubs[0].brand,
        "--ring-2": activeHubs[1]?.brand ?? activeHubs[0].brand,
    } as React.CSSProperties;

    return (
        <div className={cn("mx-auto max-w-[600px]", className)}>
            <div className="product-ring" style={ringStyle}>
                <svg viewBox="0 0 100 100" aria-hidden="true">
                    <circle className="ring-orbit" cx="50" cy="50" r={radius} />
                    {multi && <circle className="ring-orbit ring-hub-orbit" cx="50" cy="50" r={hubRadius} />}
                    {nodes.map(({ p, from: [x1, y1], xy: [x2, y2] }, i) => {
                        const isSelected = p.id === selectedApp?.id;
                        const flowColor = isSelected ? selectedHub.brand : activeHubs[i % activeHubs.length].brand;
                        return (
                            <g key={p.id}>
                                <line
                                    className={cn("ring-link", isSelected && "ring-link-active")}
                                    x1={x1}
                                    y1={y1}
                                    x2={x2}
                                    y2={y2}
                                    style={isSelected ? ({ stroke: selectedHub.brand } as React.CSSProperties) : undefined}
                                />
                                <line
                                    className={cn("ring-flow", isSelected && "ring-flow-active")}
                                    x1={x1}
                                    y1={y1}
                                    x2={x2}
                                    y2={y2}
                                    pathLength={100}
                                    style={{ "--flow-color": flowColor, animationDelay: `${-i * 0.9}s` } as React.CSSProperties}
                                />
                            </g>
                        );
                    })}
                </svg>
                {slots.map((xy, i) => (
                    <span key={i} className="ring-slot" style={pos(xy)} aria-hidden="true" />
                ))}
                {multi ? (
                    <div className="ring-hub ring-hub-multi">
                        {activeHubs.map((hub) => {
                            const active = hub.id === selectedHub.id;
                            return (
                                <button
                                    key={hub.id}
                                    type="button"
                                    aria-pressed={active}
                                    aria-label={hub.name}
                                    title={hub.name}
                                    onClick={() => setSelectedHubId(hub.id)}
                                    className={cn(
                                        "ring-hub-item cursor-pointer rounded-[22%] transition-[transform,opacity] duration-200",
                                        active ? "scale-[1.06] opacity-100" : "opacity-70 hover:opacity-100",
                                    )}
                                >
                                    <ProductIcon id={hub.id} />
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <Link className="ring-hub" to={`/products/${activeHubs[0].id}/`} aria-label={activeHubs[0].name} title={activeHubs[0].name}>
                        <ProductIcon id={activeHubs[0].id} />
                    </Link>
                )}
                {nodes.map(({ p, xy }) => {
                    const active = p.id === selectedApp?.id;
                    return (
                        <button
                            key={p.id}
                            type="button"
                            aria-pressed={active}
                            aria-label={p.name}
                            title={p.name}
                            onClick={() => setSelectedAppId(p.id)}
                            className={cn(
                                "ring-node cursor-pointer rounded-[22%] transition-[transform,opacity] duration-200",
                                active ? "scale-[1.1] opacity-100" : "opacity-80 hover:opacity-100",
                            )}
                            style={pos(xy)}
                        >
                            <ProductIcon id={p.id} />
                        </button>
                    );
                })}
            </div>

            {/* Interactive command preview card */}
            {selectedApp && preview && (
                <div className="mt-6 rounded-card border border-border bg-card p-5 text-left shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5" role="group" aria-label={s(["Choose assistant", "选择中枢应用", "選擇中樞應用"])}>
                            {activeHubs.map((hub) => {
                                const active = hub.id === selectedHub.id;
                                return (
                                    <button
                                        key={hub.id}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setSelectedHubId(hub.id)}
                                        className={cn(
                                            "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                                            active ? "liquid-glass-pill text-foreground" : "text-muted-foreground hover:text-foreground",
                                        )}
                                    >
                                        <span className="size-2 rounded-full" style={{ background: hub.brand }} aria-hidden="true" />
                                        {hub.name}
                                    </button>
                                );
                            })}
                        </div>
                        <span className="text-xs text-faint">
                            {s(["Click any app above to try", "点击上方任意图标切换体验", "點按上方任意圖示切換體驗"])}
                        </span>
                    </div>

                    <p className="mt-3.5 text-[15px] font-medium text-foreground">
                        {selectedHub.id === "vox" ? s(preview.vox) : s(preview.modelcraft)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <ProductIcon id={selectedApp.id} className="size-8 shrink-0" width={32} height={32} />
                            <div className="min-w-0">
                                <p className="font-mono text-[11px] text-faint">{preview.tool}</p>
                                <p className="truncate text-[13px] font-medium text-foreground">{s(preview.outcome)}</p>
                            </div>
                        </div>
                        <Button asChild variant="outline" size="sm">
                            <Link to={`/products/${selectedApp.id}/`}>
                                {s([`Open ${selectedApp.name}`, `了解 ${selectedApp.name}`, `了解 ${selectedApp.name}`])}
                            </Link>
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
