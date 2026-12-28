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

Set either photo to `null` and the 3D character from `src/lib/figure.ts` takes its place.

**Before launch:** set `site.url` to the real domain and `site.isPlaceholder` to `false`. While it is `true`, search engines are told not to index the site.

The placeholder covers are drawn in HTML in `tools/covers/`; `npm run covers` renders them again and needs Chrome.
