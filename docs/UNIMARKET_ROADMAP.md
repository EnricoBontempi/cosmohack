# UniMarket: roadmap della quarta sezione di UniLife

Stato: **completa nel codice (U1-U11), in attesa delle immagini (U12)** (29 dicembre 2026). Il progetto era stato verificato sul codice del commit `ed176e5`, dove Plans è già costruita e le mancano solo le immagini definitive.

Il catalogo dei 100 annunci della dimostrazione è già scritto: [`shared/market/catalog.json`](../shared/market/catalog.json). Le immagini definitive **non** esistono ancora: nell'app ci sono 100 segnaposto, e i 100 prompt.

## 0. Come si usa

- Vale quando il compito è UniMarket. I compiti sono nella **sezione 12**: si prende il primo non spuntato, si fa solo quello, un commit con il messaggio indicato, poi ci si ferma e si riferisce, come dice [AGENTS.md](../AGENTS.md).
- Le decisioni sono chiuse. Se il codice nel frattempo è cambiato e contraddice questo file, si segue il codice per *dove* mettere le mani e questo file per *cosa* deve succedere, e lo si dice nel messaggio finale.
- Prima di toccare `convex/`: `node_modules/convex/docs/what-to-use-when.md`, poi la guida che indica.
- Il modello da imitare è **Plans** ([PLANS_ROADMAP.md](PLANS_ROADMAP.md) e il suo codice). Qui è scritto solo ciò che è diverso o va deciso.
- Testi dell'app, codice e commit in inglese. I testi tra virgolette sono definitivi.

## Scostamenti dal progetto, fatti scrivendo il codice

| Cosa | Perché |
|---|---|
| `listingPhotos` ha anche `requestId`, facoltativo | Un invio ripetuto della stessa foto non deve salvarla due volte |
| Indice in più `listingPhotos.by_storage`; non creato `by_listing_time` | La pulizia deve sapere se un file è ancora usato; l'altro indice non serviva |
| `market.get` non restituisce `canWrite` | Dipende dall'ora, e nelle query non c'è `Date.now()`: lo calcola il telefono, il server lo controlla comunque all'invio |
| La pagina di chi vende mostra gli annunci della città di chi guarda | Il mercato è per città |
| Ritoccati 7 prompt del catalogo | Chiedevano scritte o potevano far comparire marchi |
| Il "torna indietro" del modulo si ferma con una voce in più nella cronologia | Il router usato dall'app non sa bloccare la navigazione |
| Schede del feed con `content-visibility: auto` | Senza, il primo feed scaricava quattro foto invece di due |
| Sui telefoni bassi la foto del dettaglio è meno alta; a quattro colonne le illustrazioni delle porte stanno sopra i pulsanti | Coprivano il prezzo e i testi |

## 1. Decisioni di prodotto

Idea: **"Chi parte lascia le cose a chi arriva."** Nell'app: "Who leaves passes things on to who arrives." Aperto tutto l'anno, anche per un oggetto solo.

| Tema | Decisione |
|---|---|
| Nome | `MARKET_NAME = "UniMarket"` in `shared/brand.ts`, usato ovunque |
| Livello | Quarta sezione, alla pari di Meet Your Local, Housing e Plans |
| Chi | Persone con un profilo UniLife. Nessun secondo profilo, nessuna seconda identità |
| Accesso senza profilo | **No**, neanche per guardare. Un annuncio mostra una persona, e verso un anonimo blocchi e profili nascosti non possono valere. Housing è aperta perché non mostra persone. Per curiosare c'è la dimostrazione, senza iscrizione |
| Città | Una alla volta: quella attiva del profilo. L'annuncio appartiene alla città in cui è nato e ci resta |
| Oggetto | Un annuncio è un oggetto singolo o un kit, venduto o regalato **intero** |
| Prezzo | Numero **intero** nella valuta della città, oppure `null` = regalo. Niente centesimi, quindi niente virgola mobile e niente eccezione per lo yen |
| Luogo | Una **zona da un elenco chiuso** per città, più "Elsewhere in the city". Non esiste un campo dove scrivere un indirizzo |
| Contatto | "Message seller" apre una chat privata legata all'annuncio, una per acquirente. Il ritiro si concorda lì |
| Pagamenti | Fuori dall'app. UniLife non li tocca e lo dice |
| Mercato reale | Parte **vuoto**. Gli annunci inventati vivono solo nei mondi demo |
| Fuori dalla prima versione | Pagamenti, spedizioni, aste, carrello, checkout, commissioni, recensioni, garanzie, AI a runtime. E anche: annunci salvati, ricerca testuale, notifiche push, offerte strutturate, foto in chat, prenotazione con nome |

**Categorie** (chiave → etichetta): `books` Books · `study` Study gear · `kitchen` Kitchen · `home` Home · `furniture` Furniture & lamps · `bikes` Bikes · `other` Other.

**Condizioni**: `new` New · `likeNew` Like new · `good` Good · `worn` Well used.

**Valute**

| Città | Valuta | Esempio | Massimo | Gradini del filtro |
|---|---|---|---|---|
| milan, madrid, paris, berlin, lisbon | EUR | €25 | 500 | 10, 25, 50 |
| copenhagen | DKK | 150 kr | 4000 | 75, 200, 400 |
| newyork | USD | $25 | 500 | 10, 25, 50 |
| tokyo | JPY | ¥1,500 | 80000 | 1500, 4000, 8000 |
| bangkok | THB | ฿300 | 20000 | 300, 800, 1500 |
| mumbai | INR | ₹800 | 50000 | 500, 1000, 2000 |

Migliaia separate da virgola. Nella scheda del feed solo il simbolo; nella pagina e nel modulo anche il codice ("€25 · EUR"), perché "$" e "kr" da soli sono ambigui. La valuta si scrive nella riga alla creazione e non cambia più.

**Zone** (stessa grafia del catalogo)

| Città | Zone |
|---|---|
| milan | Piola, Città Studi, Lambrate, Bicocca, Navigli, Porta Romana, Isola, Bovisa |
| madrid | Moncloa, Argüelles, Malasaña, Lavapiés, Chamberí, Ciudad Universitaria, Getafe, Cuatro Caminos |
| copenhagen | Nørrebro, Vesterbro, Østerbro, Amager, Frederiksberg, Islands Brygge, Valby, Lyngby |
| paris | Quartier Latin, Bastille, Belleville, Montparnasse, Batignolles, Place d'Italie, Canal Saint-Martin, Cité Universitaire |
| berlin | Neukölln, Kreuzberg, Wedding, Friedrichshain, Dahlem, Prenzlauer Berg, Moabit, Charlottenburg |
| lisbon | Arroios, Alameda, Campo de Ourique, Graça, Benfica, Cidade Universitária, Anjos, Almada |
| newyork | Greenwich Village, Morningside Heights, Bushwick, Astoria, Bed-Stuy, East Village, Washington Heights, Fordham |
| tokyo | Takadanobaba, Shimokitazawa, Hongo, Koenji, Kichijoji, Mita, Yotsuya, Ikebukuro |
| bangkok | Siam, Ari, Thonburi, Phra Khanong, Ratchathewi, Bang Khen, Sam Yan, Salaya |
| mumbai | Bandra, Powai, Andheri, Dadar, Fort, Vile Parle, Chembur, Colaba |

In più, per tutte, `ELSEWHERE = "Elsewhere in the city"`, che nelle frasi diventa "in Milan".

**Limiti** (in `shared/limits.ts`, dove sono tutti gli altri)

| Costante | Valore | Costante | Valore |
|---|---|---|---|
| `LISTING_TITLE_MIN` / `MAX` | 3 / 60 | `MARKET_CHATS_PER_DAY` (chat nuove, 24 ore) | 20 |
| `LISTING_TEXT_MIN` / `MAX` | 10 / 500 | `MARKET_MESSAGES_PER_MINUTE` | 20 |
| `KIT_ITEMS_MIN` / `MAX` | 2 / 12 | `LISTING_CHANGES_PER_HOUR` (per annuncio) | 20 |
| `KIT_ITEM_MIN` / `MAX` | 2 / 40 | `MARKET_UPLOADS_PER_DAY` | 60 |
| `LISTING_PHOTOS_MAX` | 5 | `MARKET_DRAFT_PHOTOS_MAX` | 10 |
| `LISTINGS_LIVE_MAX` (disponibili + riservati) | 10 | `LISTING_REPORTS_TO_HIDE` | 3 |
| `LISTINGS_PER_DAY` (24 ore) | 10 | `HIDDEN_LISTINGS_TO_STOP` | 3 |
| `MARKET_SHOWN` disponibili + `MARKET_RESERVED_SHOWN` | 150 + 50 | `MARKET_CHATS_SHOWN` (per ruolo) | 50 |
| `LISTING_OPEN_MS` (senza data di fine) | 30 giorni | `LISTING_CHAT_AFTER_MS` | 7 giorni |
| `LISTING_LATEST_DAYS` (ritiro più lontano) | 180 | `LISTING_KEEP_MS` (dopo la chiusura) | 30 giorni |
| `MARKET_DRAFT_TTL_MS` | 24 ore | `MARKET_SWEEP_BUDGET` (righe per giro) | 500 |

Per il testo dei messaggi e per quanti se ne mostrano valgono `MESSAGE_MAX` e `MESSAGES_SHOWN`, già esistenti; per le foto `PHOTO_MAX_BYTES`.

## 2. Punti delicati, dichiarati

1. **Quattro voci a 360 px.** Misurato con il font vero: una barra sola ci sta, con "Meet Your Local" su due righe (sezione 3.1). Una seconda riga costerebbe 108 px invece di 56 e toglierebbe spazio al feed.
2. **Consenso di chi vende.** In Meet Your Local ti vede solo chi passa i tuoi filtri. In UniMarket ti vede chiunque abbia un profilo nella stessa città. Perciò pubblicare è un consenso separato, preceduto da un avviso esatto (3.6), e togliere l'annuncio lo revoca. Pausa, filtri e visibilità di Meet Your Local **non** si applicano; blocchi e profili nascosti **sì**, sempre sul server.
3. **Le foto degli annunci possono contenere dati personali** (etichette, indirizzi, volti). Il telefono toglie i metadati; il contenuto lo può controllare solo la persona: il modulo lo ricorda. Non c'è riconoscimento automatico.
4. **Gli indirizzi dei file di Convex sono pubblici per chi li possiede.** Chi ha già aperto una foto può riaprirne l'indirizzo finché il file esiste, anche dopo un blocco. Vale già per i profili. Per questo togliere un annuncio **elimina** i file.
5. **`profiles.getUploadUrl` non ha un limite** e lascia file orfani se il client non finisce. È un limite preesistente e non si tocca qui; UniMarket non lo usa e carica con una mutation propria (sezione 5).
6. **"Riservato" non dice per chi.** Tutti leggono "Reserved", anche la persona per cui lo è: il testo non deve mai dire "for someone else".
7. **La moderazione è manuale.** Tre segnalazioni di persone diverse nascondono un annuncio; riportarlo in vista è una funzione interna, dal pannello di Convex. Nella dimostrazione tre persone vere nello stesso mondo sono rare: non è un difetto.
8. **La dimostrazione non capisce il testo libero** e lo dice (sezione 8).
9. **Il ritiro è tra sconosciuti.** L'app consiglia un luogo pubblico e non promette altro.

## 3. Esperienza

### 3.1 Ingresso e navigazione

**Barra delle sezioni** (`src/components/SectionBar.tsx`), ordine: Meet Your Local, Housing, Plans, UniMarket. Una riga alta 56 px. Sotto i 440 px (la soglia esistente a 439):

- voci: font 12.5 px, `padding: 0 5px`, `gap: 2px`, `min-width: 44px`, testo che può andare a capo; barra: `padding: 0 8px`;
- `aria-current`, area di tocco e focus come oggi. Nessuna icona al posto dei nomi, nessuno scorrimento laterale, nessun menù "altro".

Queste misure sono state provate in una pagina statica a 320, 360, 390 e 439 px: niente esce e niente si tocca. Vanno riprovate nel componente vero.

**Porta** (`src/screens/home/Home.tsx`): quarto riquadro. Titolo `MARKET_NAME`, sopra "10 cities", testo "Who leaves passes things on to who arrives. Find it nearby, or give it a new home.", immagine `/market/milan-kitchen-kit.webp`. Senza profilo: "Try UniMarket" (principale) e "Sign up for UniMarket"; con profilo: "Open UniMarket"; nota "18+. The demo needs no sign-up." Disposizione: una colonna sul telefono, **2×2 da 900 a 1279 px, quattro colonne da 1280 px**.

**Indirizzi**

| Indirizzo | Schermata |
|---|---|
| `/market` | Feed |
| `/market/new` | Nuovo annuncio |
| `/market/mine` | I miei annunci |
| `/market/chats` | Le mie chat |
| `/market/chats/:chatId` | Una chat |
| `/market/seller/:profileId` | Chi vende |
| `/market/:listingId` | Annuncio |
| `/market/:listingId/edit` | Modifica |
| `/market/:listingId/message` | Primo messaggio. Se la chat esiste già porta lì |

`src/lib/section.ts`: `Section` guadagna `"market"`, `SECTION_HOME.market = "/market"`, `sectionOf` e `lastSection` lo riconoscono. Senza profilo ogni indirizzo porta alla porta `/`, come `inPlans` in `src/App.tsx`, che si rinomina `atDoor` e serve entrambe. `Join.tsx` (`back()`), `Profile.tsx`, `ChangeCity.tsx`, `DemoBanner.tsx` e `BesideApp.tsx` hanno rami per Plans: ognuno riceve quello di UniMarket. Dopo iscrizione, dimostrazione, cambio di città o azzeramento si torna a `/market`.

**Schede in basso** (componente `Tabs`): Explore (`Store`), Sell (`CirclePlus`), Chats (`MessageCircle`, puntino "New messages"), My items (`Package`). Ci sono su feed, chat e my items; le altre schermate hanno la `TopBar` con indietro.

### 3.2 Feed

`main` a tutta altezza con scorrimento a scatti, un annuncio per schermata, come `PlansFeed`. La barra del filtro sta sopra, alta 48 px, e non copre la foto.

**Scheda**: foto protagonista a tutta area; sfumatura scura in basso; dall'alto al basso: categoria e "Kit" (con il numero di pezzi: "Kit · 4 items") in piccolo, **titolo** (massimo 2 righe), **prezzo** o "Free" grande, riga "📍 Piola · Pick up 20–25 Jan" (con icona Lucide, non emoji), e "By Priya" con la foto piccola. Riservato: etichetta "Reserved" in alto. Mio: "Your listing". Tutta la scheda è un solo collegamento con nome accessibile = titolo.

**Foto di qualunque forma**: se altezza/larghezza ≥ 1.2 riempie la scheda (`object-fit: cover`, `object-position: center 35%`); altrimenti si vede intera (`contain`, nella metà alta) sopra una copia sfocata di sé stessa. Lo si decide al caricamento da `naturalWidth/Height`. Le immagini oltre la seconda sono `loading="lazy"`. Se la foto non si carica: fondo del colore della città e icona della categoria.

**Ordine**: dal più nuovo. I riservati restano al loro posto. Venduti, scaduti e rimossi non ci sono. Durante la visita l'ordine non cambia sotto il dito: le novità si aggiungono in fondo e chi rientra le trova in cima (`useSteadyOrder`).

**Filtri**, sul telefono, senza chiamate al server: pulsante "Filters" con il numero di filtri attivi e una scorciatoia "Free". Il foglio contiene categoria (una o più), prezzo ("Any price", "Free", "Up to €10", "Up to €25", "Up to €50", con i gradini della città) e "Show 12 listings". I regali rientrano in ogni "Up to". Nessun risultato: "Nothing matches these filters." con "Clear filters".

**Posizione**: filtri e annuncio aperto restano in `sessionStorage` sotto `unilife.market`, legati al token e alla città come fa `src/screens/housing/store.ts`; tornando dall'annuncio si riapre la stessa scheda per `#id`. Un'altra città o un'altra persona ricomincia da capo.

**Fine e vuoto**: "That's everything for now." con "Sell or give something". Città senza annunci: "Nothing in Milan yet. Got something to pass on?" con lo stesso pulsante. In caricamento: lo scheletro di Plans.

**Computer**: stessa cornice da telefono di Plans, con frecce su e giù, Invio per aprire e le istruzioni a fianco ("to browse listings"). `useSteadyOrder` e `useArrows` si spostano da `PlansFeed.tsx` a `src/lib/useCards.ts` e si usano da entrambe, senza cambiarne il comportamento.

### 3.3 Annuncio

Dall'alto: galleria; titolo; prezzo con valuta o "Free"; stato; categoria e condizione; "What's in the kit" con l'elenco (solo kit); descrizione; "Around Piola"; ritiro; chi vende (foto piccola, nome, "New in Milan" o "Local", badge studente) verso la sua pagina; "More from Priya" con le miniature degli altri annunci disponibili o riservati, la sezione assente se non ce ne sono. In basso, fisso, il pulsante. In `TopBar`, menù con "Report this listing" e "Block or report Priya".

**Galleria**: strip con scorrimento a scatti, frecce da tastiera, "2 of 4", foto intere. Nessuno zoom. Alternativa testuale: "Photo 2 of 4: {title}".

| Chi guarda, stato | Pulsante | Nota |
|---|---|---|
| Altra persona, disponibile | "Message seller" | |
| Altra persona, riservato | "Message seller" | "Reserved. You can still ask." |
| Ha già una chat | "Open chat" | Anche se venduto o scaduto |
| Venduto o scaduto, senza chat | nessuno | "This one is gone." |
| La mia città attiva è un'altra | "Switch to Paris to write" → `/profile/city?to=paris`, poi ritorno qui | Una chat già aperta continua |
| Mio, disponibile | "Edit", "Mark as reserved", "Mark as sold" | |
| Mio, riservato | "Edit", "Make available again", "Mark as sold" | |
| Mio, venduto da meno di 7 giorni | "Make available again" | |
| Mio, scaduto | "Renew" → modifica | |
| Mio, nascosto | "Remove" | "Hidden: several people reported it. We're checking." |
| Inesistente, rimosso, bloccato, nascosto, di un altro mondo | pagina "This isn't here anymore." | Sempre uguale, così non rivela il motivo |

Le azioni sono nella pagina e in My items. "Remove" sta nel menù e chiede conferma: "Remove this listing? The photos and description are deleted now. People you're chatting with will see it was removed."

### 3.4 Chi vende

`/market/seller/:profileId`: nome, una foto, città di origine, ruolo, università, lingue, badge studente, "Simulated person" per i personaggi, i suoi annunci visibili della città in cui sono. **Niente** frasi del profilo, argomenti, genere, filtri, complimenti, contatori, sì o no. Menù: "Block or report".

La pagina esiste solo se quella persona ha almeno un annuncio disponibile o riservato, oppure se ha una chat con me: non è un modo per sfogliare i profili.

### 3.5 Messaggi

**Primo messaggio** (`/market/:listingId/message`): annuncio in piccolo, domande suggerite, campo. Le domande riempiono il campo e **non** partono da sole. La chat nasce solo con l'invio: chi apre e rinuncia non lascia nulla e chi vende non vede chat vuote.

**Domande suggerite**, vere anche nel mercato reale:

| Chiave | Testo | Quando |
|---|---|---|
| `available` | "Is it still available?" | sempre |
| `condition` | "What condition is it in?" | sempre |
| `included` | "Is everything in the list included?" | kit |
| `pickup` | "When could I pick it up?" | sempre |
| `zone` | "Where would we meet?" | sempre |
| `reason` | "Why are you passing it on?" | sempre |
| `special` | la domanda del catalogo | solo annunci con `catalogId` |

Una domanda già fatta in quella chat non si ripropone. Le vede solo chi compra.

**Lista**: una riga per chat (foto dell'annuncio, titolo, altra persona, ultima attività, puntino non letto, "Selling" o "Buying"), dalla più recente. Vuota: "No chats yet. Ask about something you like."

**Chat**: in alto l'annuncio **dal vivo** (foto, titolo, prezzo, stato), verso la sua pagina. Riusa `chat/Chat.module.css` e `useVisibleHeight` come `PlanRoom`. Chi vende e ha più acquirenti ha una chat per ciascuno e in cima può segnare "Reserved" o "Sold".

La prima volta, `SafetyReminder` con lista `mylocal.marketSafety` e testo: "Meet in public and check the item before you pay. UniLife doesn't handle payments."

**Cambiamenti dell'annuncio nella chat**, una riga centrata tra i messaggi, dalla nascita della chat in poi:

| Cambia | Riga |
|---|---|
| Prezzo | "Price changed from €25 to €20" / "from €25 to Free" |
| Titolo | "Title changed from “A” to “B”" |
| Ritiro | "New pick-up: 20–25 Jan" |
| Descrizione, foto, condizione, kit, categoria, zona | "The listing was edited" |
| Stato | "Marked as reserved", "Available again", "Marked as sold", "The pick-up period is over", "The listing was removed" |

**Quando si può scrivere**: finché l'annuncio è disponibile o riservato, e per 7 giorni dopo venduto, scaduto o rimosso ("You can still write until 14 Jan."). Poi "This chat is closed. You can still read it." Dopo 30 giorni dalla chiusura tutto si elimina. Dell'annuncio rimosso l'intestazione tiene titolo e prezzo, senza foto né collegamento. Dell'annuncio nascosto per segnalazioni la chat resta in sola lettura.

### 3.6 Pubblicare e modificare

Una pagina sola, nell'ordine: **Photos** (1-5, la prima è la copertina, si riordinano con "Move left/right" e non solo trascinando), **Title**, **Category**, **Condition**, **One item / A kit** (kit: righe da aggiungere e togliere), **Description**, **Sell / Give away** (vendita: importo intero con simbolo e codice accanto, `inputmode="numeric"`), **Zone**, **Pick-up** ("Any time" oppure "From" e "Until", quest'ultimo facoltativo, con i calendari del telefono).

Aiuti: sotto le foto "Check that no address, document or face is visible."; sotto la zona "Only the area is shown. Agree on the exact spot in the chat."; sotto la descrizione "Leave out your address and phone number."

- Una foto si prepara con `prepareImage` e si carica appena scelta: miniatura con attesa, "Try again" se fallisce, "Remove". "Preview" resta spento finché ne manca una.
- "Preview" controlla i campi, porta al primo errore e mostra **la stessa scheda del feed** e la pagina. "Publish" sta solo lì, dopo l'avviso:

> **Who can see this**
> Everyone with a profile in Milan will see this listing, your name, photo, university, home city and languages. Pausing Meet Your Local doesn't hide it. Removing the listing does.

- Dopo la pubblicazione: pagina dell'annuncio, "It's up." Un doppio tocco non ne crea due.
- Uscire con dati scritti: "Discard this listing?" / "Discard" / "Keep editing". Un errore del server non cancella niente.
- **Modifica**: stesso modulo, già pieno, con "Save changes". Valuta e città non si cambiano. Se nel frattempo è cambiato altrove: "Things moved. Take another look.", con i dati nuovi e quelli scritti conservati accanto finché non si sceglie "Use the current version" o "Keep mine and save".

**My items**: due gruppi, "On UniMarket" (disponibili, riservati) e "Past" (venduti, scaduti), con stato, numero di chat e azioni. Vuoto: "Got something someone else could use?".

### 3.7 Ritiro in parole

I giorni sono giorni di calendario **della città dell'annuncio** (`cityClock` di `shared/meeting.ts`), mai istanti.

| Caso | Testo |
|---|---|
| Inizio oggi o passato, senza fine | "Pick up any time" |
| Inizio oggi o passato, con fine | "Pick up until 25 Jan" |
| Inizio futuro, senza fine | "Pick up from 20 Jan" |
| Inizio e fine nello stesso mese / in mesi diversi | "Pick up 20–25 Jan" / "Pick up 30 Jan–2 Feb" |
| Inizio e fine uguali | "Pick up on 20 Jan" |

L'anno si scrive solo se non è quello in corso. Nel feed si toglie "Pick up" se la riga non basta.

## 4. Dati

Sei tabelle nuove in `convex/schema.ts`; tutte hanno `world` e `by_world`.

```ts
listings: {
  world, cityId, sellerId: Id<"profiles">, requestId: string,
  title, description, category, condition,          // unioni di letterali
  items: string[],                                  // vuoto = oggetto singolo
  price: number | null,                             // intero, null = regalo
  currency,                                         // unione dei 6 codici
  zone: string,
  pickupFrom: string, pickupTo?: string,            // "YYYY-MM-DD" nella città
  status: "available" | "reserved" | "sold" | "expired" | "removed",
  hidden: boolean, version: number,
  expiresAt: number, closedAt?: number,
  catalogId?: string,
}
  by_world                [world]
  by_city                 [world, cityId, status]
  by_seller               [sellerId, status]
  by_seller_time          [sellerId]                // con _creationTime: annunci delle ultime 24 ore
  by_seller_request       [sellerId, requestId]
  by_status_expiresAt     [status, expiresAt]
  by_status_closedAt      [status, closedAt]

listingPhotos: { world, profileId, listingId?, position, storageId?, path? }
  by_world [world] · by_listing [listingId, position] · by_profile [profileId, listingId] · by_listing_time [listingId]

marketChats: { world, listingId, buyerId, sellerId, lastMessageAt, buyerUnread, sellerUnread }
  by_world [world] · by_listing_buyer [listingId, buyerId] · by_buyer [buyerId, lastMessageAt]
  by_seller [sellerId, lastMessageAt] · by_buyer_time [buyerId]

marketMessages: { world, chatId, from, text, requestId }
  by_world [world] · by_chat [chatId] · by_request [chatId, requestId] · by_from [from]

listingEvents: { world, listingId, change }
  by_world [world] · by_listing [listingId]

listingReports: { world, listingId, from, reason }
  by_world [world] · by_listing_from [listingId, from] · by_from [from]
```

`change` è un'unione per `type`: `status {to}`, `price {from, to}`, `title {from, to}`, `pickup {from, to?}`, `edited`.

`usage` guadagna `uploadDay?: string` e `uploads?: number`, facoltativi: le righe esistenti restano valide e non serve una migrazione.

Regole dei dati:

- Una foto senza `listingId` è una **bozza**. `path` c'è solo negli annunci del catalogo, `storageId` solo nelle foto caricate.
- `expiresAt` = fine del giorno `pickupTo` nella città, oppure ultima pubblicazione o modifica + 30 giorni se non c'è una fine.
- Alla scrittura, un `pickupFrom` già passato diventa oggi; `pickupTo` prima di oggi o prima di `pickupFrom`, o una data oltre `LISTING_LATEST_DAYS`, dà `PICKUP_DATES`.
- `closedAt` c'è se e solo se lo stato è `sold`, `expired` o `removed`. Negli intervalli su `closedAt` si parte da `gt(0)`: un valore assente viene prima di ogni numero.
- Gli eventi stanno sull'annuncio, non copiati in ogni chat: un cambio di prezzo con 50 acquirenti è una scrittura sola.
- Il prezzo in un messaggio di sistema viene da `listingEvents`, non dal testo.

## 5. Funzioni del server

Ogni funzione pubblica dichiara `args` e `returns`, riceve `token`, usa `getMe` nelle query (senza profilo: `null`) e `requireMe` nelle mutation. Gli identificativi che arrivano da un indirizzo sono `v.string()` e passano da `normalizeId`.

**`canSeeListing(ctx, me, listing)`** in `convex/model/market.ts`, usata da tutte: stesso `world`; chi vende esiste e non è `hidden`; nessun blocco nei due versi; annuncio non `hidden`, non `removed` e non segnalato da me. Il proprio annuncio si vede sempre, tranne se `removed`. Chi non passa riceve `null` o `NOT_FOUND`, mai il motivo.

| Funzione | Chi | Cosa fa |
|---|---|---|
| `market.list` query | profilo | Città attiva: disponibili e riservati, dal più nuovo, già filtrati da `canSeeListing`. Restituisce `{cityId, currency, listings}`. I miei blocchi e le mie segnalazioni si leggono **una volta**, non per annuncio |
| `market.get` query | chi può vedere, o ha una chat | Dettaglio, foto, chi vende, altri annunci, `myChatId`, `canWrite` |
| `market.seller` query | vedi 3.4 | Vista pubblica di chi vende e i suoi annunci |
| `market.mine` query | me | I miei, con numero di chat, foto e motivo se nascosto |
| `market.addPhoto` mutation | me | `{bytes: v.bytes(), requestId}` → `{photoId, url}`. Controlla peso, firma JPEG, limite giornaliero e bozze; salva file e riga **insieme** |
| `market.dropPhoto` mutation | me | Elimina una mia bozza, file compreso. Già sparita: nessun errore |
| `market.create` mutation | me | Valida, attacca le foto, inserisce. Idempotente per `requestId`. Restituisce `listingId` |
| `market.update` mutation | chi vende | Tutti i campi, più `version`. Scaduto o venduto da meno di 7 giorni torna disponibile |
| `market.setStatus` mutation | chi vende | `available`, `reserved`, `sold`, con `version` |
| `market.remove` mutation | chi vende | Definitiva. Ripetuta: nessun errore |
| `market.report` mutation | chi può vedere, non chi vende | Un motivo, una volta per persona |
| `marketChats.list` query | me | Come acquirente e come venditore, massimo 50 per ruolo, unite per data |
| `marketChats.get` query | le due persone | Altra persona, annuncio dal vivo, `writableUntil`, `closed`, domande suggerite |
| `marketChats.messages` query | le due persone | Ultimi `MESSAGES_SHOWN` messaggi ed eventi (massimo 50) in ordine di tempo |
| `marketChats.hasUnread` query | me | Per il puntino: solo chat che vedo |
| `marketChats.start` mutation | acquirente | `{listingId, text, requestId}`. Crea la chat col primo messaggio, o aggiunge a quella esistente. Restituisce `chatId` |
| `marketChats.send` mutation | le due persone | `{chatId, text, requestId}` |
| `marketChats.markRead` mutation | le due persone | Spegne il mio puntino; scrive solo se era acceso |
| `marketBots.ask`, `marketBots.answer` interne | programmate | Sezione 8 |
| `marketAdmin.reported` interna query | pannello | Annunci nascosti o segnalati, con i motivi |
| `marketAdmin.setHidden` interna mutation | pannello | Nasconde o riporta un annuncio e cancella le sue segnalazioni quando lo riporta |

**Perché `addPhoto` invece di `getUploadUrl`.** Provato con la versione installata (Convex 1.52, server locale): una mutation che riceve 404 KB, salva il file e inserisce la riga impiega 55 ms, e se fallisce non resta né il file né la riga. Così non esistono file orfani e limite, peso e tipo si controllano dove contano. `convex-test` lo simula. Il limite degli argomenti è 16 MiB, qui bastano 1 MB. **Non** provato su una rete mobile lenta né nel cloud: lo fa il compito U11.

**Transizioni**

| Da → a | Chi | Effetto |
|---|---|---|
| (nuovo) → available | `create` | |
| available ↔ reserved | `setStatus` | evento |
| available, reserved → sold | `setStatus` | `closedAt = now`, evento |
| sold → available | `setStatus`, entro 7 giorni | toglie `closedAt`; se il ritiro è scaduto: `PICKUP_DATES` e si passa dalla modifica |
| available, reserved → expired | pulizia, a `expiresAt` | `closedAt = expiresAt`, evento |
| expired, sold (7 giorni) → available | `update` | conta nel limite dei 10 |
| qualunque → removed | `remove` | foto e file eliminati, `description` e `zone` svuotate, `items: []`, `closedAt = now`, evento |

Tra la scadenza e il giro di pulizia passano al massimo 15 minuti: `start`, `send` e `setStatus` controllano `expiresAt` da sé, e il telefono nasconde gli scaduti con `useNow`. `Date.now()` nelle query resta vietato.

**Ordine dei controlli** in `create`: profilo e città attiva → `requestId` già usato (restituisce quello) → persona non nascosta e con meno di 3 annunci nascosti (`MARKET_UNAVAILABLE`) → campi (`INVALID_INPUT` con il nome del campo) → date (`PICKUP_DATES`) → foto mie, bozze, 1-5, senza doppioni (`INVALID_INPUT`, `photos`) → limiti (`LISTING_LIMIT`).
In `start`: profilo non nascosto → annuncio visibile e non mio → `requestId` → chat esistente? prosegue come `send` → stato disponibile o riservato e non scaduto (`LISTING_CLOSED`) → città attiva uguale (`INVALID_INPUT`, `city`) → testo → limiti.

**Errori nuovi** in `convex/model/errors.ts` e `src/lib/errors.ts`:

| Codice | Testo |
|---|---|
| `LISTING_CLOSED` | "This listing isn't open anymore." |
| `LISTING_LIMIT` | "You already have a lot of listings. Remove one, or try again tomorrow." |
| `MARKET_LIMIT` | "That's a lot for one day. Come back tomorrow." |
| `TOO_FAST` | "Slow down a little, then try again." |
| `PICKUP_DATES` | "Choose pick-up days from today, within the next six months." |
| `MARKET_UNAVAILABLE` | "UniMarket isn't available for your profile right now." |

`NOT_AVAILABLE` non si usa: il suo testo è vuoto di proposito.

**Validazione** in `shared/validate.ts` (`validateListing`, `validateKit`, `isPrice`), usata da modulo e server. Testi con spazi tolti ai lati e righe vuote ridotte a una. Prezzo: `Number.isSafeInteger`, da 1 al massimo della valuta; `0` è un errore con "Choose Give away for a gift." Il telefono accetta solo `/^\d+$/`: "12,50" è un errore, non 12.

## 6. Simultaneità e doppi invii

Le mutation di Convex sono transazioni serializzabili: chi legge un intervallo vuoto e inserisce viene rieseguito se un altro ha inserito nel frattempo. Nessun blocco scritto da noi.

| Caso | Esito |
|---|---|
| Doppio tocco su "Publish" | `requestId` creato quando si apre il modulo: un annuncio solo |
| Doppio invio di un messaggio | `requestId` per messaggio, tenuto fino alla conferma: un messaggio solo |
| Due primi messaggi della stessa persona da due schede | Una chat, due messaggi |
| Due modifiche dallo stesso `version` | La seconda riceve `STALE` e non sovrascrive |
| Venduto mentre qualcuno scrive il primo messaggio | O la chat nasce prima e resta scrivibile 7 giorni, o riceve `LISTING_CLOSED`. Mai una chat nuova su un venduto |
| Rimosso mentre qualcuno guarda | La pagina passa da sola a "This isn't here anymore." |
| Blocco mentre si scrive | L'invio riceve `NOT_FOUND`, la chat sparisce a entrambi |
| Modifica con foto già tolte altrove | `INVALID_INPUT`, `photos`: niente a metà |
| `setStatus` allo stato già attuale | Nessuna scrittura, nessun evento |

`update` scrive un evento per ogni cosa cambiata tra prezzo, titolo e ritiro, uno solo `edited` per tutto il resto, nessuno se niente è cambiato.

## 7. Sicurezza, account e pulizia

**Visibilità e consenso**: sezioni 2, 3.4, 3.6 e `canSeeListing`. La vista di chi vende si costruisce campo per campo in `convex/model/marketViews.ts`, come `planViews.ts`: mai la riga del profilo intera.

**Blocco** (`convex/safety.ts`, già condiviso): vale in tutte le sezioni. Annunci, pagina di chi vende e chat spariscono ai due, calcolato a ogni lettura; niente da chiudere né da riscrivere. Togliendo il blocco tornano. `SafetySheet` aggiunge alla frase esistente "You won't see each other's listings or chats." La chat bloccata non accende il puntino.

**Segnalazioni**: di una persona (`safety.report`, esiste) e di un **annuncio** (`market.report`). Motivi in `shared/market/options.ts`:

| Chiave | Etichetta |
|---|---|
| `prohibited` | "Something that shouldn't be sold" |
| `misleading` | "Fake or misleading" |
| `offensive` | "Offensive" |
| `scam` | "Looks like a scam" |
| `private` | "Shows someone's private information" |

Chi segnala non vede più l'annuncio; un'eventuale chat resta, con l'intestazione senza foto né collegamento. Tre persone diverse lo nascondono a tutti; chi vende lo legge in My items. Chi ha 3 annunci nascosti non pubblica. Un **profilo** nascosto non ha annunci visibili, non pubblica e non scrive. In `REPORT_REASONS` l'etichetta di `spam` diventa "Spam or unwanted selling": la chiave non cambia.

**Regole visibili**: nel modulo, sopra "Preview": "No weapons, alcohol, tobacco, medicines, documents, tickets, animals or fakes." Non c'è un filtro automatico: ci sono segnalazioni e moderazione.

**Abusi**: i limiti della sezione 1, tutti con indici e `take(N)`, senza contatori nuovi oltre a `uploads`.

**Eliminazione dell'account** (`profiles.deleteMe` → `cleanup.purgeProfile`): il profilo sparisce subito, e senza profilo `canSeeListing` e le chat danno subito "non c'è". Poi, a blocchi di `PURGE_BATCH`: i suoi annunci con foto, file, eventi, segnalazioni e **tutte** le chat; le chat in cui era acquirente, con i messaggi di entrambi, come per i match; le sue bozze con i file; le segnalazioni fatte da lei. `purgeMarketOf(ctx, budget, id)` segue lo stile di `purgePlansOf` e restituisce il budget rimasto.

**Pulizia** in `convex/cleanup.ts`, dentro `sweep` (ogni 15 minuti):

1. `expireListings`: disponibili e riservati con `expiresAt` passato → `expired`.
2. `purgeOldListings`: chiusi da più di 30 giorni → messaggi, chat, eventi, segnalazioni, foto, file, annuncio, in quest'ordine, con budget e ripresa come `oldPlans`.
3. `purgeDrafts`: bozze più vecchie di 24 ore, con il file.

**Mondi demo**: le sei tabelle entrano in `WORLD_TABLES`; `deleteFiles` riconosce anche `storageId` direttamente nella riga.

**Copie**: nessun dato di UniMarket nei log. `convex/privacy.test.ts` controlla che nessuna risposta contenga `tokenHash`, genere, filtri, frasi o `requestId` altrui.

## 8. Dimostrazione

Tutto è fisso e ripetibile: nessuna AI, nessun testo capito per davvero. I personaggi sono quelli di `shared/demoPeople.ts`, con le loro foto, e agiscono con le stesse funzioni di regole delle persone (`startChat`, `sendInChat` di `convex/model/marketChats.ts`), blocchi e limiti compresi.

### 8.1 Il mondo

`createWorld` in `convex/demo.ts` aggiunge `addListings` dopo `addPlans`: 100 annunci e 100 foto con `path`, nell'ordine **inverso** del catalogo per città, così il primo della lista è in cima al feed. `pickupFrom` = oggi nella città + `fromDay`; `pickupTo` = + `toDay`. Un mondo vive 24 ore e `toDay` è almeno 3: nessun annuncio scade durante una dimostrazione, in qualunque giorno dell'anno parta.

Sono circa 200 scritture in più. Oggi `demo.start` ha una mediana di 488 ms: si misura prima e dopo. **Se la mediana locale supera 1 secondo**, gli annunci delle altre 9 città si inseriscono in una mutation programmata subito dopo; quelli della città scelta restano nella prima.

`"real"` non riceve niente.

### 8.2 A: esploro e scrivo

Quando una persona scrive a un personaggio (`other.kind === "bot"`, l'unico posto in cui si guarda), `start` e `send` programmano `marketBots.answer({chatId, messageId})` dopo **3 secondi**. La funzione rilegge tutto: mondo esistente, chat, annuncio, blocchi. Se qualcosa non c'è più, tace.

Il messaggio si confronta **parola per parola** con le domande suggerite (come `QUICK_ANSWERS` in `shared/demoScript.ts`). `{Thing}` è `chat.thing` con la maiuscola, `is/are` viene da `chat.plural`, prezzo, stato e ritiro si leggono dall'annuncio dal vivo.

| Domanda | Risposta |
|---|---|
| `available`, disponibile | "Yes! {Thing} is still here." / "are still here." |
| `available`, riservato | "{Thing} is reserved right now. I can't promise anything." |
| `condition` | `chat.condition` |
| `included` | "Yes, everything in the list: {items separati da virgola}." |
| `pickup` | "The listing says: {ritiro}. We'd still have to agree on a time." |
| `zone` | "Around {zone}, somewhere public." / "Somewhere public in {city}." |
| `reason` | `chat.reason` |
| `special` | `chat.answer` |
| Testo libero, primo | "Thanks for writing! What I can tell you: {thing} is/are {available/reserved}, the price is {price}, and pick-up is around {zone}." Regalo: "it's free" al posto del prezzo. Altrove: "in {city}" |
| Testo libero, secondo | "I'm a simulated person, so I only understand the suggested questions." |
| Testo libero, dal terzo | nessuna risposta |

Al massimo 8 risposte per chat. Un personaggio **non** cambia mai prezzo o stato, non prenota, non vende, non fissa un appuntamento.

### 8.3 B: pubblico e mi scrivono

`market.create` in un mondo demo, di una persona vera, programma tre passi `marketBots.ask({listingId, step})` a **8, 24 e 42 secondi** dalla creazione: tutto entro il minuto anche con qualche secondo di ritardo. Ogni passo rilegge mondo, annuncio e persone; se l'annuncio non è `available` o è nascosto, non fa niente e non programma altro.

Chi scrive: un personaggio della stessa città, non bloccato, senza chat su quell'annuncio; punto di partenza `seedOf(listingId)`, come `nextBot` in `convex/planBots.ts`. Tre passi, tre persone, tre chat.

| Passo | Frase, scelta con `pick` e il seme |
|---|---|
| 1 | Vendita: "Hi, I'm {name}! Is it still available?" · "Hey! {name} here. Is this one still around?" — Regalo: "Hi, I'm {name}! Is it still looking for a new home?" |
| 2, per categoria | books "Hi! Are there notes or highlighting inside?" · study "Hi! Does everything still work as it should?" · kitchen "Hello! Is it ready to use, or does it need a good clean first?" · home "Hi! Would it be easy to carry on public transport?" · furniture "Hello! Does it come apart, or should I bring a friend with strong arms?" · bikes "Hi! Is there anything I'd need to fix before using it?" · other "Hi! How long have you had it?" |
| 2, se la condizione è `new` | "Hi! Is it really still unused? Lucky me, if so." |
| 3, kit | "Hello, {name} here! Does the kit go as a whole, or could it be split?" |
| 3, altrimenti con zona | "Hi, {name} here! I'm often around {zone}. Is there a public spot there where we could meet?" |
| 3, altrove | "Hi, {name} here! Could we meet somewhere public, near a station maybe?" |

Mai una domanda sul prezzo, che si vede. Mai titolo o descrizione citati: non si finge di averli capiti.

Alla **prima** risposta della persona vera, dopo 4 secondi, una frase sola secondo lo stato di quel momento:

| Stato | Frase |
|---|---|
| Disponibile | "Thanks for getting back to me! I'll think about it and write if I'd like it." |
| Riservato | "Thanks! I see it's reserved now. If that changes, I'm still interested." |
| Venduto | "Thanks for answering! I see it has a new home. Good for you both." |
| Scaduto o rimosso | nessuna |

Poi quel personaggio tace. Una richiesta simulata non prenota e non vende mai.

### 8.4 Dichiarazione

- `DemoBanner`: "Demo: simulated people and listings"; nel foglio "These people and listings are made up."
- Pagina dell'annuncio del catalogo: "Sample listing. The photo is an illustration."
- Pagina di chi vende e in cima alla chat con un personaggio: "Simulated person. Replies are scripted."
- Porta e README: gli annunci della dimostrazione sono inventati.
- Tra due persone vere nello stesso mondo demo nessuna risposta è automatica. Nel mercato reale non esiste alcuna risposta automatica: `convex/marketBots.ts` controlla che `world` sia un mondo demo **prima** di tutto il resto.

## 9. Il catalogo dei 100 annunci

`shared/market/catalog.json` è la fonte; `shared/market/catalog.ts` lo legge con tipi e `with { type: "json" }`. Lo usano server, script e test, **mai** `src/` (un test lo verifica, come per Plans).

| Campo | Regola |
|---|---|
| `id` | `<città>-<nome>`, unico, stabile |
| `cityId` | 10 per ciascuna delle 10 città di `CITIES` |
| `title`, `description` | Inglese, dentro i limiti del modulo, titoli unici |
| `category`, `condition` | Chiavi della sezione 1 |
| `offer`, `price`, `currency` | `gift` se e solo se `price` è `null`; altrimenti intero entro il massimo |
| `kind`, `items` | `kit` se e solo se ci sono 2-12 voci |
| `zone` | Una dell'elenco della città |
| `pickup` | `fromDay` ≥ 0; `toDay` `null` oppure ≥ 3 e maggiore di `fromDay` |
| `seller` | `demoId` di un personaggio della stessa città |
| `chat` | `thing`, `plural`, `condition`, `reason`, `question`, `answer`: ciò che un personaggio può dire |
| `image` | `file` `market-<id>.png`, `target` `public/market/<id>.webp`, 1080×1920, prompt completo |

Com'è composto: in ogni città tutte e 7 le categorie, 2 regali, un "Leaving {city}", 6-8 venditori di cui almeno 2 con due annunci, così "More from…" si può mostrare. In totale 20 regali e 80 vendite. Chi scrive "Leaving" è sempre un New che nella dimostrazione ha un mese di partenza (in `createWorld`: `index % 3 > 0`).

Testi e risposte non contengono date, prezzi, "today" o simili: ciò che cambia si legge dai campi. Niente marchi, titoli di libri, indirizzi, prodotti regolamentati. Un test ripete tutte queste regole.

## 10. Immagini

Stesso registro e stessi script di oggi. Non si toccano file, identificativi o metà (`half`) già assegnati in `docs/IMAGES.json`.

| File | Modifica |
|---|---|
| `scripts/images.mjs` | Terza lista in fondo a `IMAGES`: `{ id: "market-" + id, kind: "market", ...TALL, target, prompt }` |
| `scripts/prepare-photos.mjs` | `MAX_BYTES.market = 180_000` |
| `scripts/images.test.mjs` | `market: 230_000`, i 100 id presenti |
| `scripts/draw/market.mjs`, `scripts/make-placeholders.mjs` | Segnaposto: fondo del colore della città, icona della categoria nel terzo alto, titolo e "PLACEHOLDER" |
| `scripts/missing-photos.mjs` | Accetta il tipo come argomento, `plan` se manca |
| `package.json` | `"photos:missing:market"`; `photos:missing` resta per Plans |

**I prompt** chiedono: foto realistica di un annuncio usato, quantità, colori e segni uguali alla descrizione; soggetto tra il 15% e il 55% dell'altezza (fino al 62% per le cose alte) e nell'80% centrale; 40% inferiore calmo per il testo; 12% superiore libero; niente persone, mani, scritte, marchi, prezzi o dati personali; libri con copertine lisce, senza titoli inventati. Non si riusano foto di persone, case o attività.

**Due traguardi distinti**: con i segnaposto il codice è completo e provabile; le immagini vere sono il compito U12, che aspetta gli originali.

## 11. File

**Nuovi**

| File | Contenuto |
|---|---|
| `shared/market/catalog.ts` | Tipi e lettura del catalogo. Solo server, script e test |
| `shared/market/options.ts`, `zones.ts`, `money.ts`, `pickup.ts`, `texts.ts`, `script.ts` | Categorie, condizioni e motivi di segnalazione; zone; valute e formato; giorni e parole; testi; frasi dei personaggi e domande suggerite |
| `shared/market/*.test.ts` | Catalogo, valute, date, frasi |
| `convex/market.ts`, `marketChats.ts`, `marketBots.ts`, `marketAdmin.ts` | Sezione 5 |
| `convex/model/market.ts`, `marketChats.ts`, `marketViews.ts` | Regole, chat, viste |
| `convex/market.test.ts`, `marketChats.test.ts`, `marketBots.test.ts`, `marketSafety.test.ts` | |
| `src/screens/market/` | `MarketFeed`, `ListingCard`, `MarketFilters`, `store.ts`, `ListingDetail`, `Gallery`, `Seller`, `Compose`, `MarketChats`, `MarketChat`, `ListingForm`, `ListingPreview`, `NewListing`, `EditListing`, `MyItems`, `ReportListing`, `MarketTabs`, con i loro `.module.css` |
| `src/lib/useCards.ts` | I due hook oggi in `PlansFeed.tsx` |
| `scripts/draw/market.mjs`, `public/market/*.webp` | Segnaposto |
| `tests/e2e/market.spec.ts` | Sezione 13 |

`catalog.ts` importa il JSON, quindi `src/` non può importarlo e nemmeno gli altri file di `shared/market/`, che `src/` usa. La domanda `special` di un annuncio arriva al telefono dal server, in `market.get` e `marketChats.get`.

**Da modificare**

| File | Perché |
|---|---|
| `convex/schema.ts`, `convex/model/errors.ts`, `convex/model/validators.ts` | Tabelle, errori, viste |
| `convex/demo.ts`, `convex/cleanup.ts` | Mondo demo; pulizia ed eliminazione |
| `convex/hostile.test.ts`, `privacy.test.ts`, `deletion.test.ts`, `cleanup.test.ts`, `demo.test.ts`, `test.helpers.ts` | Le funzioni nuove nei controlli esistenti |
| `shared/brand.ts`, `limits.ts`, `validate.ts`, `catalog.ts` | Nome, limiti, validazione, etichetta di `spam` |
| `src/App.tsx`, `src/lib/section.ts`, `errors.ts`, `seen.ts` | Percorsi, sezione, testi, avviso visto |
| `src/components/SectionBar`, `DemoBanner`, `BesideApp`, `SafetySheet` | Quarta sezione |
| `src/screens/home/Home`, `join/Join`, `profile/Profile`, `profile/ChangeCity` | Porta e ritorni |
| `src/screens/plans/PlansFeed.tsx`, `Avatar.tsx` | Hook condivisi; `Avatar` si sposta in `src/components/` |
| `scripts/*`, `package.json`, `docs/IMAGES.json` | Sezione 10 |

`convex/safety.ts` e `convex/profiles.ts` non dovrebbero cambiare. `convex/model/plans.ts` riguarda gli appuntamenti delle missioni: non c'entra. Nessuna libreria nuova. Nessun cambiamento a `scripts/site-headers.ts`: immagini e connessioni sono già ammesse.

## 12. Compiti

Ogni compito finisce con `npm run check` verde. Da U6 in poi anche `npm run e2e` e gli screenshot a 390×844 e 360×640. I test esistenti non si indeboliscono: dove contano tre porte o tre voci diventano quattro, e lo si dice.

### Si può fare subito

- [x] **U1. Regole pure.** Dipende da: niente.
  `shared/market/*`, limiti, `MARKET_NAME`, validazioni.
  *Accettazione*: i test coprono ogni regola della sezione 9; ogni riga della tabella 3.7, a mezzanotte, a fine mese, a fine anno e nei cambi d'ora, con città davanti e dietro UTC; `isPrice` rifiuta 0, negativi, decimali, `NaN` e oltre il massimo; formato di tutte e 6 le valute; ogni frase di 8.2 per tutti i 100 annunci è completa e senza segnaposto; nessun file di `src/` importa il catalogo.
  Commit: `Add the UniMarket catalogue rules`
- [x] **U2. Registro immagini e segnaposto.** Dipende da: U1.
  *Accettazione*: `npm run photos:list` e `npm run photos:placeholders` aggiungono 100 voci e 100 file; il confronto con prima mostra **zero** voci, metà o immagini esistenti cambiate; `npm run photos:missing:market` ne elenca 100 ed esce con errore; `npm run photos:missing` si comporta come prima.
  Commit: `Register the UniMarket pictures with placeholders`
- [x] **U3. Annunci sul server.** Dipende da: U1.
  Sezioni 4 (tutte e sei le tabelle), 5 (tutto `market.*`), 6.
  *Accettazione*: un test per ogni riga delle transizioni, ogni errore, ogni limite; stesso `requestId` due volte = un annuncio; `version` vecchia = `STALE` e niente cambia; un file non JPEG o oltre il limite non lascia né file né riga; una foto altrui o già usata non si attacca; annunci di altri mondi e città assenti; `hostile.test.ts` comprende tutte le funzioni nuove.
  Commit: `Add UniMarket listings on the server`
- [x] **U4. Chat sul server.** Dipende da: U3.
  Sezione 5 (`marketChats.*`), 3.5, 6.
  *Accettazione*: due acquirenti hanno due chat e non si leggono; riscrivere riapre la stessa; niente chat nuova su un annuncio chiuso, quella esistente vive 7 giorni e poi si legge soltanto; ogni riga dei cambiamenti compare a tutti gli acquirenti con una scrittura sola e non a chi è arrivato dopo; puntino acceso e spento; chi non c'entra riceve lo stesso "non c'è"; limiti.
  Commit: `Add UniMarket chats on the server`
- [x] **U5. Sicurezza, eliminazione, pulizia.** Dipende da: U4.
  Sezione 7.
  *Accettazione*: test per blocco e sblocco nei due ruoli; profilo nascosto; segnalazioni 1, 2, 3 e doppia dalla stessa persona; `marketAdmin.setHidden`; account eliminato di chi vende e di chi compra, con più di `PURGE_BATCH` righe (non resta testo, messaggio, foto, file); scadenza, 30 giorni, bozze; mondo demo svuotato con le foto caricate.
  Commit: `Make UniMarket respect blocks, reports, deletion and cleanup`
- [x] **U6. Quarta sezione e feed.** Dipende da: U2, U3.
  Sezioni 3.1 e 3.2; `Avatar` e hook condivisi.
  *Accettazione*: quattro porte e quattro voci leggibili a 360 px, senza scorrimento orizzontale anche a 320; la sezione si ricorda; iscrizione, dimostrazione e cambio di città tornano a `/market`; indirizzi senza profilo → porta; filtri, posizione, vuoti; foto verticali, quadrate e orizzontali; tastiera sul computer; le altre tre sezioni invariate, con i loro E2E verdi. Se la dimostrazione è ancora vuota si prova con annunci creati dal test.
  Commit: `Open the UniMarket section with its feed`
- [x] **U7. Annuncio e chi vende.** Dipende da: U6.
  Sezioni 3.3 e 3.4.
  *Accettazione*: ogni riga della tabella dei pulsanti; galleria con dito, tastiera e lettore di schermo; altri annunci; nessun elemento di matching; segnalazione che fa sparire l'annuncio; "This isn't here anymore." identico in tutti i casi.
  Commit: `Show a listing and who is selling it`
- [x] **U8. Pubblicare e gestire.** Dipende da: U7.
  Sezione 3.6.
  *Accettazione*: oggetto e kit, vendita e regalo, 1 e 5 foto; anteprima uguale alla scheda; avviso prima di pubblicare; doppio tocco; caricamento fallito e riprovato; errore senza perdita di dati; modifica, stati, rinnovo, rimozione; conflitto tra due schede.
  Commit: `Let people sell and give things away`
- [x] **U9. Chat nell'app.** Dipende da: U8, U4.
  Sezione 3.5.
  *Accettazione*: due browser si scrivono in diretta; righe di sistema; annuncio che cambia, si vende e sparisce mentre si guarda; tastiera del telefono che non copre il campo; puntino; promemoria di sicurezza una volta sola.
  Commit: `Add the UniMarket chats`
- [x] **U10. Dimostrazione.** Dipende da: U5, U9.
  Sezione 8.
  *Accettazione*: 10 annunci per città in un mondo nuovo e nessuno in `"real"`; niente scade in 24 ore con l'orologio finto; ogni domanda ha la sua risposta; primo, secondo e terzo testo libero; con orologio finto tre personaggi diversi entro 60 secondi; vendere, riservare, bloccare, eliminare il mondo o l'account a metà ferma tutto; stato mai cambiato da un personaggio; nessuna risposta in `"real"` né tra due persone vere nella dimostrazione; mediana di `demo.start` su 10 avvii, prima e dopo.
  Commit: `Fill the demo with listings and people who write`
- [x] **U11. Percorsi completi e documenti.** Dipende da: U10.
  Tutta la sezione 13, comprese build e peso. Documenti: README (quattro sezioni, cosa è simulato, regole, limiti), `docs/HOW_IT_WORKS.md` (una sezione: chat unica per acquirente, cambiamenti, foto in una transazione), `docs/TEST_NOTES.md` (solo risultati veri), `docs/CREDITS.md` (immagini da generare), AGENTS.md (costruita; manca U12). ROADMAP, NIGHT e PLANS_ROADMAP restano come sono.
  Commit: `Cover UniMarket end to end and document it`

### Aspetta le immagini del team

- [ ] ⏳ **U12. Immagini definitive.** Dipende da: U2 e dai 100 originali in `photos-inbox/`, creati fuori da questi compiti con i prompt del catalogo.
  `npm run photos`, poi si guardano **tutte** e 100: nel feed a 390×844, nella pagina e in miniatura. Quantità e colori come nella descrizione, soggetto intero, testo leggibile, nessuna scritta, marchio, persona. Quelle sbagliate si rigenerano; non si cambia il CSS per una sola immagine, né la descrizione per coprire un'immagine sbagliata.
  *Accettazione*: `npm run photos:missing:market` senza errori; `npm run check` e `npm run e2e` verdi; `docs/CREDITS.md` aggiornato; elenco delle immagini rifatte nel riepilogo.
  Commit: `Use the final UniMarket pictures`

## 13. Verifiche

**Server** (`convex-test`, orologio finto): regole, permessi, stati, limiti, dimostrazione, pulizia. Non prova la simultaneità vera.

**Browser** (`tests/e2e/market.spec.ts`, elementi per ruolo e testo; le persone vere usano città non impegnate da `plans.spec.ts`: madrid, copenhagen, paris, mumbai; ogni test cerca il proprio titolo):

1. **Demo A**: porta → Try UniMarket → Milano → scorri → filtro Free → apri → chi vende → altro annuncio → Message seller → domanda suggerita → risposta pertinente → testo libero → risposta onesta.
2. **Demo B**: pubblico con due foto → entro 60 secondi tre chat di tre persone → ne apro due → rispondo a una → una frase di chiusura → l'annuncio è ancora disponibile. Attese con limite, nessuna pausa fissa.
3. **Due persone vere**: una pubblica, l'altra trova, scrive, riceve risposta; nessun messaggio automatico; prezzo cambiato, riservato, venduto: l'altra lo vede nella chat senza ricaricare; indietro e di nuovo "Open chat" → la stessa chat.
4. **Due acquirenti** sullo stesso annuncio: due chat, nessuno vede l'altra.
5. **Insieme** (`Promise.all`, 5 volte, come `concurrency.spec.ts`): due primi messaggi dello stesso acquirente da due schede → una chat; "sold" contro primo messaggio → uno dei due esiti della sezione 6, mai altro; due modifiche → una vince, l'altra vede l'avviso.
6. Blocco dalla chat: annuncio e chat spariscono a entrambi; sbloccando tornano.
7. Account di chi vende eliminato: annuncio e chat spariscono all'altra persona.
8. Rimozione: l'annuncio dà "This isn't here anymore.", la chat dice che è stato rimosso.
9. Indirizzi inesistenti, di un altro mondo e senza profilo.
10. Le altre sezioni: porta, navigazione e memoria della sezione con quattro voci.

**Da guardare** a 390×844, 360×640 e 1280×800 (`SHOTS_DIR`): porta, feed (disponibile, riservato, regalo, kit, titolo lungo, prezzo "¥80,000"), filtri, annuncio, modulo con errori, anteprima, chat con righe di sistema, liste piene e vuote. Nessuno scorrimento orizzontale, niente coperto da barre o tastiera.

**Build e peso**: `npm run build && npm run preview`; il JavaScript del primo caricamento resta sotto 200 KB (oggi 115,1) e nessun file di `src/screens/market/` ne fa parte. Una visita a `/plans` non scarica UniMarket e viceversa. Il primo feed non carica più di due foto grandi.

**A mano**, da dichiarare solo se fatte: due telefoni veri; `addPhoto` su rete mobile lenta e sul sito pubblicato; lettore di schermo su feed, modulo e chat.

## 14. Quando è finita

- [ ] U1-U12 spuntati; `npm run check` e `npm run e2e` passano sul commit finale.
- [ ] Una persona nuova, dall'ingresso e senza spiegazioni, trova un oggetto e scrive a chi lo vende.
- [ ] Un annuncio pubblicato nella dimostrazione riceve tre richieste diverse entro 60 secondi e resta come l'ho lasciato.
- [ ] Due persone vere concordano un ritiro senza alcun messaggio automatico.
- [ ] Il mercato reale parte senza annunci inventati.
- [ ] Chi blocca, elimina l'account o toglie un annuncio non lascia tracce visibili all'altra persona, salvo titolo e prezzo di un annuncio rimosso nelle chat aperte, per 30 giorni.
- [ ] `npm run photos:missing:market` non trova segnaposto.
- [ ] Persone, annunci e risposte simulate sono dichiarati nell'app e nel README.
- [ ] Meet Your Local, Housing e Plans si comportano come prima.

Con U1-U11 fatti e U12 no, lo stato corretto è "**completa nel codice, in attesa delle immagini**", non "finita".
