# Salman Zumri Portfolio

Personal portfolio site. Next.js (App Router), TypeScript, three.js and Lenis, with plain CSS.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
```

## Replacing the placeholder content

Apart from the photos, all projects, numbers and links are made up for now. Everything lives in `src/data/site.ts`.

| What | Where |
| --- | --- |
| Tagline, bio, email, social links | `src/data/site.ts` |
| Hero photo | `public/me/hero.webp`, a square cutout with a transparent background (`site.portrait`) |
| About photo | `public/me/about.webp`, 4:5 (`site.aboutPhoto`) |
| Projects | `projects` in `src/data/site.ts`; each one gets a page at `/work/<slug>` |
| Project covers | 1600 x 1000 images in `public/work/` |
| Skills | `skills`; `icon` is a [simple-icons](https://simpleicons.org) export name |
| Colours | Variables at the top of `src/styles/base.css` |

Set either photo to `null` and the 3D character takes its place.

## The 3D character

`public/mascot/` holds a modified avatar (`Male_Adult_17`) from the [Microsoft Rocketbox library](https://github.com/microsoft/Microsoft-Rocketbox), MIT licensed; keep `LICENSE.txt` next to it. The hair, glasses and posing are in `src/lib/figure.ts`. To change the clothes or skin, download the original files and run:

```bash
node tools/mascot/model.mjs <folder>
python tools/mascot/textures.py <folder>
```

**Before launch:** set `site.url` to the real domain and `site.isPlaceholder` to `false`. While it is `true`, search engines are told not to index the site.

The placeholder covers are drawn in HTML in `tools/covers/`; `npm run covers` renders them again and needs Chrome.

## Launching page

`launching/` is a standalone "launching soon" page for [salmanzumri.com](https://salmanzumri.com). It reuses the base styles and the walking crowd, and nothing else from the portfolio is published with it.

```bash
node launching/build.mjs
npx wrangler deploy --config launching/wrangler.jsonc
```

It runs on Cloudflare as the `salman-zumri` Worker. The font is Archivo (SIL Open Font License).
