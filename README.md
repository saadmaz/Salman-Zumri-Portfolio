<div align="center">

# Salman Zumri Portfolio

A portfolio with a 3D character that falls through the page, a ring of projects and a street full of people.

[![Site](https://img.shields.io/badge/site-salmanzumri.com-c8ff2e?labelColor=111113)](https://salmanzumri.com)
[![CI](https://github.com/saadmaz/Salman-Zumri-Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/saadmaz/Salman-Zumri-Portfolio/actions/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-0.1.0-111113)
[![License](https://img.shields.io/badge/license-all_rights_reserved-111113)](LICENSE)

<img src="docs/assets/launching-page.webp" alt="The launching soon page: a big headline above a crowd walking past Salman" width="820">

</div>

## About

| | |
| --- | --- |
| **Owner** | Salman Zumri |
| **Status** | Launching page is live. The portfolio is in development and still has placeholder projects, numbers and links. |
| **Site** | [salmanzumri.com](https://salmanzumri.com) |
| **Contact** | [Open an issue](https://github.com/saadmaz/Salman-Zumri-Portfolio/issues/new/choose) |
| **Maintainer** | [@saadmaz](https://github.com/saadmaz) |

The repository holds two things: the portfolio itself, and the small launching page that stands in for it until it is ready.

## Features

- **3D character** with a full skeleton that tumbles as you scroll through the skills
- **Project ring** in three.js, with a case study page for every project
- **Walking crowd** of about 120 people on a wide screen, drawn on one canvas, each with their own pace and direction
- **Light and dark themes** that follow the system until the visitor chooses
- **Responsive** from phones to wide screens
- **Reduced motion** respected throughout
- **One content file** for all the copy, projects, skills and links

## Architecture

The portfolio is a Next.js App Router site whose pages are all generated at build time. The 3D scenes and the crowd run in the browser and only draw while they are on screen. The launching page is plain HTML that reuses the base styles and the crowd. Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16, React 19, TypeScript |
| 3D and motion | three.js, Canvas 2D, Lenis |
| Styling | Plain CSS with custom properties, Archivo variable font |
| Quality | Biome, Node.js test runner, GitHub Actions |
| Hosting | Cloudflare Workers (static assets) |

## Getting started

You need Node.js 24 or newer.

```bash
git clone https://github.com/saadmaz/Salman-Zumri-Portfolio.git
cd Salman-Zumri-Portfolio
npm install
npm run dev        # http://localhost:3000
```

## Configuration

There are no environment variables and no secrets. Site settings are in `src/data/site.ts`, and hosting is set up in `launching/wrangler.jsonc`. See [docs/CONFIGURATION.md](docs/CONFIGURATION.md).

## Project structure

```text
src/
  app/          Routes: home page and /work/<slug>
  components/   Page sections and 3D scenes
  data/site.ts  All content
  lib/          Character, crowd, 3D stage, scrolling
  styles/       Plain CSS
public/         Photos, project covers, character model
launching/      The launching page and its deploy config
tests/          Content and crowd tests
tools/          Scripts for project covers and the character
docs/           Documentation
```

## Quality checks

| Command | What it does |
| --- | --- |
| `npm run lint` | Finds likely mistakes |
| `npm run format:check` | Checks formatting (`npm run format` fixes it) |
| `npm run typecheck` | Checks types |
| `npm test` | Checks the content file and the crowd |
| `npm run build` | Builds the portfolio |

CI runs all of them on every pull request and on `main`.

## Deployment

The launching page is deployed by hand to Cloudflare:

```bash
npm run build:launching
npx wrangler deploy --config launching/wrangler.jsonc
```

What to do when the portfolio replaces it is in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Documentation

Start at [docs/README.md](docs/README.md). To change text, photos or projects, go straight to [docs/CONTENT.md](docs/CONTENT.md).

## Releases and versioning

Versions follow [Semantic Versioning](https://semver.org). Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md).

## Security

Report problems privately, as described in [SECURITY.md](SECURITY.md).

## License

All rights reserved; see [LICENSE](LICENSE). The character model and the font keep their own open licences, listed there.
