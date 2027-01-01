# PersonalWebsite

Product pages and resume, built with React Router (framework mode), Tailwind CSS and shadcn/ui.
Every page is prerendered to static HTML at build time, so the site needs no server.

## Develop

```sh
npm install
npm run dev        # http://localhost:5173
npm run typecheck
```

- Pages live in `app/routes/`. Register each app in `app/lib/site-data.json` for routes,
  prerendering and search metadata, and in `app/lib/products.ts` for icons and colors.
- `app/lib/languages.ts` lists the nine languages. Each has its own HTML and Markdown
  built from `app/locales/<language>.json`. Original URLs start in English and respect
  browser preferences. A language prefix such as `/zh-cn/` takes precedence.
- Images and icons are in `app/assets/` and `public/assets/`.
- shadcn components are in `app/components/ui/`. Add more with `npx shadcn@latest add <name>`.

## Build and deploy

```sh
npm run build      # writes build/client
npm run check:site # checks the built pages, metadata, links and Markdown responses
npm run preview    # serves build/client locally
```

Hosted on Cloudflare Pages:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Build output directory | `build/client` |
| Node version | from `.nvmrc` (or `NODE_VERSION` = `24`) |
| `SITE_URL` (optional) | Production origin (defaults to `https://zhanghongshen.com` in `app/lib/site-data.json`) |

`scripts/postbuild.mjs` writes the 404 page, sitemap, robots directives, Markdown mirrors,
`llms.txt` and `llms-full.txt`. It runs `scripts/social-cards.mjs` to generate preview images.

On Cloudflare Pages, `functions/[[path]].ts` redirects legacy product URLs, adds language
and discovery headers, and serves the matching mirror to requests that prefer
`Accept: text/markdown`. Local preview serves static files. The site check exercises
the request handler against those files.
