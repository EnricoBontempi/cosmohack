# UniLife

**New city? Find your home. Find your people.**

UniLife helps students settle in a new city. It has four sections:

- **Housing:** scroll rooms and flats in Milan, see real costs and distances, save, compare, and open the original listing. No profile needed.
- **Meet Your Local:** choose a Local, pick something to do together, meet, and collect the stamp. *Universities assign you a buddy. We let you choose each other.*
- **Plans:** scroll things to do in your city, see who is going and how many spots are left, join and talk in the group chat, or start a plan of your own.
- **UniMarket:** who leaves passes things on to who arrives. Scroll what people in your city sell or give away, filter, write to the seller, or publish your own.

Built for Cosmo Hacks 2026, **College+** division.

UniLife is not online yet. To try it now, run it on your computer (below) and press **Try sample homes** or **Try the demo**. What is missing to publish it: [docs/DEPLOY.md](docs/DEPLOY.md) (in Italian).

![UniLife on a phone: the first page, the homes, the page of a home, choosing a person, the city passport](docs/screenshot.png)

## The problem, and who it is for

You move to a new city to study and you know nobody. Buddy programmes assign you someone through a form. Here you choose, and you are chosen back.

- **New here:** anyone who moves to a city to study, for a semester or for good, looking for someone to live it with.
- **Local:** any student who knows the city and wants to meet people. Nothing else needed.

The app is for adults (18+). It is for meeting local people, not for dating.

## Meet Your Local: the loop

See something in the city feed → save it → find a Local → choose the mission together → agree when and where → watch each other arrive → scan the QR → both get the stamp.

### What works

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

## Housing

Milan only, for now. It opens without a profile: the browser gets a random key, and the homes you save belong to it. Create a profile later and they stay. If your university is in Milan, distances start from there.

- **Homes:** big photos you can swipe or open full screen, rent and known costs, area, availability, and limits such as *For women only*. A picture whose shape doesn't fit is shown whole, never cut or stretched.
- **Filters** by type, rent, area and distance from up to three places. They stay while the tab is open, and so does your place in the list.
- **The page of a home:** every cost, what the source doesn't say (*Not provided*), distances, when it was last checked, and the link to the original. It has its own address.
- **Saved** and **Compare:** two or three homes side by side, with the differences in evidence.

**Real homes** come from two independent sources, [milanolocare](https://www.milanolocare.it) (a letting agency) and [Milan Housing](https://milanhousing.it) (student rooms). Our server reads them every eight hours; scrolling never does. Photos are loaded from the source and never copied.

**The real sources are off until somebody switches them on**, and the app says so. Neither has given written permission yet: don't switch them on in public before asking. On your own computer, with `npm run dev` running, in another terminal:

```bash
npx convex run housingSync:enable '{"source":"milanolocare"}'
```

```bash
npx convex run housingSync:enable '{"source":"milanhousing"}'
```

Within a minute, open the app and press **Browse homes**. How the sources were chosen, their limits and how to switch one off: [docs/HOUSING_SOURCES.md](docs/HOUSING_SOURCES.md) (in Italian).

**Sample homes** are made up, drawn instead of photographed, and labelled one by one. The two never mix. When a real source fails you see a notice, never a sample.

## Plans

A third section, for groups of three to eight.

- **Feed:** one plan per screen, with its picture, day, time, place and spots left.
- **The page of a plan:** who organises it and who is going, with their profiles. No yes and no, no prompts.
- **Join** and you are in the group chat at once. Leave and your spot opens up. The organiser can remove somebody or cancel.
- **Create:** title, description, optional photo, place, day and time in the city's own clock, number of people; a preview, then publish.
- **Demo:** 100 made-up plans, ten per city, already partly full. A plan you create fills up in less than a minute with simulated people, and the app says they are simulated. Between real people nothing is simulated.

**The 100 pictures of the catalogue are still placeholders.** The plans, their prompts and the import step are ready; the pictures have to be generated and put in `photos-inbox/`, then `npm run photos`. `npm run photos:missing` lists what is missing.

## UniMarket

A fourth section, for the things you can't take with you: books, a desk lamp, a whole kitchen kit.

- **Feed:** one listing per screen, with photo, price or *Free*, zone and pick-up days. Filters by category and price, one tap for gifts.
- **The page of a listing:** up to five photos, condition, what is in the kit, the seller's profile and their other listings.
- **Message the seller:** one private chat per buyer and listing, with suggested questions. A new price, title or state is written into the chat.
- **Sell or give away:** photos from the phone, a preview, then publish. Edit later, mark as reserved or sold, renew, remove.
- **No payments and no delivery.** You meet and pick it up; the app asks you to meet in public.

The limits: 10 listings online at a time, 5 photos each, 20 new chats a day. A listing lasts 30 days unless renewed. A chat stays open 7 days after a sale, and 30 days after that the listing is deleted. Three reports from different people hide a listing.

**The pictures of the 100 sample listings are still drawings.** The prompts for the final ones are in [docs/IMAGES.json](docs/IMAGES.json); `npm run photos:missing:market` lists what is missing.

## What is simulated

| What | How it is simulated | Where the app says it |
|---|---|---|
| The housing listings in the demo | Invented homes, prices and positions | *Sample listing* on each, and the *Demo: simulated listings* bar |
| The people in the demo | Invented characters that answer by themselves | The *Demo: simulated people* bar |
| Their walk to the meeting point | Made-up steps towards the place. Your own location is not used | On the live map |
| Their scan of your QR | The character "scans" after a few seconds. The code and the server's check are the real ones | Under the QR |
| *Demo: skip to 10 min before* | Moves the appointment, so nobody waits for tomorrow | On the button |
| **Student check, everywhere, not only in the demo** | You pick a screenshot and get the badge. **Nobody checks it.** The picture is not uploaded and not saved: the server only learns that you did it | In the sheet, and the badge reads *Student (simulated)* |
| Plans in the demo, and the people in them | 100 invented plans; characters join and write fixed sentences on a timer. They do not read your messages | In the group chat, on the page of a plan and in the *Demo* bar |
| UniMarket in the demo: 100 listings, their sellers, and the buyers | Invented listings. Sellers answer with fixed sentences taken from the listing. When you publish, three characters ask about it within a minute. No character buys, reserves or sells anything | *Sample listing* on each, *Simulated person* in the chat and on the seller's page, and the *Demo* bar |
| The *Sponsored* post | An invented café, to show how the app could earn: always labelled, never among people, and it still leads to a mission | *Sponsored · invented example* |

Between two real people nothing else is simulated: the QR, the appointment and the live map are the real thing.

## Try it

**Housing:** press *Try sample homes*. Save two, open *Saved*, tick *Compare this home* on both, then *Compare*.

**Plans:** press *Try Plans*, pick a city, scroll, open a plan and *Join*. Then *Create* one and watch the group fill up.

**UniMarket:** press *Try UniMarket*, pick a city, scroll, open a listing and *Message seller*. Then *Sell* something: three people write within a minute.

**Meet Your Local, alone:** press *Try the demo*, pick a city, choose *New here* or *Local*. Say yes to a couple of people, pick a mission, then *Pick a time*. When the other person agrees, press *Demo: skip to 10 min before*, watch them arrive, then *We're together*. The other person is a character that answers by itself.

**Meet Your Local, with two phones:** in the demo, tap the *Demo* bar at the top, then *Bring a second phone*, and scan the code with the other phone. The two phones need to reach the same server, so this needs a deployed copy (or two browser windows on one computer). Phones give the camera and the location only to pages served over HTTPS.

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

To try the version that goes online, with the same security rules, keep `npm run dev` running and in another terminal:

```bash
npm run build && npm run preview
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
| Saved homes belong to one key, and only that key can read or forget them | [housing.test.ts](convex/housing.test.ts), [hostile.test.ts](convex/hostile.test.ts) |
| A group never has more people than its size, also when two join at once | [plans.test.ts](convex/plans.test.ts), [plans.spec.ts](tests/e2e/plans.spec.ts) |
| Only the members read the group chat | [plans.test.ts](convex/plans.test.ts), [hostile.test.ts](convex/hostile.test.ts) |
| A block separates the two inside a group too | [plansSafety.test.ts](convex/plansSafety.test.ts) |
| Only the seller changes a listing; only the buyer and the seller read their chat | [market.test.ts](convex/market.test.ts), [marketChats.test.ts](convex/marketChats.test.ts), [hostile.test.ts](convex/hostile.test.ts) |
| One chat per buyer and listing; a sale and a first message at once never contradict each other | [marketChats.test.ts](convex/marketChats.test.ts), [market.spec.ts](tests/e2e/market.spec.ts) |
| A block, three reports or a deleted account hide listings and chats; old ones are deleted | [marketSafety.test.ts](convex/marketSafety.test.ts) |
| Delete removes everything | [deletion.test.ts](convex/deletion.test.ts) |

## Known limits

- No verification of student status, age or identity: the student badge is simulated.
- The QR proves that the code went from one phone to the other within a minute, not that two people stood together: a screenshot sent quickly would work.
- A web page shares your location only while it is open on the screen.
- The map needs the network and OpenStreetMap's public tiles, which are fine for a demo and not for heavy traffic.
- Moderation is by hand.
- A profile and the saved homes are tied to the device and browser: clearing its data loses them.
- At most 200 candidates are considered per city.
- Expiry is checked every 15 minutes.
- Real housing listings come from two operators, not from the whole city, and can be up to eight hours old. If a source is down, up to a day.
- If many new people upload a photo in the same second, some may have to retry.
- Plans: at most 50 in the feed of a city, no search or filters, no notifications. A chat closes 24 hours after the start and the plan is deleted after 7 days.
- UniMarket: the 150 newest listings of a city are shown, filtered on the phone. No search, no saved listings, no notifications, no ratings. Nobody checks what is sold before it is online.
- Photos of listings have only been uploaded to a local server: not yet to the cloud, and not over a slow mobile network.
- Nobody visited the places in the feed. The general missions were written from general knowledge.

## Use of AI

Claude Code helped with research, brainstorming and writing the product definition, and then wrote the code, the tests and these documents following the roadmaps in [docs/](docs/). It also looked up the places in the feed. What checks it: type checks, lint, unit and server tests, and browser tests, including screenshots looked at during development. The demo people are invented with it, and their photos are generated with AI. Trials by people are still to be done.

## Credits

See [docs/CREDITS.md](docs/CREDITS.md).
