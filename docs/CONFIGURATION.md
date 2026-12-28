# Configuration

There are no environment variables and no secrets.

| Setting | Where | Notes |
| --- | --- | --- |
| Site address | `site.url` in `src/data/site.ts` | Used for link previews |
| Search engine indexing | `site.isPlaceholder` in `src/data/site.ts` | `true` keeps search engines out |
| Photos or 3D character | `site.portrait` and `site.aboutPhoto` | `null` shows the character |
| Colours | Top of `src/styles/base.css` | One set per theme |
| Crowd size | `street / 16` in `src/lib/crowd.ts` | A smaller number means more people |
| Domains and Worker name | `launching/wrangler.jsonc` | |
| Node.js version | `.nvmrc` | Used by CI |
| Lint and format rules | `biome.json` | |
