import type { CityId, Topic } from "./catalog";

type MissionData = {
  key: string;
  /** Only in this city. Without it, the mission works everywhere. */
  city?: CityId;
  topic: Topic;
  title: string;
  /** What you actually do, in one or two short sentences. */
  how: string;
  time: string;
  cost: "Free" | "€" | "€€";
  stamp: string;
  icon: string;
  /** False when it is not in a public place: then it cannot be a couple's first mission. */
  firstAllowed?: false;
};

const ALL = [
  // Anywhere
  { key: "sandwich", topic: "food", title: "Eat the sandwich locals argue about", how: "Ask three people for the best one. Go where two of them agree.", time: "1 h", cost: "€", stamp: "SANDWICH", icon: "Sandwich" },
  { key: "coffee", topic: "food", title: "Order coffee without looking like a tourist", how: "The Local orders first. You copy everything, including the face.", time: "30 min", cost: "€", stamp: "COFFEE", icon: "Coffee" },
  { key: "pizza", topic: "food", title: "Find the best pizza near campus", how: "Two places, one slice each. Vote on the walk back.", time: "1 h", cost: "€", stamp: "PIZZA JURY", icon: "Pizza" },
  { key: "street-market", topic: "food", title: "Make lunch out of a street market", how: "Buy three things you can't name. Find a bench. Eat them.", time: "2 h", cost: "€", stamp: "MARKET DAY", icon: "ShoppingBasket" },
  { key: "shared-kitchen", topic: "food", title: "Cook a dish from each other's home", how: "One shared kitchen, two recipes, zero measuring cups.", time: "3 h", cost: "€", stamp: "TWO DISHES", icon: "CookingPot", firstAllowed: false },
  { key: "sim-card", topic: "bureaucracy", title: "Get a SIM card without being ripped off", how: "Compare three offers together. The Local reads the small print.", time: "1 h", cost: "€", stamp: "SIM CARD", icon: "Smartphone" },
  { key: "public-office", topic: "bureaucracy", title: "Survive one public office together", how: "Bring every document you own. Ice cream when you get out.", time: "2 h", cost: "Free", stamp: "SURVIVED", icon: "Landmark" },
  { key: "transport-pass", topic: "bureaucracy", title: "Buy the right transport pass", how: "There's a student price. Find it, then ride somewhere new.", time: "1 h", cost: "€€", stamp: "RIGHT PASS", icon: "TramFront" },
  { key: "flat-ads", topic: "housing", title: "Decode five room ads over coffee", how: "Bring five listings. The Local says which one is a scam and why.", time: "1 h", cost: "€", stamp: "ROOM RADAR", icon: "KeyRound" },
  { key: "second-hand", topic: "housing", title: "Find one great second-hand thing for your room", how: "One shop, one hour. The other person has to approve it.", time: "1 h", cost: "€", stamp: "GOOD FIND", icon: "Lamp" },
  { key: "study-spot", topic: "study", title: "Find a study spot that isn't the library", how: "It needs a plug, quiet and good coffee. Study there for one hour.", time: "2 h", cost: "€", stamp: "NOT LIBRARY", icon: "Library" },
  { key: "other-campus", topic: "study", title: "Sneak a look at someone else's campus", how: "Visit a university that isn't yours. Rate its canteen.", time: "2 h", cost: "€", stamp: "OTHER CAMPUS", icon: "GraduationCap" },
  { key: "play-badly", topic: "sport", title: "Play something badly together", how: "Padel, ping-pong, bowling. You both have to be bad at it.", time: "1 h", cost: "€", stamp: "PLAYED BADLY", icon: "Volleyball" },
  { key: "slow-run", topic: "sport", title: "Run very slowly, then have breakfast", how: "If you can't chat, you're going too fast.", time: "1 h", cost: "€", stamp: "SLOW RUN", icon: "Footprints" },
  { key: "free-view", topic: "hidden", title: "Find the best view that's free", how: "No tickets, no rooftop bars. Be there for sunset.", time: "1 h", cost: "Free", stamp: "FREE VIEW", icon: "Mountain" },
  { key: "zero-tourists", topic: "hidden", title: "Go somewhere with zero tourists", how: "The Local picks the area. If you hear a tour guide, move on.", time: "2 h", cost: "Free", stamp: "NO TOURISTS", icon: "EyeOff" },
  { key: "get-lost", topic: "hidden", title: "Get lost for one hour, no maps", how: "Phones away. Take turns choosing left or right.", time: "1 h", cost: "Free", stamp: "GOT LOST", icon: "Compass" },
  { key: "last-stop", topic: "hidden", title: "Ride a line to the very last stop", how: "Get off, look around, find one thing worth the trip.", time: "2 h", cost: "€", stamp: "LAST STOP", icon: "TrainFront" },
  { key: "free-museum", topic: "hidden", title: "Get into a museum for free", how: "Find a free day or a student deal. Invent the story of one painting.", time: "2 h", cost: "Free", stamp: "ART FOR FREE", icon: "Palette" },
  { key: "five-words", topic: "language", title: "Learn five words your professor won't teach you", how: "Then use all five on a real person before you go home.", time: "1 h", cost: "Free", stamp: "FIVE WORDS", icon: "MessageCircle" },
  { key: "order-local", topic: "language", title: "Order everything in the local language", how: "No English until the bill. Pointing is allowed twice.", time: "1 h", cost: "€", stamp: "NO ENGLISH", icon: "Megaphone" },
  { key: "loud-bar", topic: "nightlife", title: "Watch a match in the loudest bar", how: "Pick a team at the door. Celebrate like you've supported it since birth.", time: "2 h", cost: "€", stamp: "LOUD BAR", icon: "Beer" },
  { key: "student-night", topic: "nightlife", title: "Do the student night everyone talks about", how: "Go early, leave when the good song ends, eat something on the way.", time: "4 h", cost: "€€", stamp: "THAT NIGHT", icon: "PartyPopper" },
  { key: "live-music", topic: "nightlife", title: "See a band nobody has heard of", how: "Smallest venue you can find. Stay for at least three songs.", time: "2 h", cost: "€", stamp: "FRONT ROW", icon: "Guitar" },
  { key: "board-games", topic: "nightlife", title: "Lose at board games in a café", how: "Loser picks the next mission.", time: "2 h", cost: "€", stamp: "SORE LOSER", icon: "Dices" },

  // Milan
  { key: "milan-panzerotto", city: "milan", topic: "food", title: "Eat a panzerotto by the Duomo", how: "Join the queue in the side street. Eat it standing, burn your tongue.", time: "30 min", cost: "€", stamp: "PANZEROTTO", icon: "Flame" },
  { key: "milan-aperitivo", city: "milan", topic: "nightlife", title: "Do aperitivo on the Navigli", how: "One drink, snacks included, feet by the canal at sunset.", time: "2 h", cost: "€€", stamp: "APERITIVO", icon: "Martini" },
  { key: "milan-tram", city: "milan", topic: "hidden", title: "Cross the city on a 1928 tram", how: "Wooden benches, no plan. Get off where it looks good.", time: "1 h", cost: "€", stamp: "OLD TRAM", icon: "TramFront" },
  { key: "milan-monumentale", city: "milan", topic: "hidden", title: "Walk the Monumentale like a museum", how: "A cemetery full of giant sculptures, and almost nobody there.", time: "1 h", cost: "Free", stamp: "MONUMENTALE", icon: "Landmark" },
  { key: "milan-calcetto", city: "milan", topic: "sport", title: "Get into a game of calcetto", how: "Five against five, always one player short. That's you two.", time: "1 h", cost: "€", stamp: "CALCETTO", icon: "Goal" },
  { key: "milan-braidense", city: "milan", topic: "study", title: "Study under Brera's old shelves", how: "The Braidense library is inside the art gallery's palace. Whisper.", time: "2 h", cost: "Free", stamp: "BRERA", icon: "BookOpen" },
  { key: "milan-dialect", city: "milan", topic: "language", title: "Get someone's nonna to teach you Milanese", how: "A market stall works too. One word in dialect earns the stamp.", time: "1 h", cost: "Free", stamp: "OH BEJ", icon: "MessageCircle" },

  // Madrid
  { key: "madrid-calamares", city: "madrid", topic: "food", title: "Eat a calamari sandwich by Plaza Mayor", how: "In a city with no sea. Ask your Local to explain.", time: "30 min", cost: "€", stamp: "CALAMARES", icon: "Sandwich" },
  { key: "madrid-latina", city: "madrid", topic: "food", title: "Do a tapas crawl in La Latina", how: "Three bars, one thing in each, nobody sits down.", time: "2 h", cost: "€€", stamp: "LA LATINA", icon: "UtensilsCrossed" },
  { key: "madrid-rastro", city: "madrid", topic: "housing", title: "Haggle at El Rastro on a Sunday", how: "Get one thing for your room. Offer half, meet in the middle.", time: "2 h", cost: "€", stamp: "EL RASTRO", icon: "Tag" },
  { key: "madrid-retiro", city: "madrid", topic: "sport", title: "Row a boat badly in El Retiro", how: "Twenty minutes of going in circles in front of everybody.", time: "1 h", cost: "€", stamp: "SHIPWRECK", icon: "Sailboat" },
  { key: "madrid-debod", city: "madrid", topic: "hidden", title: "Watch the sunset by an Egyptian temple", how: "The Temple of Debod is real. So is the crowd that claps.", time: "1 h", cost: "Free", stamp: "DEBOD", icon: "Sunset" },
  { key: "madrid-churros", city: "madrid", topic: "nightlife", title: "Have churros after midnight", how: "Chocolate thick enough to hold the churro up. Then go home.", time: "1 h", cost: "€", stamp: "3 AM CHURROS", icon: "Moon" },
  { key: "madrid-prado", city: "madrid", topic: "study", title: "Do the Prado in its free hours", how: "Get in for the free evening slot. Three paintings each, then out.", time: "2 h", cost: "Free", stamp: "EL PRADO", icon: "Palette" },

  // Copenhagen
  { key: "copenhagen-swim", city: "copenhagen", topic: "sport", title: "Jump into the harbour", how: "The public baths at Islands Brygge. Winter counts double.", time: "1 h", cost: "Free", stamp: "JUMPED IN", icon: "Waves" },
  { key: "copenhagen-bike", city: "copenhagen", topic: "sport", title: "Survive the bike rush hour", how: "Learn the hand signals, then cross Queen Louise's Bridge at five.", time: "1 h", cost: "€", stamp: "BIKE LANE", icon: "Bike" },
  { key: "copenhagen-smorrebrod", city: "copenhagen", topic: "food", title: "Eat smørrebrød in the right order", how: "Herring first. There are rules, and someone will tell you.", time: "1 h", cost: "€€", stamp: "SMØRREBRØD", icon: "Fish" },
  { key: "copenhagen-assistens", city: "copenhagen", topic: "hidden", title: "Have a picnic in a cemetery", how: "In Assistens, locals sunbathe near Hans Christian Andersen. Respectfully.", time: "1 h", cost: "€", stamp: "ASSISTENS", icon: "Trees" },
  { key: "copenhagen-diamond", city: "copenhagen", topic: "study", title: "Study inside the Black Diamond", how: "The Royal Library, on the water. Best procrastination view in town.", time: "2 h", cost: "Free", stamp: "DIAMOND", icon: "BookOpen" },
  { key: "copenhagen-cpr", city: "copenhagen", topic: "bureaucracy", title: "Sort out your CPR number", how: "Without it you barely exist. Go together, celebrate with a bun.", time: "2 h", cost: "Free", stamp: "I EXIST", icon: "IdCard" },
  { key: "copenhagen-rodgrod", city: "copenhagen", topic: "language", title: "Say “rødgrød med fløde” to a stranger", how: "Practise on the way. It counts when they understand you.", time: "30 min", cost: "Free", stamp: "RØDGRØD", icon: "Megaphone" },

  // Paris
  { key: "paris-baguette", city: "paris", topic: "food", title: "Eat the end of the baguette on the way home", how: "Two bakeries, two warm baguettes. Pick a side.", time: "30 min", cost: "€", stamp: "LE CROÛTON", icon: "Croissant" },
  { key: "paris-canal", city: "paris", topic: "nightlife", title: "Picnic on the Canal Saint-Martin", how: "Cheese, something to drink, and the friends of whoever sits next to you.", time: "2 h", cost: "€", stamp: "LE CANAL", icon: "Wine" },
  { key: "paris-ceinture", city: "paris", topic: "hidden", title: "Walk on an abandoned railway", how: "Parts of the Petite Ceinture are open. Trees grow on the tracks.", time: "1 h", cost: "Free", stamp: "OLD TRACKS", icon: "TrainTrack" },
  { key: "paris-cinema", city: "paris", topic: "language", title: "See an old film in the Latin Quarter", how: "Tiny cinema, student price. Explain the plot to each other after.", time: "3 h", cost: "€", stamp: "LE CINÉMA", icon: "Clapperboard" },
  { key: "paris-petanque", city: "paris", topic: "sport", title: "Play pétanque with strangers", how: "Find a gravel square and ask to join. Somebody's uncle will coach you.", time: "1 h", cost: "Free", stamp: "PÉTANQUE", icon: "CircleDot" },
  { key: "paris-caf", city: "paris", topic: "housing", title: "Tackle the CAF housing form", how: "Check together if you can get help with your rent. Bring biscuits.", time: "2 h", cost: "Free", stamp: "LA CAF", icon: "FileText" },
  { key: "paris-genevieve", city: "paris", topic: "study", title: "Get a seat at Sainte-Geneviève", how: "The reading room with the iron arches. Register, queue, look clever.", time: "2 h", cost: "Free", stamp: "GENEVIÈVE", icon: "BookOpen" },

  // Berlin
  { key: "berlin-doner", city: "berlin", topic: "food", title: "Settle the best döner debate", how: "Your Local has an opinion. Try it, then try the rival's.", time: "1 h", cost: "€", stamp: "DÖNER", icon: "Drumstick" },
  { key: "berlin-tempelhof", city: "berlin", topic: "sport", title: "Cycle down an airport runway", how: "Tempelhofer Feld is a closed airport. Skates and kites also work.", time: "2 h", cost: "Free", stamp: "TAKE-OFF", icon: "Bike" },
  { key: "berlin-anmeldung", city: "berlin", topic: "bureaucracy", title: "Survive the Anmeldung", how: "Refresh the appointment page together. Bring the landlord's form.", time: "2 h", cost: "Free", stamp: "ANGEMELDET", icon: "Stamp" },
  { key: "berlin-spati", city: "berlin", topic: "nightlife", title: "Spend an evening outside a Späti", how: "Buy a drink at the corner shop. The bench is the bar.", time: "2 h", cost: "€", stamp: "SPÄTI", icon: "Store" },
  { key: "berlin-drachenberg", city: "berlin", topic: "hidden", title: "Watch the sun go down from Drachenberg", how: "Climb the stairs, bring a kite if there's wind.", time: "2 h", cost: "Free", stamp: "DRACHENBERG", icon: "Wind" },
  { key: "berlin-flohmarkt", city: "berlin", topic: "housing", title: "Furnish a corner at a Sunday flea market", how: "One lamp or one chair. You both carry it home on the U-Bahn.", time: "3 h", cost: "€", stamp: "FLOHMARKT", icon: "Armchair" },
  { key: "berlin-karaoke", city: "berlin", topic: "language", title: "Sing a German song in public", how: "Mauerpark on a warm Sunday, a karaoke bar in winter. Volume over accent.", time: "2 h", cost: "€", stamp: "LAUTER!", icon: "MicVocal" },

  // Lisbon
  { key: "lisbon-pasteis", city: "lisbon", topic: "food", title: "Compare two pastéis de nata", how: "One in Belém, one from the café on your corner. Cinnamon on both.", time: "1 h", cost: "€", stamp: "DUAS NATAS", icon: "Croissant" },
  { key: "lisbon-tram", city: "lisbon", topic: "hidden", title: "Ride tram 28 before the city wakes up", how: "Before eight there are seats, and the hills are yours.", time: "1 h", cost: "€", stamp: "TRAM 28", icon: "TramFront" },
  { key: "lisbon-fado", city: "lisbon", topic: "nightlife", title: "Hear fado in a tiny tavern", how: "When the singing starts, nobody talks. Not even to you.", time: "2 h", cost: "€€", stamp: "SILÊNCIO", icon: "Guitar" },
  { key: "lisbon-surf", city: "lisbon", topic: "sport", title: "Fall off a surfboard", how: "Train to Carcavelos, one lesson, a lot of salt water.", time: "3 h", cost: "€€", stamp: "WIPEOUT", icon: "Waves" },
  { key: "lisbon-ferry", city: "lisbon", topic: "hidden", title: "Take the ferry to the other side", how: "Ten minutes to Cacilhas. Turn around: that's the real view.", time: "2 h", cost: "€", stamp: "CACILHAS", icon: "Ship" },
  { key: "lisbon-ladra", city: "lisbon", topic: "housing", title: "Dig through the Feira da Ladra", how: "Tuesday or Saturday. Find something for your room and its story.", time: "2 h", cost: "€", stamp: "DA LADRA", icon: "Tag" },
  { key: "lisbon-nif", city: "lisbon", topic: "bureaucracy", title: "Get your NIF without a meltdown", how: "The tax number everything asks for. Your Local knows the quiet office.", time: "2 h", cost: "Free", stamp: "NIF", icon: "IdCard" },

  // New York
  { key: "newyork-bagel", city: "newyork", topic: "food", title: "Order a bagel like you've done it before", how: "Know your order before the counter. Hesitate and the queue will sigh.", time: "30 min", cost: "€", stamp: "SCHMEAR", icon: "Donut" },
  { key: "newyork-ferry", city: "newyork", topic: "hidden", title: "Cross the harbour on the free orange boat", how: "The Staten Island Ferry. Stand outside, wave at the Statue, ride back.", time: "2 h", cost: "Free", stamp: "ORANGE BOAT", icon: "Ship" },
  { key: "newyork-chess", city: "newyork", topic: "sport", title: "Lose at chess to a stranger in the park", how: "Washington Square, southwest corner. Agree on the price before you sit.", time: "1 h", cost: "€", stamp: "CHECKMATE", icon: "Crown" },
  { key: "newyork-idnyc", city: "newyork", topic: "bureaucracy", title: "Get your IDNYC card on the first try", how: "The city's own ID card. Book a slot, then count your papers together.", time: "2 h", cost: "Free", stamp: "IDNYC", icon: "IdCard" },
  { key: "newyork-comedy", city: "newyork", topic: "nightlife", title: "Watch a comedy show made up on the spot", how: "Improv, no script. If they want a word from the crowd, it's yours.", time: "2 h", cost: "€€", stamp: "YES, AND", icon: "Theater" },
  { key: "newyork-reading-room", city: "newyork", topic: "study", title: "Study under a ceiling full of clouds", how: "The Rose Main Reading Room, past the stone lions. Whisper or text.", time: "2 h", cost: "Free", stamp: "STONE LIONS", icon: "BookOpen" },
  { key: "newyork-queens", city: "newyork", topic: "language", title: "Order lunch in a language you don't speak", how: "Jackson Heights, Queens. Ask the cook how to say it. Then say it.", time: "2 h", cost: "€", stamp: "SAY IT AGAIN", icon: "Languages" },

  // Tokyo
  { key: "tokyo-ramen", city: "tokyo", topic: "food", title: "Buy your ramen from a machine", how: "Coins in, button, ticket on the counter. The queue is watching you.", time: "1 h", cost: "€", stamp: "SLURP", icon: "Soup" },
  { key: "tokyo-arcade", city: "tokyo", topic: "nightlife", title: "Lose to strangers at an old arcade", how: "Pick a game older than you. Three rounds each, loudest cheer wins.", time: "1 h", cost: "€", stamp: "INSERT COIN", icon: "Joystick" },
  { key: "tokyo-address", city: "tokyo", topic: "bureaucracy", title: "Register your address at the ward office", how: "You have 14 days from moving in. The Local helps with the kanji.", time: "2 h", cost: "Free", stamp: "WARD OFFICE", icon: "MapPinHouse" },
  { key: "tokyo-books", city: "tokyo", topic: "study", title: "Get lost in Jimbocho's bookshops", how: "Each finds a used book for the other. Then curry, like the students do.", time: "2 h", cost: "€", stamp: "BOOK TOWN", icon: "BookMarked" },
  { key: "tokyo-tram", city: "tokyo", topic: "hidden", title: "Ride the old Toden tram end to end", how: "Thirty stops, close to people's back doors. Get off where it smells good.", time: "2 h", cost: "€", stamp: "SAKURA TRAM", icon: "TramFront" },
  { key: "tokyo-taiso", city: "tokyo", topic: "sport", title: "Do radio exercises in a park at 6:30 am", how: "Ten minutes, one radio, everybody in time. Copy the oldest person there.", time: "30 min", cost: "Free", stamp: "6:30 AM", icon: "Radio" },
  { key: "tokyo-rakugo", city: "tokyo", topic: "language", title: "Laugh at a story told in Japanese", how: "Rakugo: one person, one cushion, one fan. Laugh when the room laughs.", time: "2 h", cost: "€€", stamp: "RAKUGO", icon: "Theater" },

  // Bangkok
  { key: "bangkok-noodles", city: "bangkok", topic: "food", title: "Stack up bowls of boat noodles", how: "The bowls are tiny. The taller tower picks what you do next.", time: "1 h", cost: "€", stamp: "BOWL TOWER", icon: "Soup" },
  { key: "bangkok-yaowarat", city: "bangkok", topic: "nightlife", title: "Spend an evening eating down Yaowarat", how: "One stall each, then swap. Stop when you run out of road.", time: "2 h", cost: "€", stamp: "YAOWARAT", icon: "Store" },
  { key: "bangkok-boat", city: "bangkok", topic: "hidden", title: "Take the canal boat like a commuter", how: "Hop on at Phan Fa, hold the rope, keep your mouth shut at the splashes.", time: "1 h", cost: "€", stamp: "KHLONG BOAT", icon: "Ship" },
  { key: "bangkok-aerobics", city: "bangkok", topic: "sport", title: "Join the park aerobics at sunset", how: "Lumphini Park, back row. Nobody knows the steps there either.", time: "1 h", cost: "Free", stamp: "BACK ROW", icon: "Dumbbell" },
  { key: "bangkok-tm30", city: "bangkok", topic: "bureaucracy", title: "Solve the mystery of the TM30", how: "Your landlord must report your address. Check it's done, keep the receipt.", time: "2 h", cost: "Free", stamp: "TM30", icon: "MapPinHouse" },
  { key: "bangkok-chatuchak", city: "bangkok", topic: "housing", title: "Find a plant or a lamp at Chatuchak", how: "Thousands of weekend stalls, one thing for your room. Note the way out.", time: "3 h", cost: "€", stamp: "CHATUCHAK", icon: "Sprout" },
  { key: "bangkok-spicy", city: "bangkok", topic: "language", title: "Learn to say how spicy, then prove it", how: "Mai phet is not spicy. Order lunch in Thai and live with the answer.", time: "1 h", cost: "€", stamp: "MAI PHET", icon: "Flame" },

  // Mumbai
  { key: "mumbai-vadapav", city: "mumbai", topic: "food", title: "Eat a vada pav standing up", how: "Get the chutney and the crunchy bits. Then argue about the best stall.", time: "30 min", cost: "€", stamp: "VADA PAV", icon: "Sandwich" },
  { key: "mumbai-necklace", city: "mumbai", topic: "nightlife", title: "Watch Marine Drive light up", how: "Sit on the sea wall before sunset. Leave when the whole curve is glowing.", time: "2 h", cost: "Free", stamp: "THE NECKLACE", icon: "Sunset" },
  { key: "mumbai-maidan", city: "mumbai", topic: "sport", title: "Talk your way into a maidan cricket game", how: "Ask politely, field badly, clap for everyone. Oval Maidan is a good start.", time: "2 h", cost: "Free", stamp: "NOT OUT", icon: "Trophy" },
  { key: "mumbai-concession", city: "mumbai", topic: "bureaucracy", title: "Get your student train concession", how: "Your college issues a form, the station sells the pass. Bring every ID.", time: "2 h", cost: "€", stamp: "LOCAL TRAIN", icon: "TrainFront" },
  { key: "mumbai-chorbazaar", city: "mumbai", topic: "housing", title: "Dig for room treasure in Chor Bazaar", how: "Old clocks, film posters, odd lamps. Agree on one thing, then haggle.", time: "2 h", cost: "€", stamp: "CHOR BAZAAR", icon: "Gem" },
  { key: "mumbai-sassoon", city: "mumbai", topic: "study", title: "Study at the David Sassoon Library", how: "Members read upstairs, visitors get the garden. Ask about student rates.", time: "2 h", cost: "€", stamp: "SASSOON", icon: "BookOpen" },
  { key: "mumbai-marathi", city: "mumbai", topic: "language", title: "Buy flowers in Marathi", how: "Dadar market, early. Learn a hello, a number and a thank you on the way.", time: "1 h", cost: "€", stamp: "NAMASKAR", icon: "Flower2" },
] as const satisfies readonly MissionData[];

export type MissionKey = (typeof ALL)[number]["key"];
export type MissionIconName = (typeof ALL)[number]["icon"];
export type Mission = MissionData & { key: MissionKey; icon: MissionIconName };

export const MISSIONS: readonly Mission[] = ALL;

export function missionByKey(key: string): Mission | undefined {
  return MISSIONS.find((mission) => mission.key === key);
}

/** What you can do in one city: its own missions first, then the ones that work anywhere. */
export function missionsIn(cityId: string): Mission[] {
  return [...MISSIONS.filter((m) => m.city === cityId), ...MISSIONS.filter((m) => !m.city)];
}

export const missionPhoto = (key: string) => `/missions/${key}.webp`;
