#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, "../../../..");

function parseArgs(argv) {
    const out = {
        root: path.resolve(siteRoot, ".."),
        since: null,
        json: false,
    };
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === "--root" && argv[i + 1]) out.root = path.resolve(argv[++i]);
        else if (arg === "--since" && argv[i + 1]) out.since = argv[++i];
        else if (arg === "--json") out.json = true;
    }
    return out;
}

function git(cwd, args) {
    try {
        return execFileSync("git", ["-C", cwd, ...args], {
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"],
        }).trim();
    } catch {
        return "";
    }
}

function readText(filePath) {
    try {
        return fs.readFileSync(filePath, "utf8");
    } catch {
        return null;
    }
}

function parseWebsiteProducts() {
    const productsFile = readText(path.join(siteRoot, "app/lib/products.ts")) ?? "";
    const ids = [...productsFile.matchAll(/id:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
    const map = new Map();
    for (const id of ids) {
        const routePath = path.join(siteRoot, "app/routes", `${id}.tsx`);
        const src = readText(routePath) ?? "";
        const repoMatch = src.match(/repo="([^"]+)"/);
        map.set(id, {
            id,
            routeFile: `app/routes/${id}.tsx`,
            hasComingSoon: src.includes("ComingSoonButton"),
            hasDownload: src.includes("DownloadButton"),
            linkedRepo: repoMatch ? repoMatch[1] : null,
        });
    }
    return map;
}

function findGitRepos(rootDir, maxDepth = 3) {
    const repos = [];
    function walk(dir, depth) {
        if (depth > maxDepth) return;
        let entries;
        try {
            entries = fs.readdirSync(dir, { withFileTypes: true });
        } catch {
            return;
        }
        if (entries.some((e) => e.name === ".git")) {
            repos.push(dir);
            return;
        }
        for (const entry of entries) {
            if (!entry.isDirectory()) continue;
            if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "build") continue;
            walk(path.join(dir, entry.name), depth + 1);
        }
    }
    walk(rootDir, 0);
    return repos.sort();
}

function extractOwnerRepo(remoteUrl) {
    if (!remoteUrl) return null;
    const match = remoteUrl.match(/github\.com[:/]([^/]+\/[^/.]+?)(?:\.git)?$/i);
    return match ? match[1] : null;
}

function detectLicense(repoDir) {
    const license = readText(path.join(repoDir, "LICENSE"));
    if (!license) return "none";
    if (license.includes("MITNC-1.0")) return "MITNC-1.0";
    if (license.toLowerCase().includes("proprietary")) return "proprietary";
    if (license.includes("MIT License")) return "MIT";
    if (license.includes("Apache License")) return "Apache-2.0";
    return license.split(/\r?\n/, 1)[0].trim();
}

function parseInstallScript(repoDir) {
    const src = readText(path.join(repoDir, "install.sh"));
    if (!src) return null;
    const get = (key) => src.match(new RegExp(`^${key}="?([^"\\n]+)"?`, "m"))?.[1] ?? null;
    return {
        repo: get("REPO"),
        minMacOS: get("MIN_MACOS"),
        requireArm64: get("REQUIRE_ARM64"),
    };
}

function parseReadmeSummary(repoDir) {
    const readme = readText(path.join(repoDir, "README.md"));
    if (!readme) return null;
    const reqSection = readme.match(/##\s+Requirements\s+([\s\S]*?)(?=\n##\s|$)/i)?.[1]?.trim() ?? null;
    const featSection = readme.match(/##\s+Features\s+([\s\S]*?)(?=\n##\s|$)/i)?.[1]?.trim() ?? null;
    const features = featSection
        ? featSection
              .split(/\r?\n/)
              .map((l) => l.trim())
              .filter((l) => l.startsWith("- "))
              .map((l) => l.slice(2))
        : [];
    return {
        requirements: reqSection ? reqSection.replace(/^-\s*/gm, "").replace(/\s+/g, " ") : null,
        features,
    };
}

function main() {
    const opts = parseArgs(process.argv.slice(2));
    const siteLastCommitDate = opts.since || git(siteRoot, ["log", "-1", "--date=short", "--pretty=format:%ad"]) || "2000-01-01";
    const siteProducts = parseWebsiteProducts();
    const swiftRoot = path.join(opts.root, "Swift");
    const allRepos = findGitRepos(opts.root, 3).filter((r) => path.resolve(r) !== path.resolve(siteRoot));

    const results = [];
    for (const repoDir of allRepos) {
        const inSwift = repoDir.startsWith(swiftRoot + path.sep);
        const remote = git(repoDir, ["remote", "get-url", "origin"]);
        const ownerRepo = extractOwnerRepo(remote);
        const isOwned = ownerRepo?.toLowerCase().startsWith("zhang-hongshen/") ?? false;
        const name = path.basename(repoDir);
        const id = name.toLowerCase();
        const siteEntry = siteProducts.get(id) ?? null;

        // Keep Swift workspace repos, repos linked on the site, or owned repos with recent activity.
        const commitsRaw = git(repoDir, ["log", `--since=${siteLastCommitDate}`, "--date=short", "--pretty=format:%h %ad %s"]);
        const commits = commitsRaw ? commitsRaw.split(/\r?\n/).filter(Boolean) : [];
        if (!inSwift && !siteEntry && !(isOwned && commits.length > 0)) continue;

        const latestTag = git(repoDir, ["tag", "--sort=-v:refname"]).split(/\r?\n/).find(Boolean) ?? null;
        const branch = git(repoDir, ["branch", "--show-current"]) || "main";
        const install = parseInstallScript(repoDir);
        const readme = parseReadmeSummary(repoDir);
        const license = detectLicense(repoDir);
        const iconChangesRaw = git(repoDir, ["log", `--since=${siteLastCommitDate}`, "--name-only", "--pretty=format:"]);
        const iconChanges = [...new Set(
            iconChangesRaw
                .split(/\r?\n/)
                .filter((f) => /(icon|logo|xcassets)/i.test(f)),
        )];

        const flags = [];
        if (siteEntry) {
            if (siteEntry.hasComingSoon && (latestTag || install)) flags.push("RELEASED_BUT_COMING_SOON");
            if (commits.length > 0) flags.push("HAS_NEW_COMMITS");
            if (iconChanges.length > 0) flags.push("ICON_CHANGED");
        } else if (ownerRepo && readme && latestTag) {
            flags.push("NEW_RELEASED_REPO");
        } else if (!ownerRepo || !readme || !latestTag) {
            flags.push("UNRELEASED_OR_PROTOTYPE");
        }

        results.push({
            name,
            path: repoDir,
            ownerRepo,
            branch,
            latestTag,
            license,
            install,
            readme,
            siteEntry,
            commitsSinceBaseline: commits,
            iconChanges,
            flags,
        });
    }

    const report = {
        siteRoot,
        codeRoot: opts.root,
        baselineDate: siteLastCommitDate,
        repos: results,
    };

    if (opts.json) {
        console.log(JSON.stringify(report, null, 2));
        return;
    }

    console.log(`# Product Repository Scan`);
    console.log(`- Website: ${siteRoot}`);
    console.log(`- Code root: ${opts.root}`);
    console.log(`- Baseline date: ${siteLastCommitDate}\n`);

    for (const r of results) {
        const status = r.flags.length ? r.flags.join(", ") : "UP_TO_DATE";
        console.log(`## ${r.name} [${status}]`);
        console.log(`- Path: ${r.path}`);
        console.log(`- Remote: ${r.ownerRepo ?? "(none)"} (branch: ${r.branch})`);
        console.log(`- Latest tag: ${r.latestTag ?? "(none)"} | License: ${r.license} | install.sh: ${r.install ? `yes (macOS ${r.install.minMacOS ?? "?"}, arm64=${r.install.requireArm64 ?? "?"})` : "no"}`);
        if (r.siteEntry) {
            console.log(`- Site route: ${r.siteEntry.routeFile} (download=${r.siteEntry.hasDownload}, comingSoon=${r.siteEntry.hasComingSoon})`);
        }
        if (r.readme?.requirements) console.log(`- README requirements: ${r.readme.requirements}`);
        if (r.readme?.features?.length) {
            console.log(`- README features:`);
            for (const f of r.readme.features) console.log(`  - ${f}`);
        }
        if (r.commitsSinceBaseline.length) {
            console.log(`- Commits since ${siteLastCommitDate} (${r.commitsSinceBaseline.length}):`);
            for (const c of r.commitsSinceBaseline.slice(0, 10)) console.log(`  - ${c}`);
            if (r.commitsSinceBaseline.length > 10) console.log(`  - ... (+${r.commitsSinceBaseline.length - 10} more)`);
        }
        if (r.iconChanges.length) {
            console.log(`- Icon/asset changes: ${r.iconChanges.join(", ")}`);
        }
        console.log("");
    }
}

main();
