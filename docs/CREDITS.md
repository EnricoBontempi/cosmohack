# Credits

## Pictures

**The people in the demo are invented and their photos are generated with AI.** They do not show real people, and any resemblance is accidental. Photos of missions and cities are generated with AI too. Until a photo is generated, the app shows a drawing made by our own script under the same file name.

| Files | What they are | Made by |
|---|---|---|
| `public/demo/people/*.webp` | 134 portraits of invented people | Drawings by `scripts/make-placeholders.mjs`, replaced by AI photos from the prompts in `docs/IMAGES.json` |
| `public/missions/*.webp` | One picture per mission | Same |
| `public/cities/*.webp` | One poster per city | Same |
| `public/icon.svg` | The app icon | Our own |

The prompts are written by `scripts/images.mjs` and ask for fictional people who do not resemble anyone real or famous. Drawings of missions use [Lucide](https://lucide.dev) icons (ISC).

## Libraries in the app

Licences as declared in each package's `package.json`.

| Package | Version | Licence |
|---|---|---|
| @fontsource-variable/figtree | 5.3.1 | OFL-1.1 |
| @fontsource-variable/gabarito | 5.3.1 | OFL-1.1 |
| convex | 1.52.0 | Apache-2.0 |
| lucide-react | 1.96.0 | ISC |
| motion | 15.0.3 | MIT |
| qrcode | 1.5.4 | MIT |
| react | 19.3.1 | MIT |
| react-dom | 19.3.1 | MIT |
| react-router | 8.5.5 | MIT |

## Tools used to build and test

| Package | Version | Licence |
|---|---|---|
| @edge-runtime/vm | 5.0.0 | MIT |
| @playwright/test | 1.66.1 | Apache-2.0 |
| @types/node | 22.20.8 | MIT |
| @types/qrcode | 1.5.6 | MIT |
| @types/react | 19.3.4 | MIT |
| @types/react-dom | 19.3.0 | MIT |
| @vitejs/plugin-react | 6.4.0 | MIT |
| convex-test | 0.0.76 | Apache-2.0 |
| oxlint | 1.99.0 | MIT |
| sharp | 0.35.6 | Apache-2.0 |
| typescript | 7.1.2 | Apache-2.0 |
| vite | 8.4.6 | MIT |
| vitest | 5.1.2 | MIT |

## Fonts

[Gabarito](https://github.com/naipefoundry/gabarito) for titles and [Figtree](https://github.com/erikdkennedy/figtree) for text, SIL Open Font License 1.1, served from the app through `@fontsource-variable`.

## Icons

[Lucide](https://lucide.dev), through `lucide-react` (ISC).

## Services

| Service | Used for |
|---|---|
| Convex | Database, server functions and file storage |
| Cloudflare Pages | Hosting of the website (to be set up) |
