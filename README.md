# Meet Your Local

*Working title.* **Universities assign you a buddy. We let you choose each other.**

Built for Cosmo Hacks 2026, **College+** division.

The app is not online yet. To try it now, run it on your computer (below) and press **Try the demo**.

![Four screens of the demo: the first page, choosing a person, choosing a mission, the city passport](docs/screenshot.png)

## The problem, and who it is for

You move to a new city to study and you know nobody. Buddy programmes assign you someone through a form. Here you choose, and you are chosen back.

- **New here:** a student arriving or just arrived, looking for someone to live the city with.
- **Local:** any student who knows the city and wants to meet people. No exchange experience needed.

The app is for adults (18+). It is for meeting local people, not for dating.

## What works

- Profile in four steps, with photos resized and stripped of location data on the phone.
- Swipe on people; a match only when both say yes. Filters that work both ways: women, men, non-binary people or everyone.
- Each of you swipes the same eight missions: the first one you both like is the plan. At most three open at once. Chat opens once a mission is chosen.
- A mission counts when both confirm: a stamp for the newcomer, one more person shown around for the Local.
- Compliments, a private mission photo shared only if both agree, a shareable passport picture.
- Block, report, unmatch, pause, delete everything.
- Milan, Madrid, Copenhagen, Paris, Berlin and Lisbon, each with its own colour, stamps and missions: 25 missions work anywhere, 7 more exist only in each city.
- A demo with 132 made-up people, 22 per city, clearly labelled.
- No dead ends: when the cards run out you can widen the filters, look again at who you skipped, invite a friend or try the demo.

Checked with automated tests in a desktop browser emulating a phone. **Not yet tried on real phones.**

## Try it

**Alone:** open the app, press *Try the demo*, pick a city, choose *New here* or *Local*. Say yes to a couple of people, pick a mission, chat, press *Done!*. The other person is a character that answers by itself.

**With two phones:** in the demo, tap the *Demo* bar at the top, then *Bring a second phone*, and scan the code with the other phone. The two phones need to reach the same server, so this needs a deployed copy (or two browser windows on one computer).

## Run it

You need Node 22 or newer. No account is needed: the database runs on your computer.

```bash
npm install
```

```bash
npm run dev
```

The app is at `http://localhost:5173`. To check it:

```bash
npm run check
```

For the browser tests, stop `npm run dev` first. The first time, also run `npx playwright install chromium`. The tests **erase the local database**.

```bash
npm run e2e
```

## The people and the photos in the demo

**Everyone in the demo is invented.** Names, cities and sentences are ours, and no picture shows a real person. **The photos are generated with AI**; until they are, the app shows drawings made by our own script. Each photo comes from a prompt that matches the profile, in [docs/IMAGES.json](docs/IMAGES.json).

To add or replace photos:

1. Generate them from the prompts in `docs/IMAGES.json` and save them in `photos-inbox/` with the name in `file` (for example `milan-giulia.png`). PNG, JPG and WebP all work.
2. Run the script. It crops, compresses to WebP and puts them in the app. Photos you do not have yet keep their drawing.

```bash
npm run photos
```

## How it is built

React and Vite on the phone, Convex for database and server functions.

```
Phone (React)                             Convex (server + database)
┌───────────────────────────┐             ┌────────────────────────────────────┐
│ screens/  components/     │   queries   │ public functions                   │
│ lib/session: the key      │◄───────────►│  1. find who you are from the key  │
│ useQuery    = live data   │  mutations  │  2. check the rules                │
│ useMutation = actions     │────────────►│  3. call convex/model/             │
└───────────────────────────┘             │ demo bots and crons use the same   │
                                          └────────────────────────────────────┘
                 shared/ : pure rules, limits and texts used by both
```

A longer explanation, in Italian: [docs/HOW_IT_WORKS.md](docs/HOW_IT_WORKS.md).

## Rules enforced by the server

| Rule | Test |
|---|---|
| Nobody reads or changes what is not theirs | [hostile.test.ts](convex/hostile.test.ts) |
| Nothing reveals your other matches or missions | [privacy.test.ts](convex/privacy.test.ts) |
| Both yes make exactly one match; 15 yes a day | [discover.test.ts](convex/discover.test.ts) |
| At most three open missions, even with simultaneous requests | [rounds.test.ts](convex/rounds.test.ts), [concurrency.spec.ts](tests/e2e/concurrency.spec.ts) |
| A stamp needs both confirmations | [completion.test.ts](convex/completion.test.ts) |
| Block hides both; three reports hide a profile | [safety.test.ts](convex/safety.test.ts) |
| Matches and missions expire | [cleanup.test.ts](convex/cleanup.test.ts) |
| Delete removes everything | [deletion.test.ts](convex/deletion.test.ts) |

## Known limits

- No verification of student status, age or identity.
- Moderation is by hand.
- A profile is tied to the device and browser: clearing its data loses it.
- At most 200 candidates are considered per city.
- Expiry is checked every 15 minutes.
- If many new people upload a photo in the same second, some may have to retry.
- Addresses, opening days and prices of the missions were written from general knowledge and not checked on the spot.

## Use of AI

Claude Code helped with research, brainstorming and writing the product definition, and then wrote the code, the tests and these documents following the roadmap in [docs/ROADMAP.md](docs/ROADMAP.md). What checks it: type checks, lint, unit and server tests, and browser tests, including screenshots looked at during development. The demo people are invented with it, and their photos are generated with AI. Trials by people are still to be done.

## Credits

See [docs/CREDITS.md](docs/CREDITS.md).
