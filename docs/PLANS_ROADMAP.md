# Plans: roadmap della terza sezione di UniLife

Stato: **progettata, non implementata**. Questo file e [`shared/plans/catalog.json`](../shared/plans/catalog.json) sono tutto ciò che esiste oggi. Scritta il 29 dicembre 2026 sul codice del commit `fd7c914`.

Plans è una terza sezione accanto a **Meet Your Local** e **Housing**: si scorrono attività di gruppo della propria città, una per schermata, e si entra nel gruppo con un tocco; oppure se ne crea una. Il team l'ha richiesta dopo le altre roadmap: dove quelle dicono "due sezioni", per Plans vale questo file. Tutto il resto (convenzioni, divieti, comandi) resta in [AGENTS.md](../AGENTS.md).

## 0. Come si usa

1. Leggi le sezioni 1-11 una volta per intero, poi prendi il primo compito non spuntato della sezione 12.
2. Un compito, i suoi test, un commit con il messaggio indicato, la casella spuntata. Il ramo su cui fare push è quello delle istruzioni della sessione; se non ne indicano uno, `main`.
3. Se il codice è cambiato rispetto ai nomi citati qui, segui il codice e mantieni il comportamento. Se è il comportamento a non reggere, fermati e chiedi: non cambiarlo in silenzio.
4. **D1-D10 si fanno subito, con i segnaposto. I1 aspetta le immagini vere.** Non generare immagini durante D1-D10.

"Io" nei testi seguenti è la persona che usa l'app. "Posti" comprende sempre chi organizza.

## 1. Decisioni di prodotto

| Tema | Decisione |
|---|---|
| Nome | **Plans**, provvisorio. Sta in una costante `PLANS_NAME` in `shared/brand.ts`: cambiarlo è una riga |
| Chi | Serve un profilo UniLife, lo stesso di Meet Your Local. Senza profilo: dimostrazione o iscrizione dall'ingresso |
| Entrare | Un solo tasto, **Join**, nella pagina del plan. Nessun match, nessuna approvazione, nessuna missione |
| Dove porta Join | Direttamente nella stanza del gruppo: chi c'è, posti, chat |
| Capienza | Da **3 a 8** persone, compreso chi organizza. Sotto 3 non è un gruppo; sopra 8 una chat così semplice non regge e la dimostrazione non si riempie bene in un minuto. Vale uguale per persone vere e demo |
| Campi per creare | Titolo, descrizione, foto, luogo, giorno, ora, persone in tutto, costo indicativo facoltativo |
| Foto | Facoltativa: senza, si usa quella della città (`/cities/<città>.webp`), già nell'app. Così nessuno si blocca, e la scheda resta visiva |
| Costo | Testo libero corto ("Free", "About €10"). Nessun pagamento. Accanto si legge sempre "indicative" |
| Categoria | Solo nel catalogo, per tenerlo vario e per disegnare i segnaposto. Chi crea non la vede |
| Quando | Da 30 minuti a 30 giorni da adesso, nell'ora della città |
| Limiti | 3 plans aperti organizzati da me, 10 aperti in cui partecipo (compresi i miei). Frenano l'abuso senza altri sistemi |
| Modifiche | Un plan pubblicato non si modifica: chi è entrato ha detto sì a quello. C'è un'anteprima prima; dopo si annulla e si rifà |
| Chi organizza | Può togliere una persona e annullare il plan. Non può uscire: annulla. Nessun co-organizzatore né passaggio di ruolo |
| Chi partecipa | Può uscire fino all'inizio; il posto torna libero. Può rientrare se c'è posto. Chi è stato tolto non rientra |
| Dopo l'inizio | Non si entra, non si esce, non si annulla. La chat resta aperta 24 ore, poi si legge soltanto |
| Conservazione | Plan, messaggi, partecipanti e foto spariscono 7 giorni dopo l'inizio, anche se annullato |

**Fuori**: pagamenti, consigli con AI, ricerca e filtri, lista d'attesa, commenti, like, condivisione, notifiche push, contatore dei non letti, posizione dal vivo, timbri o missioni collegate, plans ricorrenti, modifica dopo la pubblicazione. Nessuna libreria nuova: bastano quelle installate.

## 2. Punti delicati, dichiarati

1. **Visibilità del profilo.** In Meet Your Local i filtri "chi può vedermi" e la pausa nascondono una persona. In un gruppo aperto non è possibile: chi apre il plan vede chi c'è. Quindi filtri e pausa **non** si applicano a Plans, e prima di Join e di Publish una riga lo dice (sezione 3.8). Blocchi e segnalazioni valgono sempre.
2. **"Oggi" di sera.** Un'attività di oggi alle 18:00 non è credibile alle 20:00. I plans del giorno 0 che comincerebbero entro 2 ore passano a domani alla stessa ora (sezione 8.1). In una demo aperta di sera la prima scheda può quindi dire "Tomorrow".
3. **Personaggi che non leggono.** Si presentano e scrivono, ma non rispondono al contenuto. La stanza lo dichiara. Dopo il primo messaggio di una persona arriva al massimo una frase neutra.
4. **La demo riempie il gruppo.** Se in quel mondo c'è un secondo telefono, ha posto solo finché non si riempie: è la stessa regola per tutti.
5. **Le stagioni non sono simulate.** Il catalogo usa giorni relativi; un picnic resta un picnic anche a dicembre.
6. **Attività inventate, luoghi veri.** Vedi sezione 9.

## 3. Esperienza

### 3.1 Ingresso e navigazione

- `Home` (`src/screens/home/Home.tsx`): terza porta, stessa forma delle altre due. Titolo "Plans", testo "Small groups, real plans. Pick one and join, or start your own.", immagine `/plans/newyork-central-park-picnic.webp`. Tasti: senza profilo **Try Plans** (sceglie la città con `DemoChoice`, `to="/plans"`) e **Sign up for Plans** (`/join`); con profilo **Open Plans**. I nomi non devono contenere né ripetere "Try the demo" e "Create my profile": i test E2E esistenti cercano quei tasti.
- `Join` oggi finisce sempre su `/discover`. Deve finire su `SECTION_HOME[lastSection()]`, con `rememberSection("plans")` al tocco di "Sign up for Plans". Chi arriva da Meet Your Local non nota differenze.
- `SectionBar`: terza voce **Plans**, allo stesso livello. A 360 px tre voci non stanno con gli spazi attuali: sotto 400 px spazio laterale 9 px, testo 13 px, "Meet Your Local" può andare su due righe. Nessuna voce abbreviata, tagliata o con scorrimento; area di tocco almeno 44 px.
- `src/lib/section.ts`: `Section` diventa `"meet" | "housing" | "plans"`; casa `/plans`; `sectionOf` e `lastSection` riconoscono la terza.
- Barra in basso di Plans, con `Tabs`: **Explore** (`/plans`), **Create** (`/plans/new`), **My plans** (`/plans/mine`).
- `ChangeCity` e `Profile` tornano alla sezione da cui si arriva, non sempre a `/discover`.

| Indirizzo | Schermata | File in `src/screens/plans/` |
|---|---|---|
| `/plans` | Feed | `PlansFeed.tsx` |
| `/plans/new` | Creazione e anteprima | `NewPlan.tsx` |
| `/plans/mine` | I miei plans | `MyPlans.tsx` |
| `/plans/:planId` | Pagina del plan | `PlanDetail.tsx` |
| `/plans/:planId/chat` | Stanza del gruppo | `PlanRoom.tsx` |

Tutte dentro `inside()`, caricate con `lazy`. In `App.tsx` le rotte fisse `new` e `mine` vanno prima di `:planId`. Chi apre un indirizzo di Plans senza profilo passa dall'ingresso, come per le altre schermate interne.

### 3.2 Feed

- Schema di `src/screens/city/CityFeed.tsx`: scorrimento verticale con aggancio, una scheda per schermata, `scroll-snap-stop: always`. Copia lo schema CSS, non generalizzare il componente della città.
- La foto riempie la scheda. Sfumatura scura in basso e solo quattro cose: titolo (max 2 righe), "6 people · 2 spots left", quando ("Today, 18:00", da `meetingTime`), luogo. Tutta la scheda è un collegamento alla pagina del plan. Nessun Join qui: il primo tocco deve far vedere di che si tratta.
- Stati sulla scheda: `Full` se non ci sono posti; `You're going` se ne faccio parte. "1 spot left" al singolare.
- Ordine: inizio più vicino. Il telefono fissa l'ordine alla prima lettura: gli aggiornamenti cambiano i posti sul posto, i plans nuovi si aggiungono in fondo, quelli spariti escono. Così una scheda non salta sotto il dito.
- I plans già cominciati spariscono dal feed appena il telefono se ne accorge (`useNow`), senza aspettare la pulizia.
- Prima immagine con priorità, le altre `loading="lazy"`. Se una foto non carica: sfondo del colore della città, testi leggibili.
- Vuoto: "No plans in Milan yet. Start the first one." con tasto **Create a plan**. Dopo l'ultima scheda: "That's everything for now." con lo stesso tasto.
- **Computer**: la stessa cornice da telefono di Meet Your Local, centrata, non una griglia. Rotella, trackpad e tasti ↑ ↓ scorrono una scheda; `Invio` la apre. `BesideApp` per questa sezione dice "Use ↑ and ↓ to browse plans" invece delle frecce destra e sinistra.
- `prefers-reduced-motion`: aggancio senza scorrimento animato.

### 3.3 Pagina del plan

Dall'alto: foto (metà schermo, con freccia indietro), titolo, quando, luogo con collegamento a Maps (`mapsLink` se ci sono le coordinate, altrimenti solo testo), "About €8 · indicative" se c'è, descrizione, "4 of 6 going · 2 spots left", poi **Organised by** e **Going**: foto, nome e un tocco per il profilo. In basso, sempre visibile, il tasto:

| Situazione | Tasto o testo |
|---|---|
| Posto libero, non ne faccio parte | **Join**, con sotto l'avviso di visibilità |
| Ne faccio parte | **Open group chat** |
| Pieno | "This plan is full", tasto spento |
| Annullato | "This plan was cancelled", nessun tasto |
| Cominciato | "This plan has started", nessun tasto. Se ne faccio parte, **Open group chat** |
| Sono stato tolto | "You can't join this plan" |
| Altra città | "Switch to Paris to join", porta a cambio città |
| Senza foto | **Add a photo to join**, apre `AddPhoto` e poi torna qui |

Per i plans demo del catalogo, sotto la descrizione: "Made-up plan for the demo. The picture is an illustration." Deriva dal campo `simulated` della risposta, non da un controllo nella schermata.

### 3.4 Profilo di una persona nel gruppo

Un `Sheet` con: foto, nome, età non mostrata (l'app non la raccoglie), "From Lyon, France", università, lingue, interessi, badge studente, ruolo in città ("Local" / "New in Milan"). **Non** compaiono prompt, frasi da matching, complimenti, contatori, sì/no. In demo la riga "Simulated person". In fondo il menu con `SafetySheet` (blocca, segnala); se organizzo io e il plan non è iniziato, anche **Remove from plan**, con conferma. Chi guarda sé stesso ha un collegamento a `/profile` e nessun menu.

### 3.5 Stanza del gruppo

- Intestazione compatta: miniatura, titolo (apre la pagina del plan), quando, luogo, avatar toccabili, "5 of 6 · 1 spot left" o "Full". Si aggiorna da sola.
- Sotto, la chat, con lo schema di `src/screens/chat/Chat.tsx` (`useVisibleHeight`, scorrimento in basso). Ogni messaggio altrui ha foto piccola e nome, perché siamo in tanti. Le righe di sistema ("Marco joined", "Marco left", "Marco was removed", "The plan was cancelled") sono centrate e piccole.
- Ultimi 100 messaggi, massimo 500 caratteri, come le altre chat. Chi entra vede anche quelli precedenti.
- Menu: **Leave plan** per chi partecipa, **Cancel plan** per chi organizza, sempre con conferma. Uscendo si torna alla pagina del plan.
- Se c'è almeno una persona simulata: "People here are simulated. They join and write on their own, and don't read your messages."
- Alla prima apertura, `SafetyReminder` ("Meet in public. Tell a friend.") con una chiave propria.
- Se perdo l'accesso mentre guardo (tolto, bloccato): "You're no longer in this plan" e ritorno al feed. Mai messaggi residui a schermo.

### 3.6 Creazione

Una sola schermata che scorre, con `Field`, `Button` e gli stessi selettori di giorno e ora di `src/screens/meet/PlanSheet.tsx`.

| Campo | Regola |
|---|---|
| Title | 3-50 caratteri |
| Description | 10-300 |
| Photo | Facoltativa. `prepareImage` e `uploadFile`, come il profilo. Anteprima nel ritaglio vero |
| Place | Un luogo di `PLACES[città]` oppure "Somewhere else" con nome di 2-60 caratteri |
| Day, time | Nell'ora della città. Predefinito: domani alle 18:00 |
| People in total | Contatore 3-8, predefinito 6. Sotto: "Including you: 5 spots for others" |
| Cost | Facoltativo, massimo 30 |

**Preview** mostra la scheda come nel feed; **Publish** pubblica, **Edit** torna senza perdere nulla. Errori accanto ai campi. Se Publish fallisce i dati restano. `Button` è occupato durante l'invio, quindi un doppio tocco non crea due plans. Dopo: stanza del gruppo, con "Your plan is live. People can join now."

### 3.7 I miei plans

Due gruppi: **Coming up** (aperti, per ora) e **Earlier** (cominciati o annullati, fino alla cancellazione). Ogni riga: miniatura, titolo, quando, posti, "You organise" se è mio, "Cancelled" se annullato. Un tocco apre la stanza. Vuoto: "Nothing planned yet." con **Explore plans**.

### 3.8 Testi

In inglese, tutti in `shared/plans/texts.ts` se usati in più punti. Quelli che decidono qualcosa:

- Prima di Join: "Everyone who opens this plan can see your profile."
- Prima di Publish: "Everyone in Milan can see this plan and your profile."
- Uscire: "Leave this plan? Your spot opens up for someone else."
- Annullare: "Cancel this plan? Everyone in the group will see it. You can't undo this."
- Togliere: "Remove Marco? They can't join this plan again."
- Blocco, aggiunta a `SafetySheet`: "If you share a plan, one of you leaves it: them if you organise it, you if you don't."
- Plan con solo chi organizza, a inizio passato: "Nobody joined this time."

## 4. Dati

`convex/model/plans.ts` **esiste già** e riguarda gli appuntamenti delle missioni: non toccarlo e non riusarne il nome. Qui i file si chiamano `convex/plans.ts` (funzioni pubbliche), `convex/model/groupPlans.ts` (regole) e `convex/planBots.ts` (demo).

Tre tabelle nuove in `convex/schema.ts`. `world` funziona come nelle altre: `"real"` o l'id del mondo demo.

```ts
plans: defineTable({
  world,
  cityId: cityValidator,
  organiserId: v.id("profiles"),
  title: v.string(),
  description: v.string(),
  photo: v.optional(photoValidator),            // missing = the picture of the city
  place: v.object({ name: v.string(), address: v.optional(v.string()), lat: v.optional(v.number()), lng: v.optional(v.number()) }),
  startsAt: v.number(),
  capacity: v.number(),
  memberCount: v.number(),                      // organiser included; changes in the same transaction as planMembers
  costNote: v.optional(v.string()),
  status: v.union(v.literal("open"), v.literal("cancelled"), v.literal("past")),
  catalogId: v.optional(v.string()),            // only for the plans of the demo catalogue
})
  .index("by_world", ["world"])
  .index("by_place_time", ["world", "cityId", "status", "startsAt"])
  .index("by_status_startsAt", ["status", "startsAt"])
  .index("by_organiser", ["organiserId", "status"]),

planMembers: defineTable({
  world,
  planId: v.id("plans"),
  profileId: v.id("profiles"),
  status: v.union(v.literal("joined"), v.literal("left"), v.literal("removed")),
})
  .index("by_world", ["world"])
  .index("by_plan", ["planId", "status"])
  .index("by_plan_profile", ["planId", "profileId"])
  .index("by_profile", ["profileId", "status"]),

planMessages: defineTable({
  world,
  planId: v.id("plans"),
  from: v.id("profiles"),
  kind: v.union(v.literal("text"), v.literal("joined"), v.literal("left"), v.literal("removed"), v.literal("cancelled")),
  text: v.string(),                             // empty unless kind is "text"
})
  .index("by_world", ["world"])
  .index("by_plan", ["planId"])
  .index("by_from", ["from"]),
```

- Una sola riga `planMembers` per coppia plan-persona: rientrare aggiorna quella. Anche chi organizza ha la sua.
- **Pieno** non è uno stato salvato: è `memberCount === capacity`.
- **Cominciato** è `startsAt <= adesso`. Il server lo controlla in ogni mutazione con `Date.now()`; nelle query no: restituiscono `startsAt` e decide il telefono. La pulizia ogni 15 minuti porta `open` a `past`.

```mermaid
stateDiagram-v2
  [*] --> open: create
  open --> cancelled: cancel, o account eliminato, prima dell'inizio
  open --> past: pulizia, dopo l'inizio
  cancelled --> [*]: 7 giorni dopo l'inizio
  past --> [*]: 7 giorni dopo l'inizio
```

**Limiti** in `shared/limits.ts`: `PLAN_MIN_PEOPLE 3`, `PLAN_MAX_PEOPLE 8`, `PLAN_TITLE_MIN 3`, `PLAN_TITLE_MAX 50`, `PLAN_TEXT_MIN 10`, `PLAN_TEXT_MAX 300`, `PLAN_COST_MAX 30`, `PLAN_SOONEST_MS` 30 min, `PLAN_LATEST_MS` 30 giorni, `PLANS_ORGANISED_MAX 3`, `PLANS_JOINED_MAX 10`, `PLANS_SHOWN 50`, `PLAN_CHAT_AFTER_MS` 24 ore, `PLAN_KEEP_MS` 7 giorni. Le verifiche dei testi stanno in `shared/validate.ts` e le usano sia il modulo sia il server.

## 5. Funzioni del server

Tutte in `convex/plans.ts`, con `token`, `args` e `returns`. Le regole stanno in `convex/model/groupPlans.ts`, così persone e personaggi passano dallo stesso codice.

| Funzione | Cosa fa |
|---|---|
| `list` query `{token}` | Plans `open` del mio mondo e della mia città attiva, da `by_place_time`, massimo 50. Toglie quelli con una persona bloccata in un verso o nell'altro e quelli di un organizzatore `hidden`. Restituisce città e schede: id, titolo, foto, luogo, `startsAt`, `capacity`, `memberCount`, `mine`, `joined`, `simulated` |
| `get` query `{token, planId}` | Tutto per pagina e stanza, comprese le persone (id, nome, foto, `organiser`, `simulated`), il mio stato, `chatClosesAt`. `null` se non è visibile |
| `person` query `{token, planId, profileId}` | Profilo della sezione 3.4. Solo se vedo il plan e quella persona ci sta adesso |
| `mine` query `{token}` | I plans in cui sono `joined`, con le mie informazioni. Nessun plan da cui sono uscito |
| `messages` query `{token, planId}` | Ultimi 100, solo se sono `joined`; altrimenti `null`. Senza quelli di persone bloccate in un verso o nell'altro: serve nei plans annullati o cominciati |
| `create` mutation | Controlla tutto (sotto), crea plan e riga di chi organizza, in demo avvia il riempimento. Restituisce `planId` |
| `join` mutation `{token, planId}` | Sezione 6 |
| `leave` mutation `{token, planId}` | Solo `joined`, non chi organizza, prima dell'inizio. Riga `left`, contatore −1, messaggio |
| `remove` mutation `{token, planId, profileId}` | Solo chi organizza, prima dell'inizio, non sé stesso. Riga `removed`, contatore −1, messaggio |
| `cancel` mutation `{token, planId}` | Solo chi organizza, prima dell'inizio. `cancelled` e messaggio. Ripetuta: nessun effetto |
| `send` mutation `{token, planId, text}` | Solo `joined`; `validateMessage`; fino a `startsAt + 24 h`, anche se annullato |

**`create` controlla**: profilo con foto e non `hidden`; città presa dal profilo, mai dal telefono; testi nei limiti dopo `trim`; capienza intera; `startsAt` intero e nei limiti; luogo dato come `placeKey` (nome, indirizzo e coordinate li mette il server da `PLACES`) **oppure** `placeName`; foto solo come `storageId`, valida con `isNewImage`; non più di 3 plans organizzati e 10 in tutto.

**Visibilità** (`canSeePlan`): stesso mondo; nessun blocco tra me e una persona del gruppo, tranne che ne faccia già parte; `open`, oppure ne faccio parte. Un plan cominciato resta visibile a tutti solo finché la pulizia non lo passa a `past`. Chi è stato tolto vede il plan aperto nel dettaglio con "You can't join this plan", ma non nel feed.

**Foto**: `photoUrl` accetta già `storageId` e `path`. Senza foto la risposta usa `/cities/<cityId>.webp`. `isFileTaken` in `convex/model/photos.ts` deve guardare anche `plans`, altrimenti un file si potrebbe attaccare due volte e cancellare due volte.

**Errori** nuovi in `convex/model/errors.ts` e `src/lib/errors.ts`:

| Codice | Testo |
|---|---|
| `PLAN_FULL` | "Someone just took the last spot." |
| `PLAN_CLOSED` | "This plan isn't open anymore." |
| `PLAN_LIMIT` | "You already have a lot of plans. Leave or cancel one first." |
| `PLAN_TIME` | "Pick a time between 30 minutes and 30 days from now." |
| `PLAN_PHOTO` | "Add a photo of yourself first, so the group can recognise you." |

"Non esiste", "altro mondo" e "bloccato" danno lo stesso `NOT_FOUND`. Una persona tolta che prova a entrare riceve `NOT_AVAILABLE`, il cui testo oggi è vuoto: la schermata mostra la frase della sezione 3.3.

## 6. Posti e simultaneità

`joinPlan(ctx, profile, planId)`, in quest'ordine e in una sola mutazione:

1. Legge il plan: stesso mondo, altrimenti `NOT_FOUND`.
2. Se sono già `joined`: fine, senza errore e senza secondo messaggio. Un tocco ripetuto non fa danni.
3. `open` e non cominciato, altrimenti `PLAN_CLOSED`. Se sono `removed`: `NOT_AVAILABLE`.
4. Profilo con foto (`PLAN_PHOTO`), non `hidden`, città attiva uguale a quella del plan.
5. Nessun blocco nei due versi con ogni persona presente: `NOT_FOUND`.
6. Meno di 10 plans aperti: `PLAN_LIMIT`.
7. `memberCount < capacity`, altrimenti `PLAN_FULL`.
8. Scrive la riga `joined`, `memberCount + 1`, il messaggio `joined`.

Due persone sull'ultimo posto: le due mutazioni leggono e scrivono lo stesso documento `plans`, quindi Convex ne ripete una, che rilegge il plan pieno e fallisce con `PLAN_FULL`. Non servono blocchi o code, a una condizione: `memberCount` si legge e si scrive **solo** dentro queste mutazioni. Entrare, uscire, togliere, annullare ed eliminare l'account passano da un'unica funzione che cambia il contatore insieme alla riga.

`convex-test` esegue le mutazioni una alla volta e **non** dimostra la simultaneità: serve l'E2E con due browser (sezione 13).

## 7. Sicurezza, account e pulizia

- **Blocco** (`blockPerson` in `convex/safety.ts`, usato anche da `report`): per ogni plan `open` che abbiamo in comune, se organizzo io la persona esce come `removed`, altrimenti esco io come `left`. Il messaggio di sistema non dice il perché. Nei plans annullati o passati nessuno viene spostato, ma ciascuno non vede più i messaggi dell'altro. Sbloccare non fa rientrare nessuno.
- **Segnalazione**: motivi e soglia attuali. Un profilo `hidden` non crea, non entra e i suoi plans aperti spariscono dal feed; chi è già dentro li vede e può uscire. Non c'è una segnalazione del solo plan: si segnala chi organizza.
- **Eliminazione dell'account** (`deleteMe`): nella stessa mutazione, i plans `open` che organizzo diventano `cancelled` **e vengono svuotati** (titolo "Cancelled plan", descrizione, luogo, costo e foto cancellati, file compreso); i plans `open` in cui partecipo perdono la mia riga e il contatore scende. Sono al massimo 10, quindi ci stanno. Poi `purgeProfile` cancella in sottofondo tutte le mie righe `planMembers`, i miei `planMessages` di ogni tipo e svuota i plans non aperti che ho organizzato. Le schermate devono reggere un `organiserId` senza profilo: "Organised by someone who left UniLife".
- **Cambio città**: i plans già scelti restano in My plans, con l'ora della loro città. Il feed segue la città attiva.
- **Pulizia** in `convex/cleanup.ts`: `sweep` porta a `past` gli `open` cominciati (blocchi di `SWEEP_BATCH`, da `by_status_startsAt`) e cancella i `past` e `cancelled` più vecchi di 7 giorni: messaggi, righe, file, plan, con un tetto per giro e ripresa se resta altro. Nessun cron nuovo.
- **Mondi demo**: le tre tabelle entrano in `WORLD_TABLES`. `deleteFiles` oggi suppone che `row.photo` abbia sempre `storageId`: per i plans può esserci solo `path`, quindi va controllato.
- **Processi demo**: ogni passo programmato rilegge plan e mondo e si ferma se non ci sono, se è annullato, cominciato o pieno. Non serve annullare nulla.
- **Privacy**: nelle risposte solo i campi elencati, costruiti uno per uno come in `convex/model/views.ts`. Nessun testo dei plans nei log.

## 8. Dimostrazione

Nessuna schermata contiene `if (demo)`. Le uniche eccezioni nuove alla sezione 5 di ROADMAP.md, tutte sul server: `plans.create` avvia il riempimento se `world !== "real"`; `join` e `send` chiamano `nudgePlanBots`; le viste espongono `simulated: profile.kind === "bot"`. In `DemoBanner`, che distingue già le sezioni: "Demo: simulated people and plans".

### 8.1 Date sempre utilizzabili

`createWorld` in `convex/demo.ts` crea i 100 plans insieme ai personaggi. Per ognuno, nel fuso della sua città:

```
day      = giorno di oggi in quella città + when.dayOffset
startsAt = cityTime(day, when.time, timeZone)
se startsAt < adesso + 2 ore: un giorno di calendario in più, stessa ora (ripetuto finché serve)
```

`dayOffset` va da 0 a 6, quindi solo il giorno 0 può spostarsi. Il giorno in più si aggiunge al calendario e non come 24 ore, per i cambi d'ora. Un mondo vive 24 ore: anche alla fine restano almeno 6 attività future per città (la prima stesura diceva 8: con gli orari del catalogo, un mondo creato di sera ne conserva 6 o 7). La funzione è pura, `shared/plans/when.ts`.

Il mondo resta isolato: i plans hanno il suo `world`, e un altro mondo non li vede. In `"real"` il catalogo **non** compare mai: lì il feed parte vuoto.

`createWorld` scrive già circa 660 righe; qui se ne aggiungono circa 900 (100 plans, 387 partecipanti, circa 390 messaggi). È sotto i limiti di una mutazione Convex, ma **misura la durata** di `demo.start` prima e dopo e riportala. Se supera il secondo, sposta i plans in una mutazione interna programmata subito dopo; il feed mostra il caricamento finché non ci sono.

### 8.2 Chat già viva

Ogni plan del catalogo nasce con le righe `joined` di tutti e tre messaggi: chi organizza (`HOSTS`) e i primi due partecipanti (`INTROS`); con un solo partecipante, due. Quando entra una persona vera, dopo 3 secondi uno dei personaggi dà il benvenuto (`WELCOMES`). Dopo il suo **primo** messaggio, 4 secondi, una frase neutra (`NODS`). Poi silenzio. I posti rimasti non si riempiono da soli: restano per chi prova la demo.

### 8.3 Il plan creato da me si riempie in meno di 60 secondi

`fillTimeline(capacity)`, pura, in `shared/plans/fill.ts`. Con `n = capacity - 1` personaggi e `i` da 0:

```
passo          = min(9000, 36000 / (n - 1))
ingresso(i)    = 6000 + i * passo
saluto(i)      = ingresso(i) + 3000
entusiasmo 1   = ultimo saluto + 4000
entusiasmo 2   = entusiasmo 1 + 5000
```

| Persone in tutto | Personaggi | Ultimo ingresso | Fine |
|---|---|---|---|
| 3 | 2 | 15 s | 27 s |
| 6 | 5 | 42 s | 54 s |
| 8 | 7 | 42 s | 54 s |

- `create` programma il primo passo (`internal.planBots.step`); ogni passo programma il successivo con `runAt(createdAt + istante)`, così i ritardi non si sommano. Funziona anche se chiudo l'app.
- **Chi**: personaggi della stessa città, non bloccati, non già nel plan, senza un altro plan entro 4 ore. Alternati tra `local` e `new`, partendo da un punto calcolato dall'id del plan: stesso plan, stesse persone; plan diversi, gruppi diversi. Se quelli liberi non bastano, si ignora la regola delle 4 ore.
- Entrano con `joinPlan` e scrivono con `sendToPlan`, le stesse funzioni delle persone. Se un'altra persona occupa un posto, il riempimento si ferma quando il plan è pieno; un personaggio che trova `PLAN_FULL` chiude la catena senza errori.
- I due entusiasmi arrivano da personaggi diversi già nel gruppo. Se annullo, si ferma tutto.
- Se tolgo un personaggio, il posto resta libero: nessuno lo rimpiazza dopo l'ultimo ingresso previsto.

### 8.4 Le frasi

Deterministiche, in `shared/plans/script.ts`. Nessuna AI in esecuzione. Non citano mai titolo, descrizione, luogo o messaggi: i personaggi non li hanno letti. In un plan ogni frase esce una volta sola: il personaggio numero `k` usa la frase `(inizio + k) mod lunghezza`, con `inizio` calcolato dall'id, e ogni elenco è più lungo del numero di volte in cui serve.

`{name}` è il nome del personaggio; `{city}` la città da cui viene, solo nelle frasi riservate a chi ha ruolo `new`; `{when}` è "tonight" (oggi, dalle 17), "today", "tomorrow", il giorno della settimana entro 6 giorni, altrimenti "it". Le frasi con `{when}` si usano solo nel plan creato da me: nella chat già viva invecchierebbero.

- **INTROS**. I primi due personaggi `new` che entrano usano, in ordine, le due frasi riservate a loro; tutti gli altri seguono l'elenco comune con la regola qui sopra. Elenco comune: "Hi, I'm {name}, looking forward to meeting you!" · "Hey everyone! Excited for {when}!" · "{name} here. I'm in!" · "Hello! First time doing something like this, happy to be here." · "Hi all, count me in 🙌" · "Hey! {name} here, nice to meet you all." · "Yes! I needed a plan like this." · "Hello hello, {name} joining the party." · "Hi! I don't know anyone here yet, so perfect." Riservate ai `new`: "Hi, I'm {name}, from {city} originally. Nice to meet you!" · "Hey, {name} here. Still new in town, so this is great."
- **HOSTS**: "Hi everyone, glad you're here! Ask me anything." · "Welcome! Say hi so we know who's who." · "Hey all, {name} here. Happy to have you!" · "Hi! Small group, good company. See you there." · "Welcome in! I'll be there a few minutes early."
- **WELCOMES**: "Welcome! Glad you're coming." · "Hey, good to have you here!" · "Nice, one more! Welcome." · "Welcome to the group 👋"
- **NODS**: "Nice! See you there." · "Good to have you with us!" · "Can't wait to meet everyone." · "This is going to be fun."
- **EXCITED**: "What a nice group. Can't wait!" · "We have a full crew, love it!" · "So excited for {when}!" · "See you all there 😄" · "This is going to be a good one." La seconda solo se il plan è pieno.

## 9. Il catalogo delle 100 attività

[`shared/plans/catalog.json`](../shared/plans/catalog.json), 10 per città. Nuove: nessuna è una missione di Meet Your Local.

| Campo | Significato |
|---|---|
| `id` | Stabile, `<città>-<nome>`. Non cambiarlo: dà il nome al file |
| `cityId` | Chiave di `CITIES` |
| `title`, `description` | Testo mostrato, in inglese |
| `category` | `food`, `outdoors`, `culture`, `sport`, `nightlife`, `creative`, `games`, `daytrip` |
| `place` | `name`, `address`, `lat`, `lng` |
| `sources` | Pagine che descrivono il luogo |
| `capacity` | Persone in tutto, chi organizza compreso |
| `costNote` | Indicazione inventata, parte della simulazione |
| `when` | `dayOffset` 0-6 e `time`: sezione 8.1 |
| `organiser`, `participants` | `demoId` di `shared/demoPeople.ts`, tutti della stessa città. Chi organizza è sempre un `local` |
| `image` | `file` da mettere in `photos-inbox/`, `target` servito dall'app, misure, `prompt` completo |

- Al momento dell'avvio ogni plan ha almeno 2 persone e almeno 1 posto libero. Ogni personaggio sta in non più di 3 plans, in giorni diversi e mai sia nel giorno 0 sia nel giorno 1, perché il giorno 0 può diventare 1.
- **Verificato il 29 dicembre 2026**: i luoghi esistono e le 105 pagine diverse citate in `sources` si aprivano. Le coordinate vengono da OpenStreetMap, tranne poche prese da riferimenti noti. **Non verificato**: orari, prezzi, prenotazioni, permessi, singoli indirizzi sui siti ufficiali. Per questo le descrizioni non ne promettono.
- Gli eventi sono inventati e i luoghi non li organizzano né li conoscono. L'app lo scrive (sezione 3.3), il README pure.
- `src/` **non deve importare** il catalogo: pesa e contiene i prompt. Lo leggono solo `convex/demo.ts` e `scripts/`, passando da `shared/plans/catalog.ts`, che lo tipizza e in Node richiede `import … with { type: "json" }` (provato con Node 22 ed esbuild 0.27).

## 10. Immagini

100 immagini verticali 1080×1920, una per attività, **non ancora generate**. I prompt chiedono soggetto tra il 15% e il 60% dell'altezza e nel 70% centrale, parte bassa calma e scura per il testo, nessuna scritta, nessun volto riconoscibile: funzionano con qualunque partecipante e reggono il ritaglio quadrato della miniatura.

- **Registro**: `scripts/images.mjs` aggiunge le voci `kind: "plan"`, con `id` `plan-<id>`, `TALL`, `target` e `prompt` dal catalogo. `npm run photos:list` le aggiunge a `docs/IMAGES.json`: le metà A e B già assegnate non cambiano.
- **Pesi**: `plan: 180_000` in `scripts/prepare-photos.mjs`, `230_000` nel test `scripts/images.test.mjs`, come `feed`. In tutto circa 18 MB nella repo.
- **Segnaposto**: `scripts/draw/plan.mjs` disegna colore della città, un simbolo per categoria e la scritta "PLACEHOLDER": devono riconoscersi a colpo d'occhio. L'impronta va in `scripts/placeholders.json`, come per le altre.
- **Quanti ne mancano**: nuovo comando `npm run photos:missing` (`scripts/missing-photos.mjs`): elenca le voci `plan` il cui file è ancora un segnaposto ed esce con errore se ce ne sono. Serve solo a I1, non entra in `npm run check`.
- **Ritaglio nell'app**: feed `object-fit: cover` a tutta scheda; pagina del plan 4:5, `object-position: center 30%`; miniatura quadrata, stessa posizione.
- **Foto delle persone**: `prepareImage` la riduce a 1200 px in JPEG e toglie i metadati; massimo 1 MB, controllato dal server. La sfumatura e il testo devono restare leggibili anche su una foto chiara o orizzontale.
- **Sicurezza**: `scripts/site-headers.ts` permette già immagini del sito e di Convex. Nessun cambio.

Quando ci sono gli originali (PNG, JPG, WebP o AVIF, con il nome di `image.file`):

```bash
npm run photos
```

```bash
npm run photos:missing
```

Le immagini mancanti tengono il segnaposto, e si può ripetere quando si vuole.

## 11. File

**Nuovi**

| File | Contenuto |
|---|---|
| `shared/plans/catalog.ts`, `catalog.test.ts` | Tipi e accesso al catalogo; tutte le regole della sezione 9 |
| `shared/plans/when.ts`, `fill.ts`, `script.ts`, `texts.ts` + test | Date, tempi, frasi, testi condivisi |
| `convex/plans.ts`, `convex/model/groupPlans.ts`, `convex/planBots.ts` | Funzioni pubbliche, regole, personaggi |
| `convex/plans.test.ts`, `convex/planBots.test.ts` | Test del server |
| `src/screens/plans/` | Le cinque schermate, `PlansTabs.tsx`, `PlanPerson.tsx`, `PlanCard.tsx` (feed e anteprima), con i loro `.module.css` |
| `scripts/draw/plan.mjs`, `scripts/missing-photos.mjs` | Segnaposto, controllo finale |
| `tests/e2e/plans.spec.ts` | Percorsi nel browser |

**Da modificare**: `convex/schema.ts`, `convex/demo.ts`, `convex/safety.ts`, `convex/profiles.ts` (`deleteMe`), `convex/cleanup.ts`, `convex/hostile.test.ts` (elenca ogni funzione pubblica), `convex/test.helpers.ts`, `convex/model/errors.ts`, `convex/model/photos.ts`, `shared/brand.ts`, `shared/limits.ts`, `shared/validate.ts`, `src/App.tsx`, `src/lib/section.ts`, `src/lib/errors.ts`, `src/components/SectionBar.tsx`, `BesideApp.tsx`, `DemoBanner.tsx`, `SafetySheet.tsx`, `SafetyReminder.tsx`, `src/screens/home/Home.tsx`, `src/screens/join/Join.tsx`, `src/screens/profile/ChangeCity.tsx`, `Profile.tsx`, `scripts/images.mjs`, `prepare-photos.mjs`, `make-placeholders.mjs`, `images.test.mjs`, `package.json` (solo `photos:missing`).

**Generati**: `convex/_generated`, `docs/IMAGES.json`, `scripts/placeholders.json`, `public/plans/`.

## 12. Compiti

Ogni compito finisce con `npm run check` verde. Da D6 in poi anche `npm run e2e` e gli screenshot a 390×844 e 360×640. I test esistenti non si indeboliscono: se uno conta "due sezioni" o "due porte", si aggiorna al nuovo numero e lo si dice.

### Si può fare subito

- [x] **D1. Catalogo e regole pure.** Dipende da: niente.
  `shared/plans/*`, limiti, `PLANS_NAME`, validazioni.
  *Accettazione*: i test coprono tutta la sezione 9 (100, 10 per città, id, titoli, file e prompt unici, persone esistenti e della stessa città, capienze, sovrapposizioni, coordinate vicine alla città, fonti https); `when` a mezzanotte, alle 23 e nei cambi d'ora; `fillTimeline` sotto 60 s per ogni capienza da 3 a 8; nessuna frase ripetuta in un plan; "tonight" solo quando è vero; nessun file di `src/` importa il catalogo.
  Commit: `Add the Plans catalogue rules and demo script`
- [ ] **D2. Registro immagini e segnaposto.** Dipende da: D1.
  *Accettazione*: `npm run photos:list` e `npm run photos:placeholders` aggiungono 100 voci e 100 file; nessuna immagine o metà esistente cambia; `npm run photos:missing` ne elenca 100 ed esce con errore.
  Commit: `Register the Plans pictures with placeholders`
- [ ] **D3. Dati e funzioni del server.** Dipende da: D1.
  Sezioni 4, 5, 6. Il feed e il resto funzionano tra persone in `"real"`, senza demo.
  *Accettazione*: test per ogni riga della tabella della sezione 5, per ogni errore e per ogni passo di `joinPlan`; entrare due volte non occupa due posti; uscire libera il posto; chi è fuori non legge i messaggi; `hostile.test.ts` comprende tutte le funzioni nuove; `memberCount` coincide sempre con le righe `joined`.
  Commit: `Add group plans on the server`
- [ ] **D4. Sicurezza, eliminazione, pulizia.** Dipende da: D3.
  Sezione 7.
  *Accettazione*: test per blocco nei due ruoli, profilo nascosto, account eliminato di chi organizza e di chi partecipa (nessun testo, messaggio o file resta), `open` → `past`, cancellazione dopo 7 giorni a blocchi, mondo demo svuotato con foto di entrambi i tipi.
  Commit: `Make plans respect blocks, deletion and cleanup`
- [ ] **D5. Mondo demo e personaggi.** Dipende da: D4.
  Sezione 8.
  *Accettazione*: un mondo nuovo ha 10 plans futuri per città a qualsiasi ora; due mondi non si vedono; `"real"` è vuoto; con orologio finto un plan da 3, 6 e 8 si riempie e finisce entro 60 s; annullare a metà ferma tutto; una seconda persona che prende un posto non fa superare la capienza; durata di `demo.start` misurata e riportata.
  Commit: `Fill the demo with plans and people who join them`
- [ ] **D6. Terza sezione e feed.** Dipende da: D5, D2.
  Sezioni 3.1 e 3.2.
  *Accettazione*: tre porte e tre voci leggibili a 360 px; la sezione si ricorda; dimostrazione e iscrizione arrivano a `/plans`; una scheda per schermata su telefono e computer; tastiera; posti aggiornati senza che le schede saltino; stato vuoto; Meet Your Local e Housing invariate.
  Commit: `Open the Plans section with its feed`
- [ ] **D7. Pagina del plan e persone.** Dipende da: D6.
  Sezioni 3.3 e 3.4.
  *Accettazione*: ogni riga della tabella degli stati; profili senza elementi di matching; Join porta alla stanza; ultimo posto perso con il messaggio giusto e la pagina che si aggiorna.
  Commit: `Show a plan and who is going`
- [ ] **D8. Stanza e i miei plans.** Dipende da: D7.
  Sezioni 3.5 e 3.7.
  *Accettazione*: messaggi e ingressi in diretta su due browser; uscire, togliere, annullare; perdere l'accesso mentre si guarda; tastiera del telefono aperta senza coprire il campo; dichiarazione delle persone simulate.
  Commit: `Add the group chat and my plans`
- [ ] **D9. Creazione.** Dipende da: D8.
  Sezione 3.6.
  *Accettazione*: creare con e senza foto; anteprima uguale alla scheda; dati conservati dopo un errore; in demo il gruppo si riempie davanti agli occhi in meno di 60 s.
  Commit: `Let people create their own plan`
- [ ] **D10. Percorsi completi e documenti.** Dipende da: D9.
  Tutti gli E2E della sezione 13. Documenti: README (tre sezioni, cosa è simulato, regole del server, limiti), `docs/HOW_IT_WORKS.md` (sezione nuova: ultimo posto e riempimento), `docs/TEST_NOTES.md` (risultati veri), `docs/CREDITS.md` (immagini generate), `docs/VIDEO.md` se il team vuole mostrarla; in `docs/PRODOTTO.md` solo un rimando a questo file. ROADMAP e NIGHT restano come sono: sono storia.
  Commit: `Cover Plans end to end and document it`

### Aspetta le immagini del team

- [ ] ⏳ **I1. Immagini definitive.** Dipende da: D2 e dai 100 originali in `photos-inbox/`, creati fuori da questi compiti con i prompt del catalogo.
  Importa, poi guarda **tutte** le 100 nel feed a 390×844 e nella pagina del plan: soggetto intero, testo leggibile, niente scritte, marchi, volti riconoscibili o mani deformi, città credibile. Quelle sbagliate si rigenerano; non si ritocca il CSS per una sola immagine.
  *Accettazione*: `npm run photos:missing` esce senza errori; `npm run check` e `npm run e2e` verdi; elenco delle immagini rifatte nel riepilogo.
  Commit: `Use the final Plans pictures`

## 13. Verifiche

**Server** (`convex-test`): regole, permessi, stati, demo con orologio finto. Non prova la simultaneità.

**Browser** (`tests/e2e/plans.spec.ts`, elementi cercati per ruolo e testo):

1. Dimostrazione: ingresso → Try Plans → New York → scorri → apri → persona → Join → stanza → benvenuto → scrivo → esco → il posto torna libero.
2. Creo un plan da 6: in meno di 60 secondi cinque ingressi, posti che scendono fino a "Full", saluti diversi tra loro. Un'attesa con limite di 60 s, senza pause fisse.
3. Due persone vere: una crea, l'altra trova il plan nella stessa città, entra, si scrivono, chi organizza annulla, l'altra lo vede.
4. **Ultimo posto**: plan da 3 con due persone; altri due browser toccano Join insieme (`Promise.all`). Esattamente uno entra, l'altro legge "Someone just took the last spot.", il conteggio è 3 di 3. Ripetuto 5 volte. Lo schema è in `tests/e2e/concurrency.spec.ts`.
5. Blocco dentro un plan: chi blocca e chi è bloccato non si vedono più.
6. Account di chi organizza eliminato: l'altra persona vede il plan annullato, senza il testo originale.
7. Schermate a 390×844, 360×640 e computer in `screens.ts`: nessuno scorrimento orizzontale, tre voci intere.
8. Un indirizzo di plan inesistente o di un altro mondo dà la stessa pagina "This isn't here anymore."

**Peso**: il JavaScript del primo caricamento resta sotto il limite di 200 KB (vedi `docs/TEST_NOTES.md`), le schermate di Plans si caricano solo quando servono.

**A mano**, dichiarate solo se fatte: due telefoni veri, tastiera aperta nella chat, lettore di schermo sul feed.

## 14. Quando è finita

Plans è **finita** quando tutte queste cose sono vere insieme:

- [ ] D1-D10 e I1 sono spuntati; `npm run check` e `npm run e2e` passano sul commit finale.
- [ ] Una persona nuova, dall'ingresso e senza spiegazioni, entra in un gruppo e scrive un messaggio.
- [ ] Un plan creato nella dimostrazione si riempie, con saluti, entro 60 secondi.
- [ ] Due persone vere fanno lo stesso percorso senza alcun personaggio.
- [ ] Nessun plan supera mai la sua capienza, neanche con tocchi contemporanei.
- [ ] `npm run photos:missing` non trova segnaposto.
- [ ] Le azioni simulate, i costi indicativi e le immagini illustrative sono dichiarati nell'app e nel README.
- [ ] Meet Your Local e Housing si comportano come prima.

Con D1-D10 fatti e I1 no, lo stato corretto è "**completa nel codice, in attesa delle immagini**", non "finita".
