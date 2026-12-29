import { useEffect, useState } from "react";

import { useText, type L } from "~/components/demo-text";
import { cn } from "~/lib/utils";

const card = "mx-auto mt-8 max-w-[680px] rounded-card border border-border bg-card p-5 text-left shadow-card sm:p-6";
const pill =
    "cursor-pointer rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-[color,background-color,border-color,transform] duration-150 hover:text-foreground active:scale-[0.97]";
const pillOn = "border-primary/40 bg-primary/12 text-foreground";

/* ---------- ModelCraft: Interactive CLI preview ---------- */
export function ModelCraftCliPreview() {
    const s = useText();
    const [idx, setIdx] = useState(0);
    const cmds: { label: L; cmd: string; lines: (L | string)[] }[] = [
        {
            label: ["Code diff", "审查 Diff", "審查 Diff"],
            cmd: 'mc "summarize staged changes"',
            lines: [
                ["• Read git diff --staged (3 files)", "• 读取 git diff --staged（3 个文件）", "• 讀取 git diff --staged（3 個檔案）"],
                ["• Added retry backoff to S3 uploads and unit tests.", "• 为 S3 上传补充退避重试逻辑与单元测试。", "• 為 S3 上傳補充退避重試邏輯與單元測試。"],
                ["✓ Local · 0 KB sent to cloud · 1.2s", "✓ 本地推理 · 零云端上传 · 1.2s", "✓ 本機推理 · 零雲端上傳 · 1.2s"],
            ],
        },
        {
            label: ["Sandboxed test", "沙盒跑测试", "沙盒跑測試"],
            cmd: 'mc --sandbox "run swift test"',
            lines: [
                ["• Sandbox: read-only home, network off", "• 沙盒：宿主目录只读，网络已隔离", "• 沙盒：宿主目錄唯讀，網路已隔離"],
                "• swift test → 42 passed, 0 failed (0.9s)",
                ["✓ All checks passed cleanly.", "✓ 全部用例通过，未修改外部文件。", "✓ 全部測試通過，未修改外部檔案。"],
            ],
        },
        {
            label: ["Voice input", "语音指令", "語音指令"],
            cmd: "mc /voice",
            lines: [
                ["• Listening locally… “clean up screenshots older than 7 days”", "• 本地收音中… 「清理 7 天前的桌面截图」", "• 本機收音中… 「清理 7 天前的桌面截圖」"],
                ["• Matched 6 files in ~/Desktop (14.2 MB)", "• 匹配 ~/Desktop 下 6 个文件（14.2 MB）", "• 符合 ~/Desktop 下 6 個檔案（14.2 MB）"],
                ["? Move 6 files to Trash? [y/N]", "? 确认将这 6 个文件移入废纸篓？[y/N]", "? 確認將這 6 個檔案移至垃圾桶？[y/N]"],
            ],
        },
    ];
    const cur = cmds[idx];
    return (
        <div data-nosnippet="" className="mx-auto mt-8 max-w-[640px] text-left">
            <div className="mb-3 flex flex-wrap justify-center gap-1.5">
                {cmds.map((c, i) => (
                    <button key={i} type="button" aria-pressed={idx === i} onClick={() => setIdx(i)} className={cn(pill, idx === i && pillOn)}>
                        {s(c.label)}
                    </button>
                ))}
            </div>
            <div className="overflow-hidden rounded-2xl border border-border-strong bg-[#111115] p-4 font-mono text-[12.5px] leading-6 text-zinc-200 shadow-card">
                <p className="text-zinc-400">
                    <span className="text-primary">$</span> {cur.cmd}
                </p>
                <div className="mt-2 space-y-1">
                    {cur.lines.map((line, i) => (
                        <p key={i} className={cn(i === cur.lines.length - 1 ? "text-emerald-400" : "text-zinc-300")}>
                            {s(line)}
                        </p>
                    ))}
                </div>
            </div>
        </div>
    );
}

/* ---------- Arthub: Interactive Subtitle Dialogue Search ---------- */
export function ArthubDialogueSearch() {
    const s = useText();
    const scenes: { query: string; quote: L; title: L; time: string; pct: number }[] = [
        {
            query: "run",
            quote: ["“Basically… run.”", "「简而言之……快跑。」", "「簡而言之……快跑。」"],
            title: ["Doctor Who · S05E01 · 4K HDR", "神秘博士 · 第 5 季第 1 集 · 4K HDR", "神秘博士 · 第 5 季第 1 集 · 4K HDR"],
            time: "00:54:12",
            pct: 78,
        },
        {
            query: "fantastic",
            quote: ["“You were fantastic. Absolutely fantastic.”", "「你太棒了，真的太棒了。」", "「你太棒了，真的太棒了。」"],
            title: ["Doctor Who · S01E13 · Blu-ray", "神秘博士 · 第 1 季第 13 集 · 蓝光版", "神秘博士 · 第 1 季第 13 集 · 藍光版"],
            time: "00:41:08",
            pct: 91,
        },
        {
            query: "sunset",
            quote: ["“Bring your sketchbook, we can draw the sunset.”", "「带上你的速写本，我们一起画日落。」", "「帶上你的速寫本，我們一起畫日落。」"],
            title: ["Summer by the River · Director's Cut", "河畔之夏 · 导演剪辑版", "河畔之夏 · 導演剪輯版"],
            time: "01:14:22",
            pct: 64,
        },
    ];
    const [idx, setIdx] = useState(0);
    const cur = scenes[idx];
    return (
        <div data-nosnippet="" className={card}>
            <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-medium text-faint">{s(["Search subtitle:", "点一句台词定位：", "點一句台詞定位："])}</span>
                {scenes.map((sc, i) => (
                    <button key={sc.query} type="button" aria-pressed={idx === i} onClick={() => setIdx(i)} className={cn(pill, idx === i && pillOn)}>
                        “{sc.query}”
                    </button>
                ))}
            </div>
            <div className="mt-4 rounded-2xl border border-border bg-muted/50 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">{s(cur.title)}</span>
                    <span className="font-mono text-xs font-semibold text-primary tabular-nums">{cur.time}</span>
                </div>
                <p className="mt-2 text-[15px] font-semibold text-foreground">{s(cur.quote)}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
                    <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${cur.pct}%` }} />
                </div>
            </div>
        </div>
    );
}

/* ---------- TuneStudio: Interactive 6-Track Stem Mixer ---------- */
const STEMS: { id: string; name: L; defaultLevel: number; color: string }[] = [
    { id: "vocals", name: ["Vocals", "人声", "人聲"], defaultLevel: 92, color: "#6a5cf0" },
    { id: "drums", name: ["Drums", "鼓组", "鼓組"], defaultLevel: 76, color: "#e5484d" },
    { id: "bass", name: ["Bass", "贝斯", "貝斯"], defaultLevel: 72, color: "#f59e0b" },
    { id: "guitar", name: ["Guitar", "吉他", "吉他"], defaultLevel: 64, color: "#10b981" },
    { id: "piano", name: ["Piano", "钢琴", "鋼琴"], defaultLevel: 68, color: "#3b82f6" },
    { id: "other", name: ["Other", "其他", "其他"], defaultLevel: 48, color: "#8b5cf6" },
];

export function StemMixerPreview() {
    const s = useText();
    const [solo, setSolo] = useState<string | null>("vocals");
    const [muted, setMuted] = useState<Record<string, boolean>>({});
    const [levels, setLevels] = useState<Record<string, number>>(
        () => Object.fromEntries(STEMS.map((st) => [st.id, st.defaultLevel])),
    );

    const activeCount = STEMS.filter((st) => (solo ? st.id === solo : !muted[st.id])).length;

    return (
        <div data-nosnippet="" className={card}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                    {solo
                        ? s([`Soloing ${STEMS.find((x) => x.id === solo)?.name[0]}`, `正在独奏：${STEMS.find((x) => x.id === solo)?.name[1]}`, `正在獨奏：${STEMS.find((x) => x.id === solo)?.name[2]}`])
                        : s([`${activeCount} / 6 stems active`, `${activeCount} / 6 条音轨已开启`, `${activeCount} / 6 條音軌已開啟`])}
                </span>
                <button
                    type="button"
                    onClick={() => { setSolo(null); setMuted({}); }}
                    className={pill}
                >
                    {s(["Play all", "全部开启", "全部開啟"])}
                </button>
            </div>
            <div className="space-y-2.5">
                {STEMS.map((st) => {
                    const isSolo = solo === st.id;
                    const isMuted = Boolean(muted[st.id]);
                    const audible = solo ? isSolo : !isMuted;
                    return (
                        <div key={st.id} className="grid grid-cols-[64px_auto_1fr_36px] items-center gap-2.5 text-xs">
                            <span className={cn("font-medium", audible ? "text-foreground" : "text-faint")}>{s(st.name)}</span>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    aria-pressed={isSolo}
                                    aria-label={`Solo ${s(st.name)}`}
                                    onClick={() => setSolo((cur) => (cur === st.id ? null : st.id))}
                                    className={cn(
                                        "size-6 cursor-pointer rounded-md border text-[11px] font-bold transition-colors",
                                        isSolo ? "border-amber-500 bg-amber-500 text-white" : "border-border bg-muted/60 text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    S
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={isMuted}
                                    aria-label={`Mute ${s(st.name)}`}
                                    onClick={() => setMuted((m) => ({ ...m, [st.id]: !m[st.id] }))}
                                    className={cn(
                                        "size-6 cursor-pointer rounded-md border text-[11px] font-bold transition-colors",
                                        isMuted ? "border-rose-500 bg-rose-500 text-white" : "border-border bg-muted/60 text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    M
                                </button>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={100}
                                value={levels[st.id]}
                                aria-label={s(st.name)}
                                onChange={(e) => setLevels((l) => ({ ...l, [st.id]: Number(e.target.value) }))}
                                style={{ accentColor: st.color }}
                                className={cn("w-full cursor-pointer", !audible && "opacity-35")}
                            />
                            <span className="text-right font-mono text-[11px] text-faint tabular-nums">{audible ? `${levels[st.id]}%` : "0%"}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/* ---------- Cellar: Interactive Database View Switcher (Table / Board / List) ---------- */
type CellarRow = { id: number; title: L; tag: string; status: "todo" | "doing" | "done" };
const INITIAL_CELLAR: CellarRow[] = [
    { id: 1, title: ["Local RAG architecture", "本地 RAG 检索架构", "本機 RAG 檢索架構"], tag: "AI", status: "done" },
    { id: 2, title: ["SwiftData schema notes", "SwiftData 迁移笔记", "SwiftData 遷移筆記"], tag: "macOS", status: "doing" },
    { id: 3, title: ["SQLite FTS5 benchmarks", "SQLite 全文索引压测", "SQLite 全文索引壓測"], tag: "DB", status: "todo" },
];
const STATUS_ORDER: CellarRow["status"][] = ["todo", "doing", "done"];
const STATUS_LABEL: Record<CellarRow["status"], L> = {
    todo: ["To do", "待办", "待辦"],
    doing: ["In progress", "进行中", "進行中"],
    done: ["Done", "已完成", "已完成"],
};

export function CellarViewsPreview() {
    const s = useText();
    const [view, setView] = useState<"table" | "board" | "list">("table");
    const [rows, setRows] = useState<CellarRow[]>(INITIAL_CELLAR);

    const cycleStatus = (id: number) =>
        setRows((list) =>
            list.map((r) => (r.id === id ? { ...r, status: STATUS_ORDER[(STATUS_ORDER.indexOf(r.status) + 1) % 3] } : r)),
        );

    const badgeCls = (st: CellarRow["status"]) =>
        st === "done"
            ? "bg-emerald-500/14 text-emerald-700 dark:text-emerald-300"
            : st === "doing"
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "bg-muted text-muted-foreground";

    return (
        <div data-nosnippet="" className={card}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                    {(["table", "board", "list"] as const).map((v) => (
                        <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn(pill, view === v && pillOn)}>
                            {v === "table" ? s(["Table", "表格", "表格"]) : v === "board" ? s(["Board", "看板", "看板"]) : s(["List", "列表", "列表"])}
                        </button>
                    ))}
                </div>
                <span className="text-xs text-faint">{s(["Click any status to update", "点击状态标签即可流转", "點擊狀態標籤即可流轉"])}</span>
            </div>

            {view === "table" && (
                <div className="overflow-hidden rounded-xl border border-border text-[13px]">
                    {rows.map((r) => (
                        <div key={r.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-t border-border px-3.5 py-2.5 first:border-t-0">
                            <span className="truncate font-medium text-foreground">{s(r.title)}</span>
                            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">{r.tag}</span>
                            <button type="button" onClick={() => cycleStatus(r.id)} className={cn("cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold", badgeCls(r.status))}>
                                {s(STATUS_LABEL[r.status])}
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {view === "board" && (
                <div className="grid gap-2.5 sm:grid-cols-3">
                    {STATUS_ORDER.map((st) => (
                        <div key={st} className="rounded-xl border border-border bg-muted/40 p-2.5">
                            <p className="mb-2 text-[11.5px] font-semibold text-muted-foreground">{s(STATUS_LABEL[st])}</p>
                            <div className="space-y-2">
                                {rows.filter((r) => r.status === st).map((r) => (
                                    <button
                                        key={r.id}
                                        type="button"
                                        onClick={() => cycleStatus(r.id)}
                                        className="w-full cursor-pointer rounded-lg border border-border bg-card p-2.5 text-left text-xs transition-colors hover:border-border-strong"
                                    >
                                        <p className="font-medium text-foreground">{s(r.title)}</p>
                                        <span className="mt-1 inline-block font-mono text-[10.5px] text-faint">#{r.tag}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {view === "list" && (
                <div className="space-y-1.5 text-[13.5px]">
                    {rows.map((r) => (
                        <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 odd:bg-muted/45">
                            <span className="truncate font-medium text-foreground">{s(r.title)}</span>
                            <button type="button" onClick={() => cycleStatus(r.id)} className={cn("cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold", badgeCls(r.status))}>
                                {s(STATUS_LABEL[r.status])}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ---------- Ferry: Interactive Cross-Server Copy ---------- */
export function FerryTransferPreview() {
    const s = useText();
    const files = [
        { name: "release-0.4.dmg", size: "128 MB" },
        { name: "nightly-backup.sql.zst", size: "640 MB" },
        { name: "media-archive.zip", size: "1.4 GB" },
    ];
    const [target, setTarget] = useState<"SFTP" | "WebDAV">("SFTP");
    const [activeFile, setActiveFile] = useState(files[0].name);
    const [pct, setPct] = useState(100);

    useEffect(() => {
        if (pct >= 100) return;
        const timer = window.setInterval(() => {
            setPct((p) => (p >= 100 ? 100 : Math.min(100, p + 18)));
        }, 120);
        return () => window.clearInterval(timer);
    }, [pct]);

    const send = (name: string) => {
        setActiveFile(name);
        setPct(8);
    };

    return (
        <div data-nosnippet="" className={card}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-foreground">AWS S3 → {target}</span>
                <div className="flex gap-1.5">
                    {(["SFTP", "WebDAV"] as const).map((proto) => (
                        <button key={proto} type="button" aria-pressed={target === proto} onClick={() => { setTarget(proto); setPct(8); }} className={cn(pill, target === proto && pillOn)}>
                            {proto}
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex flex-wrap gap-2">
                {files.map((f) => (
                    <button key={f.name} type="button" onClick={() => send(f.name)} className={cn(pill, activeFile === f.name && pillOn)}>
                        {f.name} · {f.size}
                    </button>
                ))}
            </div>
            <div className="mt-4 rounded-xl border border-border bg-muted/45 p-3.5">
                <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-foreground">{activeFile}</span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                        {pct >= 100 ? s(["✓ Verified", "✓ 校验完成", "✓ 校驗完成"]) : `${pct}% · 210 MB/s`}
                    </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
                    <div className="h-full rounded-full bg-primary transition-[width] duration-150" style={{ width: `${pct}%` }} />
                </div>
            </div>
        </div>
    );
}

/* ---------- Keel: Interactive Pattern Delete Preview ---------- */
const PATTERNS: { glob: string; keys: string[] }[] = [
    { glob: "session:expired:*", keys: ["session:expired:8412", "session:expired:8419", "session:expired:8455"] },
    { glob: "cache:tmp:*", keys: ["cache:tmp:home-hero", "cache:tmp:search-q1"] },
    { glob: "rate:anon:*", keys: ["rate:anon:203.0.113.8", "rate:anon:198.51.100.4", "rate:anon:192.0.2.15", "rate:anon:192.0.2.91"] },
];

export function KeelPatternDeletePreview() {
    const s = useText();
    const [idx, setIdx] = useState(0);
    const [deleted, setDeleted] = useState(false);
    const cur = PATTERNS[idx];

    return (
        <div data-nosnippet="" className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                    {PATTERNS.map((p, i) => (
                        <button
                            key={p.glob}
                            type="button"
                            aria-pressed={idx === i}
                            onClick={() => { setIdx(i); setDeleted(false); }}
                            className={cn(pill, "font-mono", idx === i && pillOn)}
                        >
                            {p.glob}
                        </button>
                    ))}
                </div>
                <button
                    type="button"
                    onClick={() => setDeleted((d) => !d)}
                    className={cn(
                        "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-transform active:scale-[0.97]",
                        deleted ? "border border-border bg-card text-foreground" : "bg-rose-600 text-white hover:bg-rose-700",
                    )}
                >
                    {deleted
                        ? s(["Undo preview", "恢复预览", "復原預覽"])
                        : s([`Delete ${cur.keys.length} matched`, `确认删除这 ${cur.keys.length} 个 Key`, `確認刪除這 ${cur.keys.length} 個 Key`])}
                </button>
            </div>
            <div className="mt-3.5 space-y-1 rounded-xl border border-border bg-muted/45 p-3 font-mono text-xs">
                {deleted ? (
                    <p className="text-emerald-600 dark:text-emerald-400">
                        {s([`✓ Safely deleted ${cur.keys.length} keys via SCAN + UNLINK`, `✓ 已通过 SCAN + UNLINK 安全删除 ${cur.keys.length} 个 Key`, `✓ 已透過 SCAN + UNLINK 安全刪除 ${cur.keys.length} 個 Key`])}
                    </p>
                ) : (
                    cur.keys.map((k) => (
                        <div key={k} className="flex items-center justify-between text-foreground">
                            <span>{k}</span>
                            <span className="text-[11px] text-rose-600 dark:text-rose-400">{s(["Will delete", "待删除", "待刪除"])}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

/* ---------- Pinch: Interactive Piece Counter ---------- */
export function PinchCounterPreview() {
    const s = useText();
    const pieces: { name: L; grams: number }[] = [
        { name: ["Paper clip (0.46 g)", "回形针 (0.46 g)", "迴紋針 (0.46 g)"], grams: 0.46 },
        { name: ["M3 screw (1.20 g)", "M3 螺丝 (1.20 g)", "M3 螺絲 (1.20 g)"], grams: 1.2 },
        { name: ["Coin (7.50 g)", "硬币 (7.50 g)", "硬幣 (7.50 g)"], grams: 7.5 },
    ];
    const [pieceIdx, setPieceIdx] = useState(0);
    const [count, setCount] = useState(28);
    const cur = pieces[pieceIdx];
    const total = (cur.grams * count).toFixed(2);

    return (
        <div data-nosnippet="" className={card}>
            <div className="flex flex-wrap gap-1.5">
                {pieces.map((p, i) => (
                    <button key={i} type="button" aria-pressed={pieceIdx === i} onClick={() => setPieceIdx(i)} className={cn(pill, pieceIdx === i && pillOn)}>
                        {s(p.name)}
                    </button>
                ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/45 px-4 py-3">
                <div>
                    <p className="text-[11px] font-medium text-faint">{s(["Detected count", "自动计数", "自動計數"])}</p>
                    <p className="font-mono text-2xl font-extrabold text-foreground tabular-nums">
                        {count} <span className="text-xs font-medium text-muted-foreground">{s(["pcs", "枚", "個"])}</span>
                    </p>
                </div>
                <div className="min-w-[160px] flex-1">
                    <input
                        type="range"
                        min={1}
                        max={60}
                        value={count}
                        aria-label={s(["Number of pieces", "数量", "數量"])}
                        onChange={(e) => setCount(Number(e.target.value))}
                        className="w-full cursor-pointer accent-[#ff6b4a]"
                    />
                </div>
                <div className="text-right">
                    <p className="text-[11px] font-medium text-faint">{s(["Total load", "总重量", "總重量"])}</p>
                    <p className="font-mono text-base font-bold text-muted-foreground tabular-nums">{total} g</p>
                </div>
            </div>
        </div>
    );
}

/* ---------- Screenshot: Interactive Endless Scroll Stitch Preview ---------- */
export function ScreenshotStitchPreview() {
    const s = useText();
    const [dir, setDir] = useState<"vertical" | "horizontal">("vertical");
    const [frames, setFrames] = useState(3);

    return (
        <div data-nosnippet="" className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                    <button type="button" aria-pressed={dir === "vertical"} onClick={() => setDir("vertical")} className={cn(pill, dir === "vertical" && pillOn)}>
                        {s(["Vertical scroll", "纵向长截", "縱向長截"])}
                    </button>
                    <button type="button" aria-pressed={dir === "horizontal"} onClick={() => setDir("horizontal")} className={cn(pill, dir === "horizontal" && pillOn)}>
                        {s(["Horizontal scroll", "横向宽表", "橫向寬表"])}
                    </button>
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {dir === "vertical" ? `1440 × ${frames * 900} px` : `${frames * 1200} × 900 px`}
                </span>
            </div>
            <div className="mt-4 flex items-center gap-3">
                <span className="text-xs text-faint">{s(["Scroll distance", "滚动距离", "捲動距離"])}</span>
                <input
                    type="range"
                    min={1}
                    max={5}
                    value={frames}
                    aria-label={s(["Stitched frames", "拼接帧数", "拼接幀數"])}
                    onChange={(e) => setFrames(Number(e.target.value))}
                    className="flex-1 cursor-pointer accent-[#4a5cf0]"
                />
            </div>
            <div className={cn("mt-3 flex gap-1.5 rounded-xl border border-border bg-muted/45 p-3", dir === "vertical" ? "flex-col" : "flex-row")}>
                {Array.from({ length: frames }, (_, i) => (
                    <div
                        key={i}
                        className={cn(
                            "flex items-center justify-center rounded-lg border border-primary/30 bg-primary/10 font-mono text-[11px] font-semibold text-primary",
                            dir === "vertical" ? "h-8 w-full" : "h-14 flex-1",
                        )}
                    >
                        #{i + 1}
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ---------- Quaero: Interactive Connection Security & NULL Inspector ---------- */
export function QuaeroSafetyPreview() {
    const s = useText();
    const [tls, setTls] = useState(true);
    const [ssh, setSsh] = useState(true);
    const [readOnly, setReadOnly] = useState(true);

    const cells: { col: string; val: string; kind: "null" | "empty" | "num" }[] = [
        { col: "deleted_at", val: "NULL", kind: "null" },
        { col: "nickname", val: '""', kind: "empty" },
        { col: "retries", val: "0", kind: "num" },
    ];

    return (
        <div data-nosnippet="" className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                    <button type="button" aria-pressed={tls} onClick={() => setTls((v) => !v)} className={cn(pill, tls && pillOn)}>
                        TLS {tls ? "✓" : "Off"}
                    </button>
                    <button type="button" aria-pressed={ssh} onClick={() => setSsh((v) => !v)} className={cn(pill, ssh && pillOn)}>
                        SSH Tunnel {ssh ? "✓" : "Off"}
                    </button>
                    <button type="button" aria-pressed={readOnly} onClick={() => setReadOnly((v) => !v)} className={cn(pill, readOnly && pillOn)}>
                        {s(["Read-only", "只读保护", "唯讀保護"])} {readOnly ? "✓" : "Off"}
                    </button>
                </div>
                <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                    {tls && ssh ? s(["Encrypted · Keychain", "双重加密 · 钥匙串存储", "雙重加密 · 鑰匙圈儲存"]) : s(["Custom security", "自定义连接选项", "自訂連線選項"])}
                </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-xs">
                {cells.map((c) => (
                    <div key={c.col} className="rounded-xl border border-border bg-muted/45 p-3">
                        <p className="text-[10.5px] text-faint">{c.col}</p>
                        <p className="mt-1.5">
                            {c.kind === "null" ? (
                                <span className="rounded bg-primary/14 px-1.5 py-0.5 text-[11px] font-semibold italic text-primary">NULL</span>
                            ) : c.kind === "empty" ? (
                                <span className="text-muted-foreground">{c.val} <span className="text-[10px] text-faint">(empty)</span></span>
                            ) : (
                                <span className="font-semibold text-foreground">{c.val}</span>
                            )}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}
