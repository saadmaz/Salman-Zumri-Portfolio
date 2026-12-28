# Architecture

## Two sites, one repository

| | Portfolio | Launching page |
| --- | --- | --- |
| Source | `src/`, `public/` | `launching/` |
| Built by | Next.js | `launching/build.mjs` |
| Output | `.next/` | `launching/dist/` |
| Live | Not yet | [salmanzumri.com](https://salmanzumri.com) |

The launching page takes `src/styles/base.css` and `src/lib/crowd.ts` from the portfolio. A change to either affects both.

## Portfolio

- `src/app/page.tsx` puts the home page sections in order. `src/app/work/[slug]/page.tsx` makes a page for every project. All pages are generated at build time.
- `src/data/site.ts` is the only source of content.
- Skill icons are looked up on the server, so the full icon library never reaches the browser.
- A small script in `layout.tsx` sets the theme before the first paint, so it does not flash.

## 3D scenes

`src/lib/stage.ts` provides `useStage`, which every three.js scene uses. It creates the WebGL context when the canvas comes near the screen, draws only while it is visible, and frees everything afterwards. Without WebGL the page still works.

`src/lib/figure.ts` loads the character. Poses are set on simple handles for the head, arms and legs; `update()` passes them on to the skeleton. The hair and glasses are built in code.

## Crowd

`src/lib/crowd.ts` draws the crowd on a 2D canvas. Each person has a look, a depth, a speed and a direction. Walk cycles are tied to the distance covered, so feet do not slide. People further away are smaller and fainter. `mountCrowd(canvas)` handles size, theme, visibility and reduced motion.
