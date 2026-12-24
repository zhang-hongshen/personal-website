---
name: sync-products
description: >-
  Scan all local product repositories and synchronize their latest releases,
  system requirements, icons, and user-facing feature updates into this
  personal website project across all three locales (en, zh-CN, zh-TW).
  Use whenever the user asks to sync, refresh, or update the website from local
  product repos.
---

# Sync Local Products to Personal Website

Synchronize the website in this repository with the latest state of all local product repositories.

## Step 1: Scan Local Product Repositories

Run the scanner script to compare the website against all local repositories (default root: parent directory of this repo, e.g. `~/Documents/Code`; default baseline: the latest commit date of `personal-website`):

```sh
node .agents/skills/sync-products/scripts/scan-repos.mjs
```

Optional flags:
- `--root <dir>`: override the local code root directory.
- `--since <YYYY-MM-DD>`: override the commit baseline date.
- `--json`: emit structured JSON for programmatic checks.

> Note: Reading sibling repositories outside this workspace requires access to the parent code directory (run with `BypassSandbox: true` if sandboxed).

Also read `../Swift/AGENTS.md` (if present) for current product-copy conventions before editing copy.

## Step 2: Classify What Needs Syncing

Review the scanner report and inspect each changed repository's `README.md`, `install.sh`, `LICENSE`, and commits since the baseline:

1. **Existing site products** (registered in `app/lib/products.ts`):
   - **Release status**: If a product route still uses `ComingSoonButton` but the repo now has a GitHub remote and a tagged release, switch it to `<DownloadButton repo="owner/repo" />`. Do **not** render `curl` install commands for macOS GUI apps.
   - **Requirements**: Cross-check `install.sh` (`MIN_MACOS`, `REQUIRE_ARM64`) and `README.md` (`Requirements`) against `<id>.requirements` (or `<id>.apple_silicon_m1_or_later`) in all three locale files.
   - **License / open-source claims**: Check `LICENSE`. Do not label `MITNC-1.0` or proprietary repos as "free and open source".
   - **User-facing features**: Read new feature commits and the latest `README.md` `Features` bullets. Update route sections/feature grids and locale copy concisely where meaningful new capabilities shipped.
   - **Icons / assets**: If app icon assets changed in the repo, refresh `app/assets/<id>/icon-{light,dark}.{png,svg}`.
2. **Companion repositories** (such as `modelcraft-cli`):
   - Reflect companion CLI tools on their parent product page (e.g. `app/routes/modelcraft.tsx`) with their copyable `curl` install command via `<InstallCommand repo="owner/repo" name="..." />` and a GitHub link.
3. **New repositories**:
   - Only add a new product page automatically when the repository has a public GitHub remote, a user-facing `README.md`, and a tagged release (or explicit user approval).
   - Skip early local-only prototypes (no remote, no `README.md`, or no release) and list them clearly under "Skipped" in the final report.

## Step 3: Apply Website Updates

### Copy & Design Rules
- Match the site's concise, consumer-facing tone. Avoid prose bloat.
- For macOS GUI apps, keep download actions focused on `DownloadButton` (latest GitHub Release DMG) — do not display `curl` commands. For CLI tools (such as `modelcraft-cli`), display the copyable `curl` install command with `<InstallCommand />`.
- Follow `Swift/AGENTS.md`: for consumer apps, highlight experience and outcomes; omit internal framework or model names (such as MLX, PaperKit, Whisper). Developer tools may name the databases, protocols, or technologies users manage.
- Keep **all three locale files** strictly in sync with identical keys:
  - `app/locales/en.json`
  - `app/locales/zh-CN.json`
  - `app/locales/zh-TW.json`

### Checklist When Adding a Brand-New Product
1. Add light and dark icons to `app/assets/<id>/icon-light.{png,svg}` and `icon-dark.{png,svg}`.
2. Register the product in `app/lib/products.ts` (`PRODUCTS`).
3. Add its short card label to `PRODUCT_LABELS` in `app/routes/home.tsx`.
4. Create `app/routes/<id>.tsx` and register it in `app/routes.ts`.
5. Add `/products/<id>` to `prerender` in `react-router.config.ts`.
6. Add all translations under `"<id>"` and `"home.<label>"` in `en.json`, `zh-CN.json`, and `zh-TW.json`.

## Step 4: Validate Before Finishing

Run these checks inside the website workspace and fix any errors before reporting completion:

```sh
node -e '
const fs = require("fs");
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const keys = (o, p = "") => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === "object" && !Array.isArray(v) ? keys(v, p ? `${p}.${k}` : k) : [p ? `${p}.${k}` : k]
);
const en = new Set(keys(read("app/locales/en.json")));
for (const lang of ["zh-CN", "zh-TW"]) {
  const cur = new Set(keys(read(`app/locales/${lang}.json`)));
  const missing = [...en].filter((k) => !cur.has(k));
  const extra = [...cur].filter((k) => !en.has(k) && k !== "about.certificate");
  if (missing.length || extra.length) {
    console.error(lang, { missing, extra });
    process.exit(1);
  }
}
console.log("Locale parity OK");
'
npm run typecheck
npm run build
```

## Step 5: Report Summary

Summarize:
1. Updated products (release/install status changes, requirement fixes, feature copy updates, icon refreshes).
2. Unchanged products already up to date.
3. Skipped local-only or library repositories and why.
4. Verification results (`Locale parity`, `npm run typecheck`, `npm run build`).
