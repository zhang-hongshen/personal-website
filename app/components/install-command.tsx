import { useEffect, useId } from "react";
import { useTranslation } from "react-i18next";

import { Glyph } from "~/components/glyph";
import { cn } from "~/lib/utils";

// One shared handler for all copy buttons on the page: native Invoker Commands
// when supported, with a click listener fallback otherwise (never both).
let installed = false;
let lastMessage = "";
const timers = new WeakMap<HTMLElement, number>();

function report(button: HTMLElement, ok: boolean) {
    const tip = button.nextElementSibling;
    window.clearTimeout(timers.get(button));
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    let message = ok ? (button.dataset.copiedLabel ?? "Copied") : (button.dataset.failedLabel ?? "Copy failed");
    if (message === lastMessage) message += "\u00A0";
    lastMessage = message;
    if (tip) tip.textContent = "";
    void button.offsetWidth;
    button.setAttribute(ok ? "data-copied" : "data-failed", "");
    requestAnimationFrame(() => {
        if (tip) tip.textContent = message;
    });
    timers.set(
        button,
        window.setTimeout(() => {
            button.removeAttribute("data-copied");
            button.removeAttribute("data-failed");
            if (tip) tip.textContent = "";
        }, 2000),
    );
}

async function copyFromTarget(button: HTMLElement, target: HTMLElement) {
    const text = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
        ? target.value
        : target.innerText.trim();
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
        report(button, true);
    } catch {
        report(button, false);
    }
}

function ensureCopyListener() {
    if (installed || typeof window === "undefined") return;
    installed = true;

    if ("CommandEvent" in window) {
        document.addEventListener(
            "command",
            (event) => {
                const cmdEvent = event as Event & { command?: string; source?: HTMLElement | null };
                if (cmdEvent.command?.startsWith("--copy") && cmdEvent.source && cmdEvent.target instanceof HTMLElement) {
                    void copyFromTarget(cmdEvent.source, cmdEvent.target);
                }
            },
            true,
        );
    } else {
        document.addEventListener("click", (event) => {
            if (event.defaultPrevented || !(event.target instanceof Element)) return;
            const button = event.target.closest<HTMLButtonElement>('button[command^="--copy"]');
            if (!button) return;
            const targetId = button.getAttribute("commandfor");
            const target = targetId ? document.getElementById(targetId) : null;
            if (target) void copyFromTarget(button, target);
        });
    }
}

export function installScriptCommand(repo: string, branch = "main") {
    return `curl -fsSL https://raw.githubusercontent.com/${repo}/${branch}/install.sh | sh`;
}

/** One-line curl install command with an accessible Invoker Commands copy button. */
export function InstallCommand({
    repo,
    name,
    command,
    className,
}: {
    repo?: string;
    name: string;
    command?: string;
    className?: string;
}) {
    const { t } = useTranslation();
    const codeId = useId();
    const text = command ?? (repo ? installScriptCommand(repo) : "");

    useEffect(() => {
        ensureCopyListener();
    }, []);

    if (!text) return null;

    const invokerProps = { command: "--copy", commandfor: codeId } as Record<string, string>;

    return (
        <div
            className={cn(
                "mx-auto inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card py-1.5 pr-1.5 pl-4 text-left shadow-soft",
                className,
            )}
        >
            <span className="select-none font-mono text-xs text-faint" aria-hidden="true">$</span>
            <code
                id={codeId}
                className="min-w-0 flex-1 overflow-x-auto text-[12.5px] whitespace-nowrap text-muted-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {text}
            </code>
            <span className="copy-control relative flex-none">
                <button
                    type="button"
                    className="copy-button inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-full border border-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    aria-label={t("common.install.copy_label", { name })}
                    data-copied-label={t("common.install.copied")}
                    data-failed-label={t("common.install.copy_failed")}
                    {...invokerProps}
                >
                    <span className="copy-icon-copy flex" aria-hidden="true">
                        <Glyph strokeWidth={2} className="size-3.5">
                            <rect x="9" y="9" width="13" height="13" rx="2" />
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </Glyph>
                    </span>
                    <span className="copy-icon-check flex text-primary" aria-hidden="true">
                        <Glyph strokeWidth={2.2} className="size-3.5">
                            <path d="M20 6 9 17l-5-5" />
                        </Glyph>
                    </span>
                </button>
                <span className="copy-tip" role="status" />
            </span>
        </div>
    );
}
