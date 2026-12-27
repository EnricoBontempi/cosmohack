// Made-up answers in the shape of the two real sources, so that tests never touch them.

type Room = { id: number; label?: string; dot?: 0 | 1; price?: string; from?: string; gender?: string; included?: string[]; extra?: string[]; deposit?: string };

const lines = (items: string[]) => items.map((item) => `<li><img src="x.png" /><span>${item}</span></li>`).join("");

export function fakeList(rooms: Room[], pins = rooms.map((room) => room.id)) {
  const cards = rooms.map(({ id, label = "single room", dot = 0 }) => {
    const dots = dot === 0 ? `<li class="b0"><!-- --></li><li><!-- --></li>` : `<li><!-- --></li><li class="b1"><!-- --></li>`;
    return `<li><a href="https://milanhousing.it/en/milan/apartmentsrooms/1-p2-${id}">\n<strong>&euro; 1</strong><span>Available</span><ul class="booked">${dots}</ul><ul><li><span>${label}</span></li></ul></a></li>`;
  });
  return `<ul class="rooms">${cards.join("\n")}</ul>${pins.map((id) => `<a class="marker-popup" href="https://milanhousing.it/en/milan/apartmentsrooms/1-p2-${id}">`).join("")}`;
}

export function fakeRoom({ id, price = "&euro; 500 ", from = "from 1 March 2027", gender = "mixed", included = ["condominium expenses (subject to balance)"], extra = ["electricity"], deposit = "1000 &euro;" }: Room) {
  return `<ul id="imageGallery"><li data-thumb="https://milanhousing.it/upload/small ${id}.jpg" data-src="https://milanhousing.it/upload/room ${id}.jpg"></li><li data-thumb="t.jpg" data-src="https://elsewhere.example/x.jpg"></li></ul>
<ul><li><span><div>Gender</div>${gender}</span></li><li><span><div>Price</div>${price}</span></li><li><span><div>Availability</div>${from}</span></li></ul>
<h1>ID</h1><h1 style="x" >${id}</h1>
<div><h2>Conditions</h2><ul>${lines([`safe deposit</span>: <span>${deposit}`, `administration fee</span>: <span>300 &euro;<div class="hidden">more words: 999 &euro;</div>`, "minimum stay</span>: <span>12 months"])}</ul></div>
<div><h2>Included</h2><ul>${lines(included)}</ul></div><div><h2>To be paid extra</h2><ul>${lines(extra)}</ul></div>
<script>var map = L.map('map').setView([45.4600, 9.2300], 15);</script>`;
}

type Home = { id: number; state?: string; type?: number; rent?: number; condo?: number; address?: string; town?: string; now?: boolean; from?: string | null; photos?: number[] };

export const fakeHome = ({ id, state = "in_affitto", type = 13, rent = 900, condo = 80, address = "Via Inventata 12", town = "Milano", now = false, from = "20270201", photos = [1, 2] }: Home) => ({
  id,
  link: `https://www.milanolocare.it/immobile/home-${id}/`,
  modified_gmt: "2027-01-02T10:00:00",
  "tipologia-immobile": [type],
  zona: [30, 31],
  acf: {
    generali: { stato_immobile: state },
    disponibilita: { disponibile_subito: now, disponibile_dal: from },
    prezzo: { canone: rent, spese_condominiali: condo },
    ubicazione: { comune: town, indirizzo: address },
    coordinate: { latitudine: "45.46", longitudine: "9.2" },
    galleria_immobile: photos,
  },
});

const json = (rows: unknown[], total = rows.length) => new Response(JSON.stringify(rows), { headers: { "x-wp-total": String(total) } });

/** Answers like the two sites. `homes` and `rooms` can be changed between two readings. */
export function fakeSites(sites: { homes: ReturnType<typeof fakeHome>[]; total?: number; rooms: Room[]; pins?: number[]; lost?: number[] }) {
  return (url: string): Response => {
    if (url.includes("/tipologia-immobile")) return json([{ id: 13, slug: "appartamenti" }, { id: 14, slug: "stanze" }, { id: 43, slug: "box-e-posti-auto" }]);
    if (url.includes("/zona")) return json([{ id: 30, name: "- altro -" }, { id: 31, name: "gorla" }]);
    if (url.includes("/media")) return json([{ id: 1, source_url: "https://www.milanolocare.it/1.jpg", media_details: { sizes: { large: { source_url: "https://www.milanolocare.it/1-large.jpg" }, medium: { source_url: "https://elsewhere.example/1.jpg" } } } }, { id: 2, source_url: "http://www.milanolocare.it/2.jpg" }]);
    if (url.includes("/immobile")) return json(sites.homes, sites.total);
    const id = Number(/1-p2-(\d+)$/.exec(url)?.[1]);
    if (!id) return new Response(fakeList(sites.rooms, sites.pins));
    const room = sites.rooms.find((one) => one.id === id && !sites.lost?.includes(id));
    return new Response(room ? fakeRoom(room) : "<p>Nothing here</p>");
  };
}
