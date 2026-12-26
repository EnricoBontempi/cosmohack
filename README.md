# Meet Your Local

*Working title.* **Universities assign you a buddy. We let you choose each other.**

Built for Cosmo Hacks 2026, **College+** division.

The app is not online yet. To try it now, run it on your computer (below) and press **Try the demo**.

![Five screens of the demo: the city feed, choosing a person, the Local walking to the meeting point, the QR code, the city passport](docs/screenshot.png)

## The problem, and who it is for

You move to a new city to study and you know nobody. Buddy programmes assign you someone through a form. Here you choose, and you are chosen back.

- **New here:** anyone who moves to a city to study, for a semester or for good, looking for someone to live it with.
- **Local:** any student who knows the city and wants to meet people. Nothing else needed.

The app is for adults (18+). It is for meeting local people, not for dating.

## The loop

See something in the city feed → save it → find a Local → choose the mission together → agree when and where → watch each other arrive → scan the QR → both get the stamp.

## What works

- Profile in four steps, with photos resized and stripped of location data on the phone.
- Swipe on people; a match only when both say yes. Filters that work both ways: women, men, non-binary people or everyone.
- Each of you swipes the same eight missions: the first one you both like is the plan. At most three open at once. Chat opens once a mission is chosen.
- **City feed:** one real place per screen, with its source. *Do this with a Local* saves its mission, and the mission opens your next deck.
- **Appointment:** one of you suggests a day, a time and a place, the other accepts or changes it. Times are always the city's own.
- **Live map:** from 15 minutes before to 15 minutes after, each of you can choose to show where you are. The server holds one position per person, overwrites it, and deletes it when you stop, close the map or the window ends.
- **The stamp needs a meeting:** one phone shows a QR, the other scans it. The code comes from the server, lasts 60 seconds and works once. If the camera won't work, read out the six characters. The newcomer gets the stamp, the Local one more person shown around.
- **Map** of the places and of your stamps, with *Open in Google Maps*. OpenStreetMap tiles: no key, no account.
- Compliments, a private mission photo shared only if both agree, a shareable passport picture.
- Block, report, unmatch, pause, delete everything.
- Milan, Madrid, Copenhagen, Paris, Berlin, Lisbon, New York, Tokyo, Bangkok and Mumbai, each with its own colour, stamps and missions: 25 missions work anywhere, 7 more exist only in each city.
- A demo with 220 made-up people, 22 per city, clearly labelled.
- No dead ends: when the cards run out you can widen the filters, look again at who you skipped, invite a friend or try the demo.

Checked with automated tests in a desktop browser emulating a phone. **Not yet tried on real phones**, camera and location included.

## Housing (UniLife)

*Meet Your Local* and *Housing* are the two sections of **UniLife**. Housing is for Milan only.

**With a real profile** it shows real homes from two independent sources, [milanolocare](https://www.milanolocare.it) (a letting agency) and [Milan Housing](https://milanhousing.it) (student rooms): price, area, costs, conditions, up to five photos of that home, and a link to the original page. Our server reads them every eight hours; scrolling never does. The photos are loaded from the source and never copied. What a source doesn't say is shown as *Not provided*.

The sources are off until you switch them on. With `npm run dev` running, in another terminal:

```bash
npx convex run housingSync:enable '{"source":"milanolocare"}'
```

```bash
npx convex run housingSync:enable '{"source":"milanhousing"}'
```

Within a minute, create a profile in Milan and open **Housing**. How the sources were chosen, their limits and how to switch one off: [docs/HOUSING_SOURCES.md](docs/HOUSING_SOURCES.md) (in Italian). Neither source has given written permission yet: ask before a public launch.

**In the demo** every listing is made up and says so: *Try the demo*, Milan, then **Housing** at the top. The two never mix. When a real source fails, a real profile sees a notice or *Listings unavailable*, never a sample.

In both: filter by type, area and rent (the rent alone, without extras), save, see straight-line distances to the places you choose, and compare two or three homes.

## What is simulated

| What | How it is simulated | Where the app says it |
|---|---|---|
| The housing listings in the demo | Invented homes, prices and positions | *Sample listing* on each, and the *Demo: simulated listings* bar |
| The people in the demo | Invented characters that answer by themselves | The *Demo: simulated people* bar |
| Their walk to the meeting point | Made-up steps towards the place. Your own location is not used | On the live map |
| Their scan of your QR | The character "scans" after a few seconds. The code and the server's check are the real ones | Under the QR |
| *Demo: skip to 10 min before* | Moves the appointment, so nobody waits for tomorrow | On the button |
| **Student check, everywhere, not only in the demo** | You pick a screenshot and get the badge. **Nobody checks it.** The picture is not uploaded and not saved: the server only learns that you did it | In the sheet, and the badge reads *Student (simulated)* |
| The *Sponsored* post | An invented café, to show how the app could earn: always labelled, never among people, and it still leads to a mission | *Sponsored · invented example* |

Between two real people nothing else is simulated: the QR, the appointment and the live map are the real thing.

## Try it

**Alone:** open the app, press *Try the demo*, pick a city, choose *New here* or *Local*. Say yes to a couple of people, pick a mission, then *Pick a time*. When the other person agrees, press *Demo: skip to 10 min before*, watch them arrive, then *We're together*. The other person is a character that answers by itself.

**With two phones:** in the demo, tap the *Demo* bar at the top, then *Bring a second phone*, and scan the code with the other phone. The two phones need to reach the same server, so this needs a deployed copy (or two browser windows on one computer). Phones give the camera and the location only to pages served over HTTPS.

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

**Everyone in the demo is invented.** Names and sentences are ours, and no picture shows a real person. **The photos are generated with AI**; until they are, the app shows drawings made by our own script. Each photo comes from a prompt that matches the profile, in [docs/IMAGES.json](docs/IMAGES.json).

To add or replace photos:

1. Generate them from the prompts in `docs/IMAGES.json` and save them in `photos-inbox/` with the name in `file` (for example `milan-giulia.png`). PNG, JPG and WebP all work.
2. Run the script. It crops, compresses to WebP and puts them in the app. Photos you do not have yet keep their drawing.

```bash
npm run photos
```

`scripts/generate-photos.py A` or `B` makes the missing ones of one half. Each picture's half is written in `docs/IMAGES.json` and never changes when new pictures are added. A picture is missing while its file is still one of our drawings (`scripts/placeholders.json` holds their fingerprints).

## The places in the feed

The places and the posts are about **real places, looked up on the web on 25 December 2026**. Every one keeps the page it was checked on, in [shared/feed/](shared/feed/), and the app links it. We left out prices, days and times the source did not state. Places close and move: check before going. **The pictures in the feed are generic illustrations of the theme, never of the place**, and the app says so on each post.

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
| A stamp needs a fresh code from the other phone, once | [meeting.test.ts](convex/meeting.test.ts), [completion.test.ts](convex/completion.test.ts) |
| Only the two people see the appointment and the positions, only in the window | [meeting.test.ts](convex/meeting.test.ts) |
| Block hides both; three reports hide a profile | [safety.test.ts](convex/safety.test.ts) |
| Matches and missions expire | [cleanup.test.ts](convex/cleanup.test.ts) |
| Delete removes everything | [deletion.test.ts](convex/deletion.test.ts) |

## Known limits

- No verification of student status, age or identity: the student badge is simulated.
- The QR proves that the code went from one phone to the other within a minute, not that two people stood together: a screenshot sent quickly would work.
- A web page shares your location only while it is open on the screen.
- The map needs the network and OpenStreetMap's public tiles, which are fine for a demo and not for heavy traffic.
- Moderation is by hand.
- A profile is tied to the device and browser: clearing its data loses it.
- At most 200 candidates are considered per city.
- Expiry is checked every 15 minutes.
- Real housing listings come from two operators, not from the whole city, and can be up to eight hours old. If a source is down, up to a day.
- If many new people upload a photo in the same second, some may have to retry.
- Nobody visited the places in the feed. The general missions were written from general knowledge.

## Use of AI

Claude Code helped with research, brainstorming and writing the product definition, and then wrote the code, the tests and these documents following the roadmaps in [docs/](docs/). It also looked up the places in the feed. What checks it: type checks, lint, unit and server tests, and browser tests, including screenshots looked at during development. The demo people are invented with it, and their photos are generated with AI. Trials by people are still to be done.

## Credits

See [docs/CREDITS.md](docs/CREDITS.md).
