# Credits

## Pictures

**The people in the demo are invented and their photos are generated with AI.** They do not show real people, and any resemblance is accidental. Photos of missions and cities are generated with AI too, and so are the feed illustrations. **An illustration shows a theme, never the place in the post**; where the feed shows the real place, it is a photo from Wikimedia Commons, credited under the post and below. Until a photo is generated, the app shows a drawing made by our own script under the same file name.

| Files | What they are | Made by |
|---|---|---|
| `public/demo/people/*.webp` | 222 portraits of invented people | Drawings by `scripts/make-placeholders.mjs`, replaced by AI photos from the prompts in `docs/IMAGES.json` |
| `public/missions/*.webp` | One picture per mission | Same |
| `public/cities/*.webp` | One poster per city | Same |
| `public/feed/posts/*.webp` | One picture per post of the feed: 18 real photos (below) and 62 illustrations | Wikimedia Commons, or the same as above |
| `public/sample-portal.svg` | The sample "university portal" of the simulated student check: an invented university | Our own |
| `public/icon.svg` | The app icon | Our own |

The prompts are written by `scripts/images.mjs` and ask for fictional people who do not resemble anyone real or famous. Drawings of missions use [Lucide](https://lucide.dev) icons (ISC).

### Real photos in the feed

Cropped and compressed from the originals.

| Post | Author | Licence |
|---|---|---|
| [bangkok-lumphini](https://commons.wikimedia.org/wiki/File:Parque_Lumphini,_Bangkok,_Tailandia,_2013-08-22,_DD_01.jpg) | Diego Delso | CC BY-SA 3.0 |
| [bangkok-onlokyun](https://commons.wikimedia.org/wiki/File:%E0%B8%AD%E0%B8%AD%E0%B8%99_%E0%B8%A5%E0%B9%8A%E0%B8%AD%E0%B8%81_%E0%B8%AB%E0%B8%A2%E0%B8%B8%E0%B9%88%E0%B8%99_ON_LOK_YUN_-_front_facade_(Cropped).jpg) | Chainwit. | CC BY-SA 4.0 |
| [berlin-drachenberg](https://commons.wikimedia.org/wiki/File:Drachenberg-Kuppe_Berlin_2011.jpg) | Chrischerf | CC BY-SA 3.0 |
| [berlin-maybachufer](https://commons.wikimedia.org/wiki/File:Berlin_Wochenmarkt_Maybachufer-20241206-RM-151828.jpg) | Reinhold Möller Ermell | CC BY-SA 4.0 |
| [berlin-mustafas](https://commons.wikimedia.org/wiki/File:Warteschlange_an_Mustafa%27s_Gem%C3%BCse_Kebap_(Berlin,_2018).jpg) | JoachimKohler-HB | CC BY-SA 4.0 |
| [copenhagen-thorvaldsens](https://commons.wikimedia.org/wiki/File:Thorvaldsens_Museum_back_01.jpg) | Leif Jørgensen | CC BY-SA 4.0 |
| [lisbon-afonso](https://commons.wikimedia.org/wiki/File:Delicious_Bifana_Sandwich,_As_Bifana_do_Afonso_(49652989992).jpg) | Sonse | CC BY 2.0 |
| [madrid-sanfernando](https://commons.wikimedia.org/wiki/File:Mercado_de_San_Fernando_(Madrid)_02.jpg) | Luis García (Zaqarbal) | CC BY-SA 3.0 |
| [milan-luini](https://commons.wikimedia.org/wiki/File:Panzerotti_Luini_Milano,_Italy_-_Shop_sign.jpg) | Rodrigo Pereira da S… | CC BY-SA 3.0 |
| [milan-monumentale](https://commons.wikimedia.org/wiki/File:Cimitero_Monumentale_(Milan)_-_Tomba_Campari_(1).jpg) | Pierre André Leclercq | CC BY-SA 4.0 |
| [mumbai-oval](https://commons.wikimedia.org/wiki/File:Oval_Maidan,_Mumbai_(16845311116).jpg) | Jean-Pierre Dalbéra from Paris, France | CC BY 2.0 |
| [newyork-sunset-park](https://commons.wikimedia.org/wiki/File:Sunset_Park_(16471p).jpg) | Rhododendrites | CC BY-SA 4.0 |
| [newyork-ucb](https://commons.wikimedia.org/wiki/File:11.4.10UprightCitizensBrigadeTheatreByLuigiNovi1.jpg) | Nightscream | CC BY 3.0 |
| [paris-ceinture](https://commons.wikimedia.org/wiki/File:Paris_15e_Petite_Ceinture_promenade.jpg) | Myrabella | CC BY-SA 3.0 |
| [tokyo-fuunji](https://commons.wikimedia.org/wiki/File:Chicken_Gyokai_Tsukemen_@_Fuunji_@_Shinjuku_(11324125335).jpg) | Guilhem Vellut from Annecy, France | CC BY 2.0 |
| [tokyo-metropolitan-view](https://commons.wikimedia.org/wiki/File:Tokyo_Metropolitan_Government_Building_No.1_-_Shinjuku,_Tokyo_-_DSC05442.jpg) | Daderot | CC0 |
| [tokyo-minowabashi](https://commons.wikimedia.org/wiki/File:Minowabashi_Station_-01.jpg) | Aimaimyi | CC BY-SA 3.0 |
| [tokyo-suehirotei](https://commons.wikimedia.org/wiki/File:Shinjuku_Suehirotei-1.jpg) | 江戸村のとくぞう | CC BY-SA 4.0 |

## Maps

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL 1.0. Tiles from `tile.openstreetmap.org`, under its [usage policy](https://operations.osmfoundation.org/policies/tiles/). The credit is on every map. *Open in Google Maps* is a plain link: no Google code or key is in the app.

## Places

The feed names real places and businesses, with no affiliation and no endorsement. Each entry in `shared/feed/` links the page it was checked on. The café in the *Sponsored* post is invented.

## Libraries in the app

Licences as declared in each package's `package.json`.

| Package | Version | Licence |
|---|---|---|
| @fontsource-variable/figtree | 5.3.1 | OFL-1.1 |
| @fontsource-variable/gabarito | 5.3.1 | OFL-1.1 |
| convex | 1.52.0 | Apache-2.0 |
| jsqr | 1.4.0 | Apache-2.0 |
| leaflet | 1.9.4 | BSD-2-Clause |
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
| @types/leaflet | 1.9.23 | MIT |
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
