# Content

Apart from the photos, all projects, numbers and links in the portfolio are made up for now. They live in `src/data/site.ts`.

| What | Where |
| --- | --- |
| Tagline, bio, email, social links | `src/data/site.ts` |
| Hero photo | `public/me/hero.webp`, a square cutout with a transparent background (`site.portrait`) |
| About photo | `public/me/about.webp`, 4:5 (`site.aboutPhoto`) |
| Projects | `projects` in `src/data/site.ts`; each one gets a page at `/work/<slug>` |
| Project covers | 1600 x 1000 images at `public/work/<slug>.webp` |
| Skills | `skills`; `icon` is a [simple-icons](https://simpleicons.org) export name |
| Launching page text | `launching/public/index.html` |

`npm test` reports a missing cover, photo or icon.

## Placeholder covers

The current covers are drawn in HTML in `tools/covers/`. `npm run covers` renders them again and needs Chrome.

## The 3D character

`public/mascot/` holds a modified avatar (`Male_Adult_17`) from the [Microsoft Rocketbox library](https://github.com/microsoft/Microsoft-Rocketbox), MIT licensed. Keep `LICENSE.txt` next to it. To change the clothes or skin, download the original files and run:

```bash
node tools/mascot/model.mjs <folder>
python tools/mascot/textures.py <folder>
```
