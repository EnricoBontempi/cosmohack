# Roadmap di Meet Your Local

*Versione 1, 25 dicembre 2026. Fonte del prodotto: [PRODOTTO.md](PRODOTTO.md). Se i due documenti sembrano in conflitto, vale la sezione "Ambiguità risolte" qui sotto.*

**Per chi esegue.** Leggi prima [AGENTS.md](../AGENTS.md). Poi vai alla [lista dei compiti](#7-piano-a-fasi), prendi il primo non spuntato, leggi la sua scheda nella sezione 8 e le sezioni che la scheda cita. Fai solo quello. I testi in inglese tra virgolette o in `codice` sono definitivi: copiali identici.

**Il file è lungo: non leggerlo tutto.** `grep -n '^## \|^### \|^#### ' docs/ROADMAP.md` dà i numeri di riga. Per ogni compito bastano la scheda, le sezioni che cita e le "Ambiguità risolte". La prima volta leggi anche le sezioni 2 e 5.

**Se manca un'informazione**, cercala in quest'ordine: scheda del compito, sezioni 3-6, allegati, PRODOTTO.md. Se non c'è, non inventare: fermati e scrivi al team quale informazione manca e perché ti blocca.

## Date

| Data | Cosa deve essere vero |
|---|---|
| 28 dicembre 2026 | Fase 1 finita: percorso completo in demo, online |
| 31 dicembre 2026 | Fase 2 finita: due telefoni veri. È la **prima versione completa** |
| 10 gennaio 2027 | Fase 3 finita: sicurezza, casi limite, rifinitura |
| 16 gennaio 2027 | Fase 4 finita: README, crediti, video |
| 18 gennaio 2027, ore 20:00 | Consegna su Devpost, tre ore prima della chiusura |
| 18 gennaio 2027, ore 23:00 | Chiusura ufficiale (16:00 CST). Da qui in poi **nessun push** fino al 23 gennaio |

## Ambiguità risolte

Punti di PRODOTTO.md che si contraddicono o lasciano più letture, con la scelta da seguire. Nessuno blocca l'inizio.

**Contraddizioni**

| # | Problema | Scelta |
|---|---|---|
| D1 | Chi è a 3 missioni non può fissarne un'altra, ma nessuno deve sapere quante ne ha l'altro. Dire "l'altro è al limite" violerebbe la privacy | Chi è al limite legge *"You both said yes to this one. Finish or cancel a mission and it locks by itself."* L'altro legge solo *"Waiting for {name}"*, identico a quando l'altro non ha ancora scelto. Appena si libera un posto la missione si fissa da sola |
| D2 | La scadenza va in pausa quando uno è al limite: mostrare un conto alla rovescia fermo lo rivelerebbe | Nessun conto alla rovescia. Solo l'etichetta *"Expires soon"* quando mancano meno di 24 ore; una volta apparsa non sparisce fino alla missione. Il server non dice mai che c'è una pausa |
| D3 | "Ogni missione fatta è un timbro", ma il passaporto con i timbri è solo di chi è New here | Entrambi vedono l'animazione del timbro. New here lo conserva nel passaporto. Il Local vede salire il numero di persone accompagnate |
| D4 | Housing si può offrire e cercare, ma nessuna missione è di tipo Housing | Il catalogo resta di 14 missioni. Housing conta per l'ordine delle carte; nel mazzo si usano gli altri tipi. Vedi i dubbi aperti |
| D5 | Report è previsto nella chat, ma chi è offensivo si incontra già in Discover | Report e Block compaiono anche nel profilo aperto toccando il nome. Stesse operazioni, nessuna funzione nuova |

**Punti ambigui**

| # | Punto | Scelta |
|---|---|---|
| D6 | "La demo funziona anche con due telefoni" | Il QR della città (4.3), se aperto in demo, porta il secondo telefono **nella stessa demo** con il ruolo opposto. Fuori dalla demo porta alla città vera |
| D7 | "Filtri di entrambi": solo genere o anche lingua e aiuto? | Tutti i filtri valgono nei due sensi |
| D8 | Persone non-binary o "Prefer not to say" | Appaiono solo a chi ha scelto *Everyone*. È la regola già scritta in 4.3 |
| D9 | "15 sì al giorno": quale giorno? | Giorno UTC. In Italia si azzera all'una di notte, d'inverno. I no sono illimitati e si può annullare solo l'ultimo no |
| D10 | "Già visti" per quanto? | Per sempre: chi è stato swipato non torna, nemmeno dopo unmatch, scadenza o sblocco |
| D11 | "Date compatibili": il Local non ha date | Conta solo quando un Local guarda chi è New here: +2 se il mese attuale è tra il mese prima dell'arrivo e la partenza |
| D12 | "Chi è apparso poco sale": come si misura? | Si conta quante volte una persona è stata swipata in quella città. Chi è sotto o pari alla mediana dei candidati prende +3 |
| D13 | "Scade dopo 72 ore" anche dopo la prima missione? | No. La scadenza vale solo finché la coppia non fissa la prima missione. Dopo, la chat resta aperta |
| D14 | "Se finiscono senza accordo l'app ne propone una" | Ordine: prima le missioni con almeno un sì, poi le altre. *Accept* vale come sì; *Change* passa alla successiva, e dopo l'ultima ricomincia |
| D15 | Stessa missione fatta con due persone | Un solo timbro per missione e per città. Il Local conta comunque la nuova persona |
| D16 | Livelli del Local: totali o per città? | Per città, perché il ruolo vale per una città |
| D17 | Complimenti "da almeno 3 persone" | Un complimento per missione fatta. Un tipo appare solo se dato da almeno 3 persone diverse; massimo due tipi |
| D18 | "Condividere la foto" dove? | Non esiste una pagina pubblica. Se entrambi accettano, compare *Share photo*, che apre la condivisione del telefono |
| D19 | I quattro motivi di Report non sono elencati | *Fake profile*, *Rude or creepy*, *Spam or selling something*, *Felt unsafe in person* |
| D20 | Dopo un Report le due persone si vedono ancora? | No: Report blocca anche. L'app lo dice prima di confermare |
| D21 | Chi "controlla" un profilo segnalato 3 volte? | Il team, a mano, dalla dashboard di Convex (campo `hidden` di `profiles`). Limite da dichiarare nel README |
| D22 | "Elimina tutto": cosa resta agli altri? | Restano i loro timbri e il loro numero di persone accompagnate, senza dati di chi si è cancellato. Chat, foto, swipe e match spariscono |
| D23 | Cosa succede ai match se cambio città? | Restano aperti. Cambiano solo le persone in Discover e il passaporto mostrato |
| D24 | "Quando torna, l'app gli propone di essere Local": quando? | Quando la città di casa è tra quelle disponibili e non è già Local lì. Appare in Profile e quando finiscono le carte |
| D25 | Prima carta "in meno di 60 secondi" | Dal tocco su *Start* alla prima carta, con una foto già in galleria |
| D26 | Nell'app vera, all'inizio, non c'è nessuno | *"That's everyone for today"* mostra anche *Try the demo* |
| D27 | Il profilo pronto della demo è vuoto? | No, ha una piccola storia: New here ha 2 timbri, il Local ha accompagnato 4 persone. Così la prima missione mostra un passaporto vivo e un passaggio di livello |
| D28 | "L'app avvisa prima" senza notifiche push | Etichetta sulla riga del match e pallino sulla voce *Matches* |

**Dubbi aperti per il team** (non bloccano; tra parentesi cosa si fa finché non decidete)

1. Nome definitivo (si usa "Meet Your Local", scritto in un solo file, `shared/brand.ts`).
2. Aggiungere una missione Housing, per esempio *Visit a flat together before anyone pays a deposit* (non si aggiunge).
3. Foto dei profili inventati: la licenza di Unsplash o Pexels copre il fotografo, non sempre il consenso di chi è ritratto (si usano segnaposto disegnati finché non arrivano le foto; vedi H4).
4. Fonte per la frase "pochi si offrono, molti abbinamenti finiscono al primo ciao" (non si scrive nel README e non si dice nel video finché manca).
5. Chi compare nel video.

## 1. Tecnologie scelte

Criterio: meno pezzi possibile, un solo linguaggio (TypeScript), regole importanti dentro transazioni del server.

| Parte | Scelta | Perché | Alternativa scartata |
|---|---|---|---|
| Server, database, tempo reale, file | **Convex**, piano Free | Ogni modifica è una transazione: due sì contemporanei e il limite di 3 si risolvono da soli. I dati si aggiornano in tempo reale senza codice. Gira in locale senza account, quindi si prova tutto | **Supabase**: regole in SQL separate dal codice, test più pesanti e progetto gratuito in pausa dopo 1 settimana di inattività, proprio nei giorni dei giudici. **Firebase**: per i file serve il piano a pagamento |
| Identità | **Chiave casuale nel telefono**, il server ne salva solo l'impronta SHA-256 | Il prodotto non vuole email né password | **Convex Auth**: chiede comunque email, account o passkey |
| Interfaccia | **React + Vite** | La più nota e documentata; un solo sito statico | **Next.js**: rendering sul server che qui non serve |
| Stile | **CSS Modules** e variabili CSS | Niente da imparare, si legge e si spiega | **Tailwind**: classi lunghe, più difficili da spiegare |
| Gesti e animazioni | **motion** | Trascinamento, molle e animazioni in una sola libreria | Codice a mano: più righe e più errori sul telefono |
| Pagine | **react-router** | Il tasto indietro del telefono funziona | Stato a mano |
| Icone, QR, carattere | **lucide-react**, **qrcode**, **Archivo** via fontsource | Tutto servito dal nostro sito, nessuna richiesta a terzi | Google Fonts: invia l'IP dei visitatori a terzi |
| Pubblicazione | **Cloudflare Pages**, piano Free | Pubblica a ogni push su `main`, file statici illimitati, gestisce da solo gli indirizzi di un'app a pagina singola | **Vercel Hobby**: richiede che l'autore del commit sia il proprietario del team, e i commit li firma un agente. **Netlify**: ogni pubblicazione consuma 15 crediti |
| Test | **Vitest + convex-test** per regole e server, **Playwright** per i percorsi | I primi durano meno di un secondo; il secondo simula due telefoni su un server vero | Solo prove a mano |

**Versioni.** Sono fissate nell'allegato C. Il 25 dicembre 2026 sono state provate insieme, in un progetto di prova poi buttato: avvio locale, controllo dei tipi, build, test, due telefoni simulati, 20 coppie di sì simultanei, 10 richieste simultanee sullo stesso limite.

### Limiti gratuiti verificati il 25 dicembre 2026

| Servizio | Limite del piano gratuito | Per noi |
|---|---|---|
| Convex | 1.000.000 di chiamate al mese; 0,5 GB di database; 1 GB al mese di letture e scritture; 1 GB di file; 1 GB al mese di file scaricati; 16 query e 16 modifiche contemporanee | Basta per un hackathon. Il limite più vicino sono le letture: da controllare nel compito 3.11 |
| Convex, oltre il limite | Nessun addebito, ma le nuove modifiche possono fallire | Avviso di soglia nella dashboard (H1) |
| Cloudflare Pages | 500 build al mese, una alla volta, 20 minuti ciascuna; richieste ai file statici gratuite e illimitate; 25 MB per file | Un push per compito: circa 50 build in tutto |

Le foto della demo stanno tra i file statici di Cloudflare, non in Convex, per non consumare il limite dei file scaricati. Fonti nell'allegato D.

## 2. Architettura e cartelle

```
Telefono (React)                         Convex (server + database)
┌───────────────────────────┐            ┌─────────────────────────────────────┐
│ screens/  components/     │  query     │ funzioni pubbliche                  │
│ lib/session: chiave       │◄──────────►│  1. trovano chi sei dalla chiave    │
│ useQuery  = dati vivi     │  mutation  │  2. controllano le regole           │
│ useMutation = azioni      │───────────►│  3. chiamano convex/model/          │
└────────────┬──────────────┘            │ bots.ts e crons.ts usano gli stessi │
             │ file statici              │ convex/model/                       │
      Cloudflare Pages                   └─────────────────────────────────────┘
                     shared/ : regole pure, limiti e testi usati da entrambi
```

Tre strati, dal basso:
1. **`shared/`**: funzioni pure senza database (filtri, punteggio, livelli, mazzo). Si testano in millisecondi e si spiegano leggendole.
2. **`convex/model/`**: cosa succede davvero (creare un match, fissare una missione). Riceve un profilo già identificato: una persona o un personaggio demo.
3. **`convex/*.ts`**: porte d'ingresso. Le funzioni pubbliche trovano il profilo dalla chiave, controllano e chiamano lo strato 2.

```
AGENTS.md  CLAUDE.md  README.md
docs/            PRODOTTO.md  ROADMAP.md  CREDITS.md  HOW_IT_WORKS.md  VIDEO.md
shared/          brand.ts  limits.ts  catalog.ts  countries.ts  rules.ts  format.ts
                 validate.ts  demoPeople.ts  demoScript.ts  + file .test.ts accanto
convex/          schema.ts  crons.ts  test.helpers.ts  + file .test.ts accanto
                 profiles.ts  discover.ts  matches.ts  missions.ts  messages.ts
                 passport.ts  safety.ts  demo.ts  bots.ts  cleanup.ts
  model/         session.ts  errors.ts  validators.ts  views.ts  meeting.ts
                 matching.ts  rounds.ts  missions.ts  chat.ts  photos.ts
  _generated/    creata da Convex: non modificarla, ma va nel commit
src/             main.tsx  App.tsx
  styles/        tokens.css  base.css
  lib/           session.ts  errors.ts  useDeck.ts  image.ts  share.ts  seen.ts
  components/    un file .tsx e un .module.css per componente
  screens/       una cartella per schermata
scripts/         reset-local.mjs  make-placeholders.mjs  prepare-photos.mjs
public/          demo/people/  cities/
tests/e2e/       demo.spec.ts  two-phones.spec.ts  concurrency.spec.ts
```

**Indirizzi dell'app**

| Indirizzo | Schermata |
|---|---|
| `/` | Apertura. Legge `?city=`, `?demo=`, `?role=` dal QR |
| `/join` | Profilo in 4 passi |
| `/discover` | Carte. `?for=food` mette prima chi offre quel tipo di aiuto |
| `/matches` | Elenco |
| `/matches/:matchId` | Chat, con la missione in alto |
| `/matches/:matchId/missions` | Scelta della missione |
| `/passport` | Passaporto o persone accompagnate |
| `/profile`, `/profile/edit`, `/profile/city`, `/profile/blocked` | Profilo e impostazioni |

## 3. Modello dati

Tutto sta in `convex/schema.ts`. Ogni documento ha anche `_id` e `_creationTime`, aggiunti da Convex.

**Convenzioni**
- `world`: `"real"` per l'app vera, oppure l'`_id` del documento `worlds` per una demo. È su **ogni** tabella tranne `worlds`, con indice `by_world: [world]`. Due mondi non si vedono mai.
- Ruoli: `"new"` (New here) e `"local"` (Local). Nei match, nei turni e nelle missioni i campi si chiamano `new…` e `local…`: il "lato" di una persona è uno dei due.
- Città: `"milan" | "madrid" | "copenhagen"`. Tipi di aiuto (`topics`): `food, nightlife, bureaucracy, housing, study, sport, hidden, language`.
- Mesi: testo `"YYYY-MM"`. Giorni: testo `"YYYY-MM-DD"` in UTC. Istanti: numero, millisecondi.
- `?` vuol dire facoltativo (`v.optional`).

### 3.1 Tabelle

**`profiles`**: una persona o un personaggio demo.

| Campo | Tipo | Vincolo |
|---|---|---|
| world | string | |
| kind | `"human" \| "bot"` | |
| botReply? | `"likes" \| "shy"` | solo bot. `likes` ricambia sempre, `shy` mai |
| demoId? | string | solo bot e profili pronti, per esempio `milan-local-1` |
| tokenHash? | string | solo umani: SHA-256 in esadecimale della chiave |
| nickname | string | 2-20 caratteri dopo `trim` |
| adult | `true` | senza, il profilo non si crea |
| gender | `"woman" \| "man" \| "nonbinary" \| "undisclosed"` | |
| homeCountry | string | codice ISO di 2 lettere presente in `shared/countries.ts` |
| homeCity | string | 1-40 caratteri |
| homeUniversity? | string | massimo 80 caratteri |
| languages | string[] | 1-8 codici presenti in `shared/catalog.ts` |
| photos | `{ storageId?: Id<"_storage">, path?: string }[]` | 0-4. `path` solo per foto demo |
| prompts | `{ key, text }[]` | esattamente 2, chiavi diverse, testo 1-80 caratteri |
| filters | `{ showMe, showMeTo, languages: string[], topics: string[] }` | i primi due: `"everyone" \| "women" \| "men"`. Elenco vuoto = nessun filtro |
| paused | boolean | |
| hidden | boolean | `true` dopo 3 segnalazioni |
| lastActiveDay | string | giorno UTC, si aggiorna al massimo una volta al giorno |
| activeStayId? | Id<"stays"> | sempre presente dopo la creazione |

Indici: `by_tokenHash [tokenHash]`, `by_world [world]`, `by_world_demoId [world, demoId]`.

**`stays`**: una persona in una città, con un ruolo. Al massimo una per coppia (profilo, città).

| Campo | Tipo | Vincolo |
|---|---|---|
| world, profileId, cityId | | |
| role | `"new" \| "local"` | modificabile |
| university | string | presente nell'elenco della città, oppure `"Other"` |
| arriveMonth?, leaveMonth? | string | obbligatori se `new`, assenti se `local`; partenza ≥ arrivo |
| topics | string[] | 1-3: ciò che offre (`local`) o cerca (`new`) |
| active | boolean | una sola `true` per profilo |
| seenCount | number | quante volte è stata swipata qui. Non esce mai dal server |
| guidedCount | number | persone diverse accompagnate qui |
| compliments | record tipo → number | persone diverse che hanno dato quel complimento |

Indici: `by_world [world]`, `by_profile_city [profileId, cityId]`, `by_feed [world, cityId, role, active]`.

**`usage`**: contatori privati, uno per profilo. Separati da `profiles` per non far ricalcolare le carte degli altri a ogni swipe e per non farli uscire per sbaglio.

| Campo | Tipo |
|---|---|
| world, profileId | |
| yesDay, yesCount | string, number |
| openMissions | number, sempre tra 0 e 3 |

Indici: `by_world`, `by_profile [profileId]`.

**`swipes`**: `world`, `from`, `to` (Id<"profiles">), `yes` (boolean). Una sola per coppia ordinata. Indici: `by_world`, `by_from_to [from, to]`, `by_from_yes [from, yes]`, `by_to [to]`.

**`matches`**

| Campo | Tipo | Note |
|---|---|---|
| world, cityId | | |
| newId, localId | Id<"profiles"> | ruoli fissati alla nascita del match |
| pairKey | string | i due id in ordine alfabetico, uniti da `\|`. **Una sola riga per coppia, per sempre** |
| status | `"active" \| "closed"` | |
| closedReason? | `"unmatch" \| "block" \| "expired" \| "deleted"` | mai inviato al telefono |
| chatOpen | boolean | `true` dalla prima missione fissata |
| expiresAt? | number | presente solo se la scadenza corre |
| remainingMs? | number | presente solo se la scadenza è in pausa |
| expiresSoon | boolean | mai rimesso a `false` prima della prima missione |
| roundId? | Id<"rounds"> | scelta in corso |
| missionId? | Id<"missions"> | missione aperta |
| lastDoneMissionId? | Id<"missions"> | ultima completata |
| doneCount | number | |
| lastActivityAt | number | per ordinare l'elenco |

Regola fissa: un match attivo ha **o** `roundId` **o** `missionId`, mai entrambi e mai nessuno.
Indici: `by_world`, `by_pair [pairKey]`, `by_new [newId, status]`, `by_local [localId, status]`, `by_expiresAt [expiresAt]`.

**`rounds`**: una scelta di missione in corso.

| Campo | Tipo | Note |
|---|---|---|
| world, matchId | | |
| deck | string[] | fino a 8 chiavi di missione |
| newOrder, localOrder | string[] | stesse chiavi, ordine diverso |
| newVotes, localVotes | record chiave → boolean | |
| proposalOrder? | string[] | presente solo dopo la fine senza accordo |
| proposalIndex | number | |
| pendingKey?, pendingSince? | string, number | doppio sì che aspetta un posto libero |

Indici: `by_world`, `by_match [matchId]`.

**`missions`**: una missione fissata.

| Campo | Tipo |
|---|---|
| world, matchId, cityId, missionKey, newId, localId | |
| status | `"open" \| "done" \| "cancelled" \| "expired"` |
| lockedAt, endsAt | number; `endsAt` = fissata + 14 giorni |
| newDoneAt?, localDoneAt?, completedAt? | number |
| photo? | `{ storageId, by: Id<"profiles"> }` |
| newShareOk, localShareOk | boolean |
| compliment? | tipo di complimento |

Indici: `by_world`, `by_match [matchId, status]`, `by_status_endsAt [status, endsAt]`.

**Le altre**

| Tabella | Campi oltre a `world` | Indici oltre a `by_world` | Vincolo |
|---|---|---|---|
| `messages` | matchId, from, text | `by_match [matchId]` | testo 1-500 caratteri |
| `stamps` | profileId, cityId, missionKey | `by_profile_city [profileId, cityId, missionKey]` | una per terna |
| `guided` | localId, cityId, newId, country | `by_local [localId, cityId, newId]` | una per terna |
| `compliments` | localId, cityId, newId, kind | `by_unique [localId, cityId, newId, kind]`, `by_new [newId]` | una per quaterna |
| `blocks` | from, to | `by_from_to [from, to]`, `by_to [to]` | una per coppia ordinata |
| `reports` | from, to, reason | `by_from_to [from, to]`, `by_to [to]` | una per coppia ordinata |
| `worlds` | joined (number), senza `world` | nessuno | massimo 4 umani |

Convex non ha vincoli UNIQUE. L'unicità si ottiene così: dentro la stessa mutation si cerca con l'indice, e si inserisce solo se non c'è. È sicuro anche con richieste simultanee, perché ogni mutation è una transazione: se due leggono lo stesso intervallo, una viene rieseguita da sola.

### 3.2 Regole di accesso

Il database non è raggiungibile dal telefono: si passa solo dalle funzioni pubbliche. Le regole valgono lì.

| Dato | Chi lo legge | Chi lo modifica |
|---|---|---|
| Profilo completo, filtri, propri contatori | Solo la persona | Solo la persona |
| Carta e profilo aperto | Chi può incontrarla adesso (`canMeet`) o ha un match attivo con lei | Nessun altro |
| `usage`, `seenCount`, `hidden`, `kind`, `botReply`, `tokenHash` | **Nessuno**. Unica eccezione: ognuno vede i propri sì rimasti e le proprie missioni aperte | Solo il server |
| Swipe | Nessuno | Chi lo fa |
| Match, turno, missione | Le due persone, e solo se il match è attivo | Le due persone |
| Voti dell'altro | Nessuno. Si vede solo il risultato | |
| Messaggi | Le due persone, se `status` è `active` | Scrive chi è nel match, solo con `chatOpen` |
| Foto della missione | Le due persone | Chi l'ha caricata |
| Timbri | Solo il proprietario | Solo il server |
| `guidedCount`, livello, primi due complimenti | Chi vede la carta o il profilo | Solo il server |
| Blocchi | Chi ha bloccato | Chi ha bloccato |
| Segnalazioni | Solo il team, dalla dashboard | Chi segnala |

**Due reti di sicurezza**
1. Ogni funzione pubblica dichiara `args` **e** `returns`. Convex rifiuta la risposta se contiene un campo non dichiarato: un dato privato non può uscire per distrazione.
2. "Non esiste" e "non è tuo" danno lo stesso errore, `NOT_FOUND`.

## 4. Operazioni del server

### 4.1 Regole comuni

- **Chi sei.** Il telefono crea una chiave: 32 byte casuali (`crypto.getRandomValues`), scritti in esadecimale, 64 caratteri. La manda come `token` in ogni chiamata. Il server calcola SHA-256 con `crypto.subtle.digest` e cerca `profiles.by_tokenHash`.
- `getMe(ctx, token)` restituisce il profilo o `null`. `requireMe(ctx, token)` lancia `NO_PROFILE`.
- **Le query** restituiscono `null` se il profilo non c'è o la risorsa non è accessibile. **Le mutation** lanciano un errore.
- **Errori**: sempre `throw new ConvexError({ code })`. I codici sono in `convex/model/errors.ts`; il telefono li traduce con `src/lib/errors.ts` (testi nell'allegato A.7).
- Mai fidarsi di un id di profilo inviato come "io". L'unico "io" viene dal `token`.
- Nelle query non usare `Date.now()`: il giorno arriva dal telefono come `today`. Nelle mutation usare sempre `Date.now()` del server.
- Ripetere due volte la stessa azione non fa danni: la seconda volta non cambia nulla.

### 4.2 Funzioni pubbliche

Tutte ricevono anche `token`. "→" indica la risposta.

**`profiles.ts`**

| Nome | Tipo | Input → Output | Controlli ed errori |
|---|---|---|---|
| `me` | query | → `Me \| null` | |
| `create` | mutation | dati del profilo e della città → `null` | Token di 64 caratteri esadecimali; `ALREADY_EXISTS`; `NOT_ADULT`; `INVALID_INPUT` con `field` |
| `update` | mutation | uno o più fra nickname, gender, homeCountry, homeCity, homeUniversity, languages, prompts → `null` | Stesse validazioni |
| `setPhotos` | mutation | `photos: { storageId?, path? }[]` → `null` | 1-4. Ogni `storageId` esiste in `_storage`, pesa al massimo 1.000.000 byte, è jpeg, png o webp. `path` solo se era già nelle proprie foto. Cancella i file tolti. `INVALID_INPUT` |
| `getUploadUrl` | mutation | → string | Serve un profilo |
| `setStay` | mutation | cityId, role, university, arriveMonth?, leaveMonth?, topics → `null` | Crea o aggiorna la riga della città e la rende l'unica attiva |
| `setFilters` | mutation | filters → `null` | Valori ammessi |
| `setPaused` | mutation | paused → `null` | |
| `touch` | mutation | → `null` | Aggiorna `lastActiveDay` solo se è cambiato |
| `deleteMe` | mutation | → `null` | Vedi 4.3.8 |

`Me` = profileId, demo (boolean), worldId (string o null), nickname, gender, homeCountry, homeCity, homeUniversity, languages, photos (`{ storageId, path, url }`), prompts, filters, paused, stay (la città attiva, senza `seenCount`), stays (`{ cityId, role }[]`), openMissions, suggestLocalCity (cityId o null, vedi D24).

**`discover.ts`**

| Nome | Tipo | Input → Output | Controlli ed errori |
|---|---|---|---|
| `feed` | query | today, boost? (topic) → `{ cards: Card[], yesLeft, hiddenByMyFilters } \| null` | Massimo 10 carte. `today` nel formato giusto |
| `profile` | query | profileId → `ProfileDetail \| null` | Solo se `canMeet` o match attivo |
| `swipe` | mutation | profileId, yes → `{ matchId: Id \| null }` | `PROFILE_INCOMPLETE` senza foto; `YES_LIMIT`; `NOT_AVAILABLE` |
| `undoNo` | mutation | → `{ profileId: Id \| null }` | Cancella l'ultimo no |

`Card` = profileId, nickname, photoUrls, cityId, role, homeCountry, homeCity, leaveMonth (o null), prompt (il primo), topics, guidedCount (null se `new`).
`ProfileDetail` = `Card` più secondPrompt, homeUniversity, university, languages, arriveMonth, topCompliments.

**`matches.ts`**

| Nome | Tipo | Input → Output | Controlli ed errori |
|---|---|---|---|
| `list` | query | → `MatchRow[] \| null` | Solo match attivi, dal più recente per `lastActivityAt` |
| `get` | query | matchId → `MatchDetail \| null` | Solo se ne fai parte ed è attivo |
| `vote` | mutation | matchId, missionKey, yes → `{ result }` | `NOT_FOUND`, `STALE`, `INVALID_INPUT` |
| `answerProposal` | mutation | matchId, missionKey, accept → `{ result }` | `NOT_FOUND`, `STALE` se la proposta è cambiata |
| `unmatch` | mutation | matchId → `null` | `NOT_FOUND` |

`result` = `"saved" | "locked" | "yourLimit"`. Se il blocco dipende dall'altro la risposta è `"saved"` (D1).
`MatchRow` = matchId, other (`{ profileId, nickname, photoUrl, role }`), missionKey (o null), chatOpen, expiresSoon, lastMessage (`{ text, mine }` o null), lastDone (`{ missionId, missionKey }` o null).
`MatchDetail` = matchId, cityId, myRole, other, chatOpen, expiresSoon, doneCount, round (o null), mission (o null), lastDone (o null).
- `round` = `{ total, voted, phase, cards, key, iAccepted }`; `cards` sono le chiavi non ancora votate da me, nel mio ordine.
- `mission` = `{ missionId, missionKey, iConfirmed, otherConfirmed, photo }`.
- `lastDone` = `{ missionId, missionKey, photo, compliment }`.
- `photo` = `{ url, mine, myOk, bothOk }` o null.

**`missions.ts`**

| Nome | Tipo | Input → Output | Controlli ed errori |
|---|---|---|---|
| `cancel` | mutation | missionId → `null` | `NOT_FOUND`, `MISSION_NOT_OPEN` |
| `confirmDone` | mutation | missionId → `{ completed }` | Stessi errori |
| `setPhoto` | mutation | missionId, storageId o null → `null` | Match attivo; missione fatta o confermata da almeno uno; validazione come `setPhotos`; sostituisce o toglie solo chi l'ha caricata (`NOT_FOUND`). Azzera i due consensi |
| `setShareOk` | mutation | missionId, ok → `null` | Serve una foto |
| `compliment` | mutation | missionId, kind → `null` | Solo chi è `new`, missione `done`, una volta sola |

**`messages.ts`, `safety.ts`, `passport.ts`, `demo.ts`**

| Nome | Tipo | Input → Output | Controlli ed errori |
|---|---|---|---|
| `messages.list` | query | matchId → `{ id, text, mine, at }[] \| null` | Ultimi 100, dal più vecchio |
| `messages.send` | mutation | matchId, text → `null` | `NOT_FOUND` se non è tuo o è chiuso; `CHAT_LOCKED` se `chatOpen` è falso; `INVALID_INPUT` |
| `safety.block` | mutation | profileId → `null` | Persona dello stesso mondo, non se stessi. `NOT_FOUND` |
| `safety.unblock` | mutation | profileId → `null` | |
| `safety.blocked` | query | → `{ profileId, nickname }[] \| null` | |
| `safety.report` | mutation | profileId, reason → `null` | Blocca anche. Con 3 persone diverse `hidden = true` |
| `passport.get` | query | cityId? → `Passport \| null` | Senza `cityId` usa la città attiva |
| `demo.start` | mutation | role, worldId? → `null` | `ALREADY_EXISTS`, `WORLD_NOT_FOUND`, `WORLD_FULL` |

`Passport` ha due forme. New here: `{ role: "new", cityId, cities, stamps: { missionKey, at }[] }`. Local: `{ role: "local", cityId, cities, guidedCount, level, nextLevelAt, countries, topCompliments }`. `cities` sono le città in cui la persona ha una riga in `stays`.

### 4.3 Procedure interne (`convex/model/`)

Sono il cuore dell'app. Vanno scritte così, un passo per riga di commento.

**4.3.1 `canMeet(a, b)`** in `shared/rules.ts`, pura. Vera solo se tutto è vero: stesso mondo; stessa città attiva; ruoli opposti; nessuno in pausa o `hidden`; genere, lingue e aiuto accettati **dai filtri di entrambi**.
- `genderMatches(filter, gender)`: `everyone` sempre vero; `women` solo con `woman`; `men` solo con `man`. Si controllano quattro coppie: `a.showMe` con `b.gender`, `a.showMeTo` con `b.gender`, e le due inverse.
- Lingue: elenco vuoto, oppure l'altro parla almeno una lingua dell'elenco. Aiuto: elenco vuoto, oppure almeno un `topic` in comune con l'elenco.
- I blocchi si controllano a parte, nel database.

**4.3.2 Feed** (`discover.feed`)
1. Candidati: `stays.by_feed` con stesso mondo, stessa città, ruolo opposto, `active`; massimo 200.
2. Escludi: `canMeet` falso, senza foto, già swipati da me, bloccati in un senso o nell'altro.
3. `hiddenByMyFilters`: quanti candidati passerebbero se **solo i miei** filtri fossero aperti, meno quelli che passano ora. Non dice nulla dei filtri altrui.
4. Punteggio con `scoreCandidate`: +3 per ogni topic in comune; +2 se c'è una lingua in comune; +2 per le date (D11); +1 se `lastActiveDay` è negli ultimi 3 giorni; +3 se `seenCount` ≤ mediana dei candidati rimasti.
5. Ordina: prima chi ha il topic `boost`, se richiesto; poi punteggio alto; poi `seenCount` basso; poi `_id`. Il livello del Local non entra mai.
6. Prendi le prime 10 e trasformale con `toCard`.

**4.3.3 Swipe** (`discover.swipe`)
1. Se esiste già uno swipe da me a lei: restituisci l'id del match se è attivo, altrimenti `null`, e fermati.
2. Senza foto: `PROFILE_INCOMPLETE`. Se `canMeet` è falso o c'è un blocco: `NOT_AVAILABLE`.
3. Se è un sì: azzera `yesCount` se `yesDay` non è oggi; se è già 15, `YES_LIMIT`; altrimenti +1.
4. Inserisci lo swipe e aumenta `seenCount` dell'altra persona.
5. Se è un sì e l'altra ha già detto sì a me: `createMatch`. Altrimenti `{ matchId: null }`, sempre uguale: non si capisce mai se l'altra persona ha detto no o non ha ancora scelto.

**4.3.4 `createMatch(ctx, a, b)`**
1. Cerca `by_pair`: se esiste, restituiscilo.
2. Inserisci il match con `remainingMs` = 72 ore, poi `createRound`, poi `refreshTimer`.

**4.3.5 Turno di scelta** (`model/rounds.ts`)
- `createRound(ctx, match)`: `buildDeck` toglie le missioni già completate dalla coppia e, se `doneCount` è 0, quelle con `firstAllowed: false`. Tre gruppi, in ordine di catalogo: topic offerto **e** cercato; topic offerto **o** cercato; resto. Prende le prime 8. `newOrder` mescola dentro ogni gruppo; `localOrder` è `newOrder` con ogni gruppo ruotato di una posizione. Se il mazzo è vuoto il turno esiste lo stesso, con `deck: []`.
- `castVote(ctx, match, side, key, yes)`: chiave non nel mazzo → `INVALID_INPUT`; nessun turno o proposta già aperta → `STALE`; già votata → non cambia. Salva. Se è un sì e c'è il sì dell'altro → `lockMission`. Altrimenti, se entrambi hanno votato tutto e non c'è `pendingKey`, crea `proposalOrder` (prima le chiavi con almeno un sì, poi le altre, in ordine di mazzo).
- `answerProposal`: la chiave deve essere quella attuale, altrimenti `STALE`. *Accept*: il mio voto diventa sì; se c'è anche il sì dell'altro → `lockMission`. *Change*: togli `pendingKey` e `pendingSince`, `proposalIndex` avanza di uno, in cerchio; se la nuova proposta ha già il sì di entrambi → `lockMission`.
- `lockMission(ctx, match, round, key)`:
  1. Leggi `usage` di entrambi. Se uno dei due è a 3: salva `pendingKey` e `pendingSince` se mancano, e rispondi "in attesa".
  2. Inserisci la missione. Cancella il turno. Sul match: `missionId`, `chatOpen = true`, togli `roundId`, `expiresAt`, `remainingMs`; `expiresSoon = false`.
  3. `changeOpenMissions` +1 per entrambi.
- `roundView(round, side, myOpen)` calcola `phase`, la prima che vale in quest'ordine:
  1. mazzo vuoto → `"empty"`;
  2. `pendingKey` presente e io a 3 → `"yourLimit"`, con `key` = `pendingKey`;
  3. `proposalOrder` presente → `"proposal"`, con `key` = proposta attuale e `iAccepted` = il mio voto su quella chiave è sì;
  4. ho ancora carte da votare → `"voting"`;
  5. altrimenti → `"waiting"`.

  Chi **non** è al limite non riceve mai un segnale che esiste un `pendingKey`: vede la stessa vista di quando l'altro non ha ancora risposto.

**4.3.6 Posti e scadenze** (`model/matching.ts`)
- `changeOpenMissions(ctx, profileId, delta)`: aggiorna `usage.openMissions`. Se si passa da sotto 3 a 3 o viceversa, chiama `refreshTimer` su tutti i match attivi di quella persona con `chatOpen` falso.
- `refreshTimer(ctx, match)`: se entrambi sono sotto 3 la scadenza corre (`expiresAt = adesso + remainingMs`, togli `remainingMs`); altrimenti è in pausa (`remainingMs = expiresAt − adesso`, togli `expiresAt`). Se è già nello stato giusto non cambia nulla.
- `tryPending(ctx, profileId)`: tra i match attivi della persona, prende i turni con `pendingKey` dal più vecchio e prova `lockMission`. Si ferma quando la persona è a 3.

**4.3.7 Fine di una missione** (`model/missions.ts`)
- `endMission(ctx, mission, status)`: cambia stato; toglie `missionId` dal match; `changeOpenMissions` −1 per entrambi; se il match è attivo crea un nuovo turno; infine `tryPending` per entrambi. La usano annullamento, scadenza, chiusura e completamento.
- `confirmDone`: segna la mia conferma. Con due conferme, **nella stessa transazione**: `completedAt`; timbro per `newId` se non c'è; riga in `guided` se non c'è, e solo allora `guidedCount` +1; sul match `doneCount` +1 e `lastDoneMissionId`; poi `endMission(…, "done")`.
- `closeMatch(ctx, match, reason)`: prima `status = "closed"` e motivo, così `endMission` non crea un nuovo turno; toglie le scadenze; se c'è una missione aperta `endMission(…, "cancelled")`; se c'è un turno lo cancella.

**4.3.8 Cancellazione** (`profiles.deleteMe`): chiudi tutti i match attivi con motivo `deleted`; cancella le foto del profilo, `stays`, `usage` e il profilo; programma `internal.cleanup.purgeProfile`, che a blocchi di 100 cancella swipe, blocchi, segnalazioni e complimenti (fatti e ricevuti), timbri, le righe `guided` in cui era il Local e, per ogni match, messaggi, turni, missioni e relative foto. Le righe `guided` in cui era chi veniva accompagnato restano (D22).

### 4.4 Funzioni automatiche

| Nome | Quando | Cosa fa |
|---|---|---|
| `bots.vote`, `bots.reply`, `bots.confirm` | Programmate dopo un'azione umana | Vedi sezione 5 |
| `cleanup.sweep` | Ogni 15 minuti | Match con `expiresAt` passato → `closeMatch("expired")`. `expiresAt` entro 24 ore → `expiresSoon = true`. Missioni aperte con `endsAt` passato → `endMission("expired")`. Massimo 100 per tipo a ogni giro |
| `cleanup.oldWorlds` | Ogni ora | Mondi demo più vecchi di 24 ore: cancella a blocchi di 200 tutte le righe `by_world`, i file delle foto, poi il mondo |

Le scadenze possono quindi arrivare fino a 15 minuti dopo l'orario esatto. Va bene così.

## 5. Una sola app per demo e realtà

La demo **non è una versione diversa**: è l'app vera in un mondo separato, abitato da personaggi.

| | App vera | Demo |
|---|---|---|
| Schermate, funzioni, regole, tabelle | le stesse | le stesse |
| `world` | `"real"` | id di un mondo creato al momento |
| Come nasce il profilo | `profiles.create` | `demo.start`, con profilo pronto |
| Le altre persone | umani | 30 personaggi (allegato B), più eventuali telefoni invitati |
| Chi agisce per l'altro | l'altro telefono | `bots.ts`, con le stesse funzioni di `convex/model/` |

**Regole da non violare**
1. Nessun `if (demo)` nelle schermate, tranne: la fascia **Demo: simulated people**, il suo pannello (*Reset demo*, *Exit demo*) e il link del QR.
2. Nel server, `kind === "bot"` si controlla **in un solo punto**: la funzione `nudgeBot(ctx, match, event)` in `convex/model/matching.ts`. Se l'altra persona del match è un bot programma la sua mossa, altrimenti non fa nulla.
3. I bot non scrivono mai direttamente nel database: chiamano `castVote`, `answerProposal`, `sendMessage`, `confirmDone` come una persona. Anche per loro valgono il limite di 3 e tutte le altre regole.
4. Ogni funzione dei bot rilegge lo stato prima di agire. Se il match è chiuso o la situazione è cambiata, esce senza errore.

**Mosse dei bot**

| Evento | Dopo | Mossa |
|---|---|---|
| Nuovo turno | 1,2 s | Vota tutto il mazzo: sì, tranne alle posizioni 2 e 5 di `deck` (contando da 0) |
| Proposta aperta o cambiata | 1,2 s | Accetta la proposta attuale |
| Missione fissata | 1,5 s | Manda una frase da `opening` |
| Messaggio dell'altra persona | 1,5 s | Risponde: frase dedicata se è una risposta rapida, altrimenti la prossima di `replies` |
| L'altra persona conferma | 1,5 s | Conferma anche lui |

Le frasi non sono casuali, così i test sono ripetibili: `opening[doneCount % 3]` e `replies[n % 6]`, dove `n` è il numero di messaggi che quel bot ha già scritto in quel match.

**Primo match entro 5 swipe.** `demo.start` inserisce subito un sì verso chi gioca da tutti i bot `likes`. Quando la persona dice sì, il match nasce dal codice normale. I dati dell'allegato B sono stati controllati con il punteggio di 4.3.2: per entrambi i ruoli, a Milano, la prima carta è `shy` e quelle dalla seconda alla quinta sono `likes`. La prima non ricambia apposta: fa capire che la scelta è reciproca.

**Due telefoni nella stessa demo.** Il QR della città contiene `/?city=milan&demo=<worldId>&role=<ruolo opposto>`. Il secondo telefono tocca un solo pulsante ed entra nello stesso mondo. I due profili pronti hanno tre topic in comune, i bot al massimo due: ognuno trova l'altro in cima.

**Due chiavi.** `localStorage` tiene separate `mylocal.token.real` e `mylocal.token.demo`, più `mylocal.mode` (`real` o `demo`). Provare la demo non cancella mai il profilo vero.

**Link dal QR.** Decide l'indirizzo, prima di ogni altra regola:
- `/?demo=…&role=…`: mostra sempre l'ingresso nella demo invitata, anche se sul telefono c'è già un profilo. Entrando, la nuova chiave demo sostituisce la vecchia chiave demo.
- `/?city=…` senza `demo`: passa alla modalità `real`. Se c'è un profilo vero va a `/discover`, altrimenti mostra l'apertura con quella città già scelta.
- Nessun parametro: se `me` esiste va a `/discover`, altrimenti apertura.

## 6. Guida visiva

**Idea:** un ufficio passaporti gestito da un amico del posto. Carta di sicurezza verde pallido, inchiostro, etichette appiccicate, timbri storti. Tutto ciò che decidi si **timbra**.

**Per non somigliare a Tinder:** niente gradienti rosa o arancio, niente cuori né fiamme, niente fila di bottoni rotondi, niente nome bianco sopra una sfumatura scura. Il nome sta su un'etichetta di carta storta. Il sì è un timbro. I pulsanti sono una barra asimmetrica, comoda per il pollice.

### 6.1 Colori (`src/styles/tokens.css`)

| Variabile | Valore | Uso |
|---|---|---|
| `--ink` | `#17153B` | Testo, bordi, superfici scure |
| `--paper` | `#DFEEE6` | Sfondo |
| `--sheet` | `#FBFDFB` | Etichette, pulsanti chiari, pannelli |
| `--violet` | `#5B2BD9` | Azione principale, timbro del sì, timbri di Madrid |
| `--sun` | `#FFC53D` | Fascia demo, livelli, evidenza. Sempre con testo `--ink` |
| `--red` | `#C8232C` | Timbri di Milano, azioni distruttive, errori |
| `--teal` | `#006D77` | Timbri di Copenaghen |
| `--muted` | `#4B4A6B` | Testo secondario |

Contrasti calcolati: ogni coppia testo/sfondo della tabella (`ink`, `violet`, `red`, `teal`, `muted` su `paper` o `sheet`; `sheet` su `violet` o `ink`; `ink` su `sun`) è almeno 4,6:1. Non usare altri colori. Niente tema scuro.

Lo sfondo ha cerchi sottili come la carta dei passaporti:
`repeating-radial-gradient(circle at 20% 120%, transparent 0 9px, rgb(23 21 59 / .07) 9px 10px)`.

### 6.2 Carattere

Un solo carattere, **Archivo Variable**, in tre larghezze (`import "@fontsource-variable/archivo/wdth.css"`, `font-family: "Archivo Variable", sans-serif`).

| Uso | Dimensione / interlinea | Peso | `font-stretch` |
|---|---|---|---|
| Titolo di schermata, nome sulla carta | 40px / 1 | 800 | 75% |
| Titolo di missione | 44px / 1 | 800 | 75% |
| Titolo di pannello | 24px / 1,1 | 800 | 75% |
| Testo | 17px / 1,4 | 500 | 100% |
| Testo piccolo, etichette | 13px / 1,3 | 600 | 100% |
| Timbri, in maiuscolo | 12-34px / 1 | 900 | 125% |

Nei campi di testo mai meno di 16px, altrimenti l'iPhone ingrandisce la pagina.

### 6.3 Spazi e forme

- Spazi: solo 4, 8, 12, 16, 24, 32px (`--s1`…`--s6`). Margine laterale 12px.
- Angoli 6px per carte, pulsanti e pannelli; 0 per le etichette. Bordi 2px `--ink`. **Nessuna ombra.**
- Area toccabile minima 44×44px; pulsanti principali alti 56px.
- Contenuto largo al massimo 440px, centrato. Altezza `100dvh`, con `env(safe-area-inset-*)`.
- L'app si progetta a 390×844 e deve funzionare a 360×640.
- Focus visibile: contorno 3px `--violet`, distanza 2px.

### 6.4 Componenti

| Componente | Aspetto |
|---|---|
| **Carta persona** | Foto a tutta carta, bordo `--ink`. In basso, dal basso verso l'alto: striscia `--sun` con livello, etichette dell'aiuto con icona, striscia `--ink` con la frase (inizio piccolo, risposta grande), etichetta `--sheet` ruotata di −1,5° con nome e provenienza. In alto, un trattino per foto |
| **Barra delle azioni** | Griglia `48px 1fr 1.3fr`, spazio 8px: ↶ solo icona, **✕ Not today** (`--sheet`), **✓ Yes, you** (`--violet`). Icone 20px, testo 15px sempre su una riga (`white-space: nowrap`) |
| **Carta missione** | Biglietto senza foto: fondo `--sheet`, bordo sinistro perforato (cerchi trasparenti di 10px ogni 20px con `mask`), icona 72px, titolo, etichetta del tipo |
| **Timbro** | Contorno `4px double`, colore e forma della città: Milano rettangolo 112×84 rosso, Madrid cerchio 112 viola, Copenaghen quadrato 112 con angoli 24px verde. Dentro: icona, etichetta della missione, città e data. Rotazione fissa tra −8° e +8°, ricavata dalla chiave della missione. `mix-blend-mode: multiply`. Mancante: contorno tratteggiato `--muted`, opacità 0,45 |
| **Barra in basso** | Tre voci con icona e testo: Discover, Matches, Passport. Quella attiva ha una linea di 4px `--ink` sopra |
| **Fascia demo** | Sempre in alto, `--sun`, *Demo: simulated people*. Toccandola si apre il pannello |
| **Pannello** (`Sheet`) | Sale dal basso, fondo `--sheet`, si chiude con ✕, tocco fuori o Esc |

### 6.5 Gesti e animazioni

Tutti i numeri stanno in `src/components/motion.ts`, non sparsi nei componenti.

**Swipe** (stesso componente `SwipeStack` per persone e missioni)
- Si trascina solo in orizzontale (`drag="x"`, `dragMomentum={false}`, `touch-action: pan-y`). Rotazione da −12° a +12° su ±300px, perno in basso.
- La carta sotto passa da scala 0,96 a 1 mentre quella sopra si sposta fino a 110px.
- Dai 30 ai 110px compare il timbro: a destra **YES, YOU** (viola, −14°), a sinistra **NOT TODAY** (`--ink`, +10°). Per le missioni **I'M IN** e **NAH**.
- Vale se lo spostamento supera 110px, oppure se la velocità supera 600px/s con almeno 30px nella stessa direzione. Superati i 110px, `navigator.vibrate?.(15)` una sola volta.
- Uscita: 220ms, fuori schermo. La risposta del server **non** si aspetta. Ritorno: molla `stiffness 500, damping 32`.
- I pulsanti fanno lo stesso percorso: timbro, poi uscita, 260ms in tutto.
- Tocco sul terzo sinistro o destro della foto: foto precedente o successiva. Un tocco con meno di 8px di movimento non è uno swipe.

**Match** (a tutto schermo, 1,2 secondi)
1. 0-350ms: le due foto, come due metà di un biglietto, entrano dai lati, ruotate di −8° e +8°, accelerando.
2. 350ms: urto. Si schiacciano al 94% per 80ms, lo sfondo lampeggia in `--sun` per 120ms, `vibrate([20, 30, 40])`.
3. 350-700ms: rimbalzo a molla, si fermano affiancate con una linea perforata in mezzo.
4. 600-900ms: *"You picked each other."* arriva come un timbro, da scala 1,8 a 1, −6°.
5. 900ms: compaiono i due pulsanti.

**Timbro**
1. 0-180ms: da scala 2,4 e trasparente a scala 1 e pieno, ruotando di 10° fino alla sua inclinazione, accelerando.
2. 180ms: colpo. La pagina trema (x: 0, −4, 4, −2, 0 in 160ms), `vibrate(40)`.
3. 180-480ms: assestamento da scala 1,03 a 1.
4. 600ms: testo e pulsanti.

**Con `prefers-reduced-motion`** (`useReducedMotion`): solo dissolvenze di 150ms, niente tremolii, lampi o rotazioni in movimento. Lo swipe resta, senza rotazione.

### 6.6 Tono dei testi

Frasi brevi, da amico del posto. Mai "dating", "date", "singles", "hot", cuori o ammiccamenti. Mai "platform", "programme", "opportunity". I testi definitivi sono nell'allegato A: se ne serve uno che manca, scrivilo in inglese semplice e segnalalo nel messaggio finale al team.

## 7. Piano a fasi

Si procede in ordine. Alla fine di ogni compito si spunta la casella **nello stesso commit**.

**Regola per i compiti che aspettano le persone** (segnati ⏳): se l'azione richiesta non è stata fatta, lascia la casella vuota, dillo al team e passa al compito successivo che non dipende da quello.

### Fase 1: percorso completo in demo, online (entro il 28 dicembre)

- [x] 1.1 Progetto, comandi e test
- [x] 1.2 Testi, catalogo e limiti
- [x] 1.3 Regole pure
- [ ] 1.4 Schema, identità, errori
- [ ] 1.5 ⏳ Prima pubblicazione (H1, H2, H3)
- [ ] 1.6 Mondo demo
- [ ] 1.7 Carte e swipe sul server
- [ ] 1.8 Match e scelta della missione sul server
- [ ] 1.9 Chat, conferma, timbro e passaporto sul server
- [ ] 1.10 Mosse dei bot
- [ ] 1.11 Base dell'interfaccia e apertura
- [ ] 1.12 Discover
- [ ] 1.13 Momento del match ed elenco dei match
- [ ] 1.14 Swipe delle missioni
- [ ] 1.15 Chat
- [ ] 1.16 Timbro e passaporto
- [ ] 1.17 Test del percorso demo e verifica online

### Fase 2: due telefoni veri in tempo reale (entro il 31 dicembre)

- [ ] 2.1 Profilo vero sul server
- [ ] 2.2 Profilo: passi 1 e 2
- [ ] 2.3 Profilo: passi 3 e 4
- [ ] 2.4 Filtri e carte finite
- [ ] 2.5 Pagina del profilo e cambio di città
- [ ] 2.6 QR della città e demo a due telefoni
- [ ] 2.7 Test con due telefoni simulati e richieste simultanee
- [ ] 2.8 ⏳ Prova con due telefoni veri e versione 0.1 (H5)

### Fase 3: sicurezza, casi limite, rifinitura (entro il 10 gennaio)

- [ ] 3.1 Block, Report, Unmatch
- [ ] 3.2 Test da malintenzionato
- [ ] 3.3 Test: nessuna fuga di informazioni
- [ ] 3.4 Scadenze e pause
- [ ] 3.5 Elimina tutto e pulizia delle demo
- [ ] 3.6 Avviso di sicurezza e timbri mancanti
- [ ] 3.7 Immagine da condividere
- [ ] 3.8 Complimenti
- [ ] 3.9 Foto della missione
- [ ] 3.10 Errori, connessione assente, accessibilità
- [ ] 3.11 Velocità e consumi
- [ ] 3.12 ⏳ Foto vere (H4)

### Fase 4: consegna (entro il 16 gennaio)

- [ ] 4.1 Come funziona, spiegato
- [ ] 4.2 Crediti
- [ ] 4.3 ⏳ README e uso dell'AI (H6)
- [ ] 4.4 Copione del video
- [ ] 4.5 ⏳ Controllo finale e blocco (H7, H8)

## 8. Compiti

**Vale per ogni compito, quindi non è ripetuto nelle schede:**
- "Test" elenca i test da scrivere. Prima del commit deve passare **`npm run check`**; dove è indicato, anche **`npm run e2e`**.
- Se il compito cambia l'interfaccia, avvia l'app, fai uno screenshot a 390×844 e uno a 360×640 e **guardali** prima del commit.
- Ogni commit contiene il codice, i test, `convex/_generated` se è cambiata e la casella spuntata in questo file.
- I percorsi sono relativi alla radice della repo.

### Fase 1

#### 1.1 Progetto, comandi e test
- **Obiettivo:** una pagina vuota ma funzionante, con server locale, test e build.
- **Dipende da:** niente.
- **File:** crea `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `index.html`, `.gitignore`, `.nvmrc`, `scripts/reset-local.mjs`, `convex/schema.ts`, `src/main.tsx`, `src/App.tsx`, `src/styles/tokens.css`, `src/styles/base.css`, `tests/e2e/demo.spec.ts`.
- **Passi:**
  1. Copia i file di configurazione dall'allegato C, identici. Non usare `create-vite`: sovrascriverebbe la repo.
  2. `npm install`.
  3. `convex/schema.ts`: `export default defineSchema({})`.
  4. `tokens.css`: variabili delle sezioni 6.1 e 6.3. `base.css`: azzeramento dei margini, sfondo, carattere, `.app` larga al massimo 440px e alta `100dvh`.
  5. `main.tsx`: carattere, stili, `ConvexProvider` con `new ConvexReactClient(import.meta.env.VITE_CONVEX_URL)`, `BrowserRouter`, `<App />`. `App.tsx`: per ora solo il titolo `Meet Your Local`.
  6. `npx convex dev --once` crea `convex/_generated` e `.env.local`. Se il primo download fallisce, riprova.
  7. `demo.spec.ts`: apre `/` e controlla che si veda il titolo.
- **Accettazione:** `npm run dev` mostra la pagina su `http://localhost:5173`; `npm run build` crea `dist/`; `.env.local` e `.convex` non sono in Git.
- **Test:** `npm run check`, `npm run e2e`.
- **Commit:** `Set up app, backend and tests`

#### 1.2 Testi, catalogo e limiti
- **Obiettivo:** tutti i contenuti fissi in un posto solo.
- **Dipende da:** 1.1.
- **File:** crea `shared/brand.ts`, `shared/limits.ts`, `shared/catalog.ts`, `shared/countries.ts`, `shared/catalog.test.ts`.
- **Passi:**
  1. `brand.ts`: `APP_NAME` e `TAGLINE`. Usa `APP_NAME` anche in `App.tsx`.
  2. `limits.ts`: costanti dell'allegato A.1.
  3. `catalog.ts`: `TOPICS`, `CITIES`, `MISSIONS`, `PROMPTS`, `LANGUAGES`, `GENDERS`, `REPORT_REASONS`, `COMPLIMENTS`, `QUICK_REPLIES` dagli allegati A.2-A.6. Ogni elenco è `as const` e ne deriva il tipo TypeScript.
  4. `countries.ts`: array con tutti i codici ISO 3166-1 alpha-2 (249). I nomi si ottengono nel telefono con `Intl.DisplayNames`, non si scrivono.
- **Accettazione:** nessun testo del catalogo è ripetuto altrove.
- **Test:** 14 missioni con chiavi diverse; solo `shared-kitchen` ha `firstAllowed: false`; ogni missione ha un `topic` valido; ogni città ha `Other` come ultima università; 6 frasi; 249 paesi senza doppioni.
- **Commit:** `Add catalog, copy and limits`

#### 1.3 Regole pure
- **Obiettivo:** le regole spiegabili del prodotto, senza database.
- **Dipende da:** 1.2.
- **File:** crea `shared/rules.ts`, `shared/format.ts`, `shared/validate.ts` e i tre `.test.ts`.
- **Passi:**
  1. `rules.ts` esporta: `genderMatches`, `canMeet`, `median`, `scoreCandidate`, `guideLevel`, `buildDeck`, `makeOrders`, `buildProposalOrder`, `topCompliments`, `dayOf(ms)`, `isActiveMonth(arrive, leave, today)`. Comportamento: 4.3.1, 4.3.2, 4.3.5, D11, D12, D17.
  2. `buildDeck(newTopics, localTopics, doneKeys, isFirst)` restituisce i tre gruppi, già ridotti a 8 chiavi in tutto. `makeOrders(groups, random)` riceve la funzione casuale, così i test ne passano una fissa.
  3. `guideLevel(count)`: `First-timer` (0), `Guide` (1), `Go-to guide` (5), `Local legend` (10), con `nextAt` (`null` all'ultimo).
  4. `format.ts`: `flag(iso2)` crea la bandiera dai codici; `headline(card)` e `guideLine(guidedCount)` seguono l'allegato A.8.
  5. `validate.ts`: `validateProfile`, `validateStay`, `validateFilters`, `validateMessage`. Restituiscono il nome del campo sbagliato, oppure `null`. Limiti: sezione 3.1.
- **Accettazione:** nessun import da `convex` o `react` in `shared/`.
- **Test:** tabella completa genere × filtro (3×4) nei due sensi; `canMeet` falso cambiando un solo elemento per volta (mondo, città, ruolo, pausa, `hidden`, lingua, aiuto); `canMeet(a,b) === canMeet(b,a)` su tutte le combinazioni di genere e filtro; livelli a 0, 1, 4, 5, 9, 10; il punteggio non cambia al variare di `guidedCount`; mazzo di 8 senza cucina la prima volta e con le missioni comuni davanti; i due ordini hanno le stesse chiavi ma sono diversi; complimento con 2 persone nascosto, con 3 visibile.
- **Commit:** `Add matching, deck and level rules with tests`

#### 1.4 Schema, identità, errori
- **Obiettivo:** database pronto e riconoscimento della persona dalla chiave.
- **Dipende da:** 1.3.
- **File:** modifica `convex/schema.ts`; crea `convex/model/session.ts`, `convex/model/errors.ts`, `convex/model/validators.ts`, `convex/model/photos.ts`, `convex/profiles.ts` (solo `me` e `touch`), `convex/test.helpers.ts`, `convex/profiles.test.ts`.
- **Passi:**
  1. Scrivi lo schema della sezione 3.1 per intero, compresi campi e tabelle che serviranno dopo.
  2. `session.ts`: `hashToken`, `getMe`, `requireMe`, `loadPerson(ctx, profileId)` che restituisce profilo, città attiva e `usage`.
  3. `errors.ts`: elenco dei codici dell'allegato A.7 e `fail(code, field?)`.
  4. `photos.ts`: `photoUrl(ctx, photo)` restituisce `path` oppure `ctx.storage.getUrl(storageId)`.
  5. `profiles.me` e `profiles.touch` come in 4.2, con `returns`. `suggestLocalCity` resta `null` fino al compito 2.1.
  6. `test.helpers.ts`: `newTest()` con `import.meta.glob(["./**/*.ts", "./_generated/*.js", "!./**/*.test.ts", "!./test.helpers.ts"])` (il motivo a stella della documentazione di Convex non funziona con questa versione di Vite); `newToken()`; `addPerson(t, overrides)` che inserisce profilo, città e `usage` con valori predefiniti e una foto `path`, e restituisce `{ token, profileId, stayId }`.
- **Accettazione:** `npx convex dev --once` carica lo schema senza errori.
- **Test:** chiave giusta → profilo; chiave sbagliata → `null`; `me` non contiene `tokenHash`, `hidden`, `kind`, `seenCount`.
- **Commit:** `Add schema and device identity`

#### 1.5 ⏳ Prima pubblicazione
- **Obiettivo:** ogni push su `main` va online.
- **Dipende da:** 1.1 e azioni H1, H2, H3.
- **File:** modifica `README.md`, `AGENTS.md`.
- **Passi:**
  1. Chiedi al team l'indirizzo pubblico, se non è già in `AGENTS.md`.
  2. Fai push, aspetta la build, poi `curl -s <indirizzo> | grep 'name="commit"'` e confronta con `git rev-parse HEAD`.
  3. Controlla che `curl -s -o /dev/null -w '%{http_code}' <indirizzo>/discover` dia `200`.
  4. Scrivi l'indirizzo in `README.md` e in `AGENTS.md`.
- **Accettazione:** il codice del commit online è quello di `main`.
- **Test:** i due `curl`.
- **Commit:** `Publish the app and document its URL`

#### 1.6 Mondo demo
- **Obiettivo:** creare in un colpo un mondo con 30 personaggi e un profilo pronto.
- **Dipende da:** 1.4.
- **File:** crea `shared/demoPeople.ts`, `shared/demoPeople.test.ts`, `convex/demo.ts`, `convex/demo.test.ts`, `scripts/make-placeholders.mjs`, `public/demo/people/*.svg`, `public/cities/*.svg`.
- **Passi:**
  1. `demoPeople.ts`: i 30 personaggi e i 2 profili pronti dell'allegato B, le regole per i campi non in tabella, `READY_PHOTOS` (elenco vuoto) e `demoPhotos(id)`, che restituisce i percorsi (`/demo/people/<id>` e, dove prevista, `/demo/people/<id>-b`): `.webp` se la foto è in `READY_PHOTOS`, altrimenti `.svg`.
  2. `make-placeholders.mjs`: crea 42 SVG 900×1200 per le persone (32 più 10 seconde foto; fondo di un colore della tavolozza, sagoma semplice, iniziale grande) e 3 SVG 1080×1920 per le città. Lancialo e aggiungi i file.
  3. `demo.start`: controlla la chiave; crea il mondo e i bot con `usage` e città, oppure entra in `worldId` se esiste e ha meno di 4 umani; aumenta `joined`; crea il profilo pronto; inserisci un sì da ogni bot `likes`; aggiungi la storia (D27): New here ha i timbri `student-night` e `study-spot` a Milano; il Local ha `guidedCount` 4 e quattro righe `guided` con `madrid-new-1`, `madrid-new-2`, `madrid-new-3`, `copenhagen-new-1`.
- **Accettazione:** due demo create insieme non condividono nessun personaggio.
- **Test:** 30 bot con la distribuzione 8/8, 4/3, 4/3; ruolo e città del profilo pronto; secondo umano nello stesso mondo; quinto umano → `WORLD_FULL`; mondo inesistente → `WORLD_NOT_FOUND`; ogni percorso di foto esiste davvero in `public/` (test con `node:fs` nel gruppo `unit`).
- **Commit:** `Add isolated demo worlds`

#### 1.7 Carte e swipe sul server
- **Obiettivo:** mostrare le persone giuste nell'ordine giusto e registrare le scelte.
- **Dipende da:** 1.6.
- **File:** crea `convex/discover.ts`, `convex/discover.test.ts`, `convex/model/meeting.ts`, `convex/model/views.ts`, `convex/model/matching.ts`.
- **Passi:**
  1. `meeting.ts`: `isBlocked(ctx, a, b)` nei due sensi e `loadSide(profile, stay)`, che prepara i dati per `canMeet`.
  2. `views.ts`: `toCard` e `toDetail`, campo per campo, senza copiare interi documenti.
  3. `feed`, `profile`, `swipe`, `undoNo` come in 4.2 e 4.3.2-4.3.3.
  4. `matching.ts`: per ora `createMatch` inserisce il match senza turno (arriva in 1.8).
- **Accettazione:** nessuna risposta contiene punteggio o `seenCount`.
- **Test:** esclusioni una per una; filtri reciproci con database vero; `hiddenByMyFilters` conta solo i miei filtri; quindicesimo sì accettato, sedicesimo `YES_LIMIT`, il giorno dopo si riparte (`vi.setSystemTime`); no illimitati; annulla solo l'ultimo no; doppio sì → un solo match, anche ripetendo; sì non ricambiato e sì verso chi mi ha già detto no danno risposte identiche; chi ha `seenCount` alto scende; il livello non sposta l'ordine; in demo, per i due ruoli, prima carta `shy` e carte 2-5 `likes`.
- **Commit:** `Add discovery feed and swipes`

#### 1.8 Match e scelta della missione sul server
- **Obiettivo:** dal doppio sì alla missione fissata, con il limite di 3.
- **Dipende da:** 1.7.
- **File:** modifica `convex/model/matching.ts`; crea `convex/model/rounds.ts`, `convex/model/missions.ts`, `convex/matches.ts`, `convex/missions.ts` (solo `cancel`), `convex/rounds.test.ts`.
- **Passi:**
  1. Scrivi `createRound`, `castVote`, `answerProposal`, `lockMission`, `roundView` (4.3.5).
  2. Scrivi `changeOpenMissions`, `refreshTimer`, `tryPending` (4.3.6).
  3. Scrivi `endMission` e `closeMatch` (4.3.7).
  4. Completa `createMatch` con turno e scadenza.
  5. Funzioni pubbliche `matches.list`, `matches.get`, `matches.vote`, `matches.answerProposal`, `matches.unmatch`, `missions.cancel`. In `list` e `get` i campi di chat e conferma restano vuoti fino a 1.9.
  6. Aggiungi `nudgeBot` vuota, chiamata nei punti della tabella della sezione 5.
- **Accettazione:** dopo ogni operazione vale la regola "o `roundId` o `missionId`".
- **Test:** doppio sì → missione fissata e contatori a 1; tre missioni con tre persone, la quarta resta in attesa: chi è al limite riceve `yourLimit`, l'altro `saved` e `phase: "waiting"`; annullandone una, quella in attesa si fissa da sola; se anche l'altro è al limite, si fissa quando si libera lui; mazzo finito senza accordo → proposta con il sì davanti; *Change* gira in cerchio; proposta vecchia → `STALE`; proposta accettata da entrambi con uno al limite: chi non è al limite vede ancora `proposal` con `iAccepted`, e *Change* funziona; unmatch libera i posti; un estraneo riceve `NOT_FOUND`; la scadenza si ferma a 3 missioni e riparte con lo stesso tempo residuo.
- **Commit:** `Add mission rounds and the three-mission limit`

#### 1.9 Chat, conferma, timbro e passaporto sul server
- **Obiettivo:** chiudere il giro: scriversi, confermare in due, timbrare.
- **Dipende da:** 1.8.
- **File:** crea `convex/model/chat.ts`, `convex/messages.ts`, `convex/passport.ts`, `convex/messages.test.ts`, `convex/completion.test.ts`; modifica `convex/model/missions.ts`, `convex/missions.ts`, `convex/matches.ts`.
- **Passi:**
  1. `chat.ts`: `sendMessage(ctx, me, match, text)` con i controlli di 4.2, aggiorna `lastActivityAt`.
  2. `messages.list` e `messages.send`.
  3. `confirmDone` come in 4.3.7.
  4. `passport.get` nelle due forme. `countries`: codici diversi, in ordine di arrivo.
  5. Completa `lastMessage`, `mission` e `lastDone` in `matches.list` e `matches.get`.
- **Accettazione:** timbro, conteggio e chiusura avvengono nella stessa mutation.
- **Test:** senza missione fissata → `CHAT_LOCKED`; estraneo → `NOT_FOUND`; match chiuso → `NOT_FOUND`; 501 caratteri → `INVALID_INPUT`; una sola conferma non basta; confermare due volte da soli non basta; con due conferme: un timbro, `guidedCount` 1, chat ancora aperta, nuovo turno; due missioni con la stessa persona → `guidedCount` resta 1; due persone → 2; stessa missione con un altro Local → un solo timbro; missione annullata → nessun timbro.
- **Commit:** `Add chat, double confirmation, stamps and passport`

#### 1.10 Mosse dei bot
- **Obiettivo:** i personaggi della demo rispondono da soli.
- **Dipende da:** 1.9.
- **File:** crea `shared/demoScript.ts`, `convex/bots.ts`, `convex/bots.test.ts`; modifica `convex/model/matching.ts` (`nudgeBot`).
- **Passi:**
  1. `demoScript.ts`: frasi dell'allegato A.9.
  2. `nudgeBot` programma con `ctx.scheduler.runAfter` una `internalMutation` di `bots.ts`, secondo la tabella della sezione 5.
  3. Le mutation dei bot rispettano le quattro regole della sezione 5.
- **Accettazione:** cercando `"bot"` in `convex/`, l'unico controllo del tipo di persona fuori da `demo.ts` e `bots.ts` è in `nudgeBot`.
- **Test:** con `vi.useFakeTimers()` e `t.finishAllScheduledFunctions(vi.runAllTimers)`: percorso intero da `demo.start` al timbro per i due ruoli, con risposta a ogni passo; proposta accettata dal bot; match chiuso prima della mossa → nessun errore; partendo da 4 persone accompagnate il Local arriva a 5 e diventa `Go-to guide`.
- **Commit:** `Make demo people act through the real rules`

#### 1.11 Base dell'interfaccia e apertura
- **Obiettivo:** telaio dell'app, stile e ingresso in demo.
- **Dipende da:** 1.6.
- **File:** crea `src/lib/session.ts`, `src/lib/errors.ts`, `src/components/{Button,TopBar,TabBar,DemoBanner,Sheet,Chip,Label,TopicIcon,ErrorBoundary}.tsx` con i loro `.module.css`, `src/components/motion.ts`, `src/screens/landing/Landing.tsx`; modifica `src/App.tsx`.
- **Passi:**
  1. `session.ts`: chiavi e modalità in `localStorage` (sezione 5, "Due chiavi"); `useSession()` restituisce `token`, `mode`, `me`, `startDemo(role)`, `exitDemo()`, `resetDemo()`. `resetDemo` chiama `demo.start` con una chiave nuova e lo stesso ruolo, poi sostituisce la vecchia.
  2. Rotte della sezione 2, con segnaposto per le schermate non ancora fatte. `undefined` da `useQuery` vuol dire "sto caricando": non reindirizzare finché `me` non è arrivato. Se `me` è `null`, le pagine interne portano a `/`; se `me` esiste, `/` porta a `/discover`.
  3. `Landing`: foto di città a tutto schermo (Milano, oppure la città del parametro `city`), frase `New city. Pick your people.` su etichetta, pulsante `Start`, sotto `Try the demo`. Toccandolo si apre un pannello con `New here` e `Local`.
  4. `DemoBanner` visibile solo se `me.demo`, con pannello `Reset demo` ed `Exit demo`.
  5. `TopBar`: titolo e icona del profilo. `TabBar`: tre voci.
  6. All'avvio, con un profilo, chiama `touch` una volta.
- **Accettazione:** dalla prima pagina si entra in demo con due tocchi; ricaricando si resta dentro; *Exit demo* riporta all'apertura.
- **Test:** `demo.spec.ts`: ingresso nei due ruoli, fascia visibile, ricarica, uscita. `npm run e2e`.
- **Commit:** `Add app shell, landing and demo entry`

#### 1.12 Discover
- **Obiettivo:** la schermata principale, con carte che hanno peso.
- **Dipende da:** 1.7, 1.11.
- **File:** crea `src/components/SwipeStack.tsx`, `src/components/PersonCard.tsx`, `src/lib/useDeck.ts`, `src/screens/discover/Discover.tsx`, `src/screens/discover/PersonSheet.tsx` e i `.module.css`.
- **Passi:**
  1. `useDeck(items, idOf, resetKey)`: tiene l'ordine locale. Quando arrivano dati nuovi: togli chi non c'è più, aggiungi i nuovi in fondo, **non riordinare** quelli già presenti. Tieni un insieme di carte già decise, così non riappaiono mentre il server risponde. Se cambia `resetKey` riparti da zero. Espone `top`, `next`, `decide(id)`, `putBack(id)`.
  2. `SwipeStack` generico: riceve carta sopra, carta sotto, testi dei due timbri, `onDecide(id, yes)`. Gesti e numeri della sezione 6.5. Espone `swipe("yes" | "no")` per i pulsanti.
  3. `PersonCard` come in 6.4, con `headline` e `guideLine`.
  4. Pulsanti ↶, ✕, ✓ con `aria-label` `Undo last no`, `Not today`, `Yes, you`. ↶ è attivo solo dopo un no in questa visita e una volta per no.
  5. Tocco sul nome: `PersonSheet` con `discover.profile`.
  6. Se `swipe` fallisce: `NOT_AVAILABLE` → passa oltre in silenzio; `YES_LIMIT` → rimetti la carta e mostra il testo; altro → rimetti la carta e mostra l'errore.
  7. Finite le carte: `That's everyone for today`. Il resto arriva in 2.4.
- **Accettazione:** trascinamento fluido con il pollice; durante un trascinamento la carta non cambia mai; precarica le foto delle due carte successive.
- **Test:** `demo.spec.ts`: ✕, poi ↶ riporta la stessa persona; swipe trascinando con il mouse di 150px; tocco sul nome apre il profilo.
- **Commit:** `Add Discover with weighted swipe cards`

#### 1.13 Momento del match ed elenco dei match
- **Obiettivo:** la piccola festa, su tutti e due i telefoni.
- **Dipende da:** 1.8, 1.12.
- **File:** crea `src/lib/seen.ts`, `src/components/MatchMoment.tsx`, `src/screens/matches/Matches.tsx` e i `.module.css`; modifica `src/App.tsx`.
- **Passi:**
  1. `seen.ts`: elenchi in `localStorage` `mylocal.seenMatches` e `mylocal.seenStamps`, svuotati quando cambia la chiave attiva.
  2. `MatchMoment` sta in `App.tsx`, osserva `matches.list` e mostra a tutto schermo i match mai visti, uno alla volta. Così appare anche a chi ha detto sì per primo. Animazione in 6.5.
  3. Pulsanti `Pick a mission` (va a `/matches/:id/missions`) e `Keep swiping` (chiude).
  4. `Matches`: righe con foto, nome, missione o `Pick a mission`, ultimo messaggio, `Expires soon` se serve. Vuoto: testo A.8.
- **Accettazione:** il momento del match appare una sola volta per match, anche ricaricando.
- **Test:** `demo.spec.ts`: sì alla prima carta (nessun match), sì alla seconda → `You picked each other.`; ricarica → non riappare; la riga è in *Matches*.
- **Commit:** `Add match moment and match list`

#### 1.14 Swipe delle missioni
- **Obiettivo:** scegliere la missione in due.
- **Dipende da:** 1.10, 1.13.
- **File:** crea `src/components/MissionCard.tsx`, `src/screens/missions/Missions.tsx` e i `.module.css`.
- **Passi:**
  1. Usa lo stesso `SwipeStack` con `MissionCard` e i timbri `I'M IN` e `NAH`. In alto `You and {name}` e `{voted} of {total}`.
  2. Una vista per ogni `phase`: `voting` carte; `waiting` testo di attesa; `proposal` carta ferma con `Accept` e `Change`, oppure `Waiting for {name}` e `Change` se ho già accettato; `yourLimit` testo A.8 con link a *Matches*; `empty` testo A.8.
  3. Quando `mission` compare: `Mission locked.` come un timbro sulla carta, poi `Open chat`.
- **Accettazione:** la vista cambia da sola quando l'altra persona sceglie.
- **Test:** `demo.spec.ts`: sì finché non appare `Mission locked.`, poi apri la chat.
- **Commit:** `Add two-person mission swiping`

#### 1.15 Chat
- **Obiettivo:** mettersi d'accordo in fretta e uscire dall'app.
- **Dipende da:** 1.14.
- **File:** crea `src/screens/chat/Chat.tsx`, `src/screens/chat/MissionHeader.tsx` e i `.module.css`.
- **Passi:**
  1. In alto, fissi: nome, menu con `Unmatch`, `Block`, `Report` (gli ultimi due si collegano in 3.1: fino ad allora non mostrarli), poi la missione con `Done!` e `Cancel mission`.
  2. Tre risposte rapide sotto la missione. Toccarne una la invia subito.
  3. Messaggi in fondo, scorrimento automatico, campo con massimo 500 caratteri, invio con il pulsante o con Invio.
  4. Se non c'è una missione aperta: al posto della missione, `Pick a mission`.
  5. `Cancel mission` e `Unmatch` chiedono conferma nel pannello.
  6. Se `matches.get` diventa `null`: `This chat is closed.` e pulsante per tornare.
- **Accettazione:** con la tastiera aperta, campo e missione restano visibili a 360×640.
- **Test:** `demo.spec.ts`: `Today?` → arriva la risposta del personaggio.
- **Commit:** `Add chat with pinned mission and quick replies`

#### 1.16 Timbro e passaporto
- **Obiettivo:** il premio finale e il motivo per tornare.
- **Dipende da:** 1.15.
- **File:** crea `src/components/Stamp.tsx`, `src/components/StampMoment.tsx`, `src/screens/passport/{Passport,StampBook,GuidePanel}.tsx` e i `.module.css`; modifica `src/App.tsx`, `Chat.tsx`.
- **Passi:**
  1. `Done!` chiama `confirmDone`; poi `Waiting for {name} to confirm`.
  2. `StampMoment` in `App.tsx`: osserva `lastDone` in `matches.list` e appare su entrambi i telefoni, una volta sola. Animazione in 6.5. Per il Local, sotto il timbro, la frase con il numero aggiornato e il livello.
  3. Pulsanti `Another one?` (torna alle missioni) e `See passport`.
  4. `StampBook`: griglia di 14 timbri, quelli mancanti in grigio, titolo `{City} passport`, `{n} of 14`. Con più città, etichette per cambiare passaporto.
  5. `GuidePanel`: frase con il numero, livello, quante persone mancano al prossimo, bandiere dei Paesi. Con zero: `Be the first`, mai "0".
- **Accettazione:** chi è New here non vede livelli né conteggi di persone.
- **Test:** `demo.spec.ts`: `Done!` → timbro → passaporto con 3 timbri; come Local, `Go-to guide`.
- **Commit:** `Add stamp moment and passport`

#### 1.17 Test del percorso demo e verifica online
- **Obiettivo:** la prova che un giudice, da solo, vede tutto in meno di 2 minuti.
- **Dipende da:** 1.5, 1.16.
- **File:** modifica `tests/e2e/demo.spec.ts`; correzioni dove serve.
- **Passi:**
  1. Riscrivi `demo.spec.ts` in due test, uno per ruolo: percorso intero dall'apertura al passaporto. Misura il tempo e conta i tocchi.
  2. Correggi ciò che rallenta o confonde. Tocchi massimi dall'apertura al timbro: 20.
  3. Push, controlla il codice del commit online, chiedi al team di fare il percorso su un iPhone e un Android dal sito pubblico.
- **Accettazione:** ogni test dura meno di 60 secondi; il team conferma il percorso online in meno di 2 minuti.
- **Test:** `npm run check`, `npm run e2e`.
- **Commit:** `Cover the full demo journey end to end`

### Fase 2

#### 2.1 Profilo vero sul server
- **Obiettivo:** creare e modificare un profilo reale, con foto.
- **Dipende da:** 1.9.
- **File:** modifica `convex/profiles.ts`, `convex/model/photos.ts`, `convex/profiles.test.ts`.
- **Passi:**
  1. `create`, `update`, `setPhotos`, `getUploadUrl`, `setStay`, `setFilters`, `setPaused` come in 4.2, usando `shared/validate.ts`.
  2. `create` nasce **senza foto**: finché `photos` è vuoto la persona vede le carte ma non appare e non può swipare.
  3. `suggestLocalCity` in `me`: confronta `homeCity`, senza maiuscole né accenti, con i nomi in `CITIES[].aliases`.
- **Accettazione:** nessuna foto si può collegare senza passare da `setPhotos`.
- **Test:** creazione valida; seconda creazione con la stessa chiave → `ALREADY_EXISTS`; `adult` falso → `NOT_ADULT`; un caso sbagliato per ogni campo; New here senza date → errore, Local con date → errore; foto troppo grande o di tipo sbagliato rifiutata; `path` inventato rifiutato; New here a Madrid e poi Local a Milano: una sola città attiva, timbri e conteggi di ognuna intatti; Local creato senza alcun campo su esperienze all'estero.
- **Commit:** `Add real profiles, stays and photo storage`

#### 2.2 Profilo: passi 1 e 2
- **Obiettivo:** dove sei, chi sei, da dove vieni.
- **Dipende da:** 1.11, 2.1.
- **File:** crea `src/screens/join/{Join,StepCity,StepYou}.tsx`, `src/components/{Field,Choice,Combo}.tsx` e i `.module.css`.
- **Passi:**
  1. `Join` tiene i dati in memoria e in `sessionStorage` (le foto no), con barra a 4 segmenti e pulsante indietro.
  2. Passo 1: `Which city are you in?` con tre pulsanti grandi, università da elenco, `I just got here` / `I know this place`. Con il primo compaiono mese di arrivo (predefinito: mese attuale) e di partenza (predefinito: +5 mesi).
  3. Passo 2: nickname, casella `I'm 18 or older`, genere, `Where are you from?` con Paese (campo con ricerca), città, università di casa facoltativa, lingue (inglese già scelto, più quella del telefono se è nell'elenco).
  4. `Continue` si attiva solo se `shared/validate.ts` non segnala errori. L'errore appare sotto il campo.
  5. `/?city=milan` apre `Join` con la città già scelta.
- **Accettazione:** ogni passo sta in una schermata a 390×844, tastiera chiusa. Nessuna domanda su Erasmus o esperienze all'estero.
- **Test:** `tests/e2e/two-phones.spec.ts`: compila i due passi come New here e come Local.
- **Commit:** `Add onboarding steps one and two`

#### 2.3 Profilo: passi 3 e 4
- **Obiettivo:** foto, due frasi, aiuto offerto o cercato, prima carta.
- **Dipende da:** 2.2.
- **File:** crea `src/lib/image.ts`, `src/screens/join/{StepPhotos,StepPrompts}.tsx` e i `.module.css`.
- **Passi:**
  1. `image.ts`: `prepareImage(file)` disegna su `canvas` con lato lungo massimo 1200px ed esporta JPEG qualità 0,8; se supera 900.000 byte riprova con 0,6. Ridisegnare **toglie i dati di posizione** dalla foto. Se il file non si apre: `We can't read that photo. Try another one.`
  2. Passo 3: da 1 a 4 foto con anteprima, togli, e sposta in prima posizione.
  3. Passo 4: due frasi scelte tra sei, contatore fino a 80; sotto, `What can you offer?` o `What do you need?` con le 8 etichette, da 1 a 3.
  4. In fondo, piccolo: `People in your city will see this profile. You can delete everything any time.`
  5. `Show me people`: `profiles.create`, vai a `/discover`, carica le foto in parallelo e chiama `setPhotos`. Se il caricamento fallisce: fascia `Your photo didn't upload.` con `Try again`.
  6. Con un profilo senza foto, `Discover` mostra `Add a photo to start swiping.` e `Add a photo`, che apre `StepPhotos` in un pannello.
- **Accettazione:** dal tocco su `Start` alla prima carta in meno di 60 secondi per una persona, misurati dal team in 2.8.
- **Test:** `two-phones.spec.ts`: completa i 4 passi con una foto di prova generata nel test e arriva alle carte; in `image.ts` il risultato non contiene il segmento `Exif` (verificato nel browser).
- **Commit:** `Add onboarding photos, prompts and topics`

#### 2.4 Filtri e carte finite
- **Obiettivo:** scegliere chi si vede e da chi si è visti, senza sorprese.
- **Dipende da:** 1.12, 2.1.
- **File:** crea `src/screens/discover/{Filters,NoMoreCards}.tsx` e i `.module.css`; modifica `Discover.tsx`.
- **Passi:**
  1. Icona in alto a destra, pannello con `Show me`, `Show me to`, `Languages`, `What they offer` (per New here) o `What they need` (per Local). Sotto `Show me to`: `Filters work both ways. If you can't see them, they can't see you.`
  2. Si salva con `Apply`. Un punto sull'icona se c'è almeno un filtro attivo.
  3. `NoMoreCards`: `That's everyone for today`. Se `hiddenByMyFilters` > 0: `{n} more if you widen your filters.` con `Open filters`. Poi `Share the city QR` (collegato in 2.6). Fuori dalla demo anche `Try the demo`.
  4. In pausa: `You're on pause. Nobody sees you, and you don't see them.` con `Resume`.
  5. `/discover?for=<topic>`: passa `boost` e mostra `Showing {topic} first` con ✕ per toglierlo.
- **Accettazione:** nessun filtro si allarga da solo.
- **Test:** `demo.spec.ts`: `Show me: Women` lascia solo donne; con un filtro che esclude tutti appare il numero di persone nascoste.
- **Commit:** `Add two-way filters and end-of-cards screen`

#### 2.5 Pagina del profilo e cambio di città
- **Obiettivo:** modificare tutto ciò che si è scritto; passare da New here a Madrid a Local a Milano.
- **Dipende da:** 2.3, 2.4.
- **File:** crea `src/screens/profile/{Profile,EditProfile,ChangeCity}.tsx` e i `.module.css`.
- **Passi:**
  1. `Profile`: la propria carta com'è vista dagli altri, poi `Edit profile`, `Change city`, `Filters`, `Pause`, `Blocked people` e `Delete everything` (gli ultimi due arrivano in 3.1 e 3.5: fino ad allora non mostrarli).
  2. `EditProfile` riusa i componenti dei passi 2, 3 e 4.
  3. `ChangeCity` riusa `StepCity` e le etichette dell'aiuto. Se la città è già nota, i campi partono dai valori salvati.
  4. Se `suggestLocalCity` non è `null`: riquadro `You know {City}. Want to show someone around?` con `Be a Local in {City}`, che apre `ChangeCity` già compilato come Local. Stesso riquadro in `NoMoreCards`.
- **Accettazione:** i match della città precedente restano in *Matches*.
- **Test:** `demo.spec.ts`: come New here a Milano, tocca il riquadro, diventa Local a Madrid, vede le carte di Madrid e il passaporto da Local; torna a Milano e ritrova i 2 timbri.
- **Commit:** `Add profile page and city switching`

#### 2.6 QR della città e demo a due telefoni
- **Obiettivo:** far entrare un secondo telefono con una scansione.
- **Dipende da:** 2.4.
- **File:** crea `src/components/CityQr.tsx`, `src/lib/share.ts` e il `.module.css`; modifica `Landing.tsx`, `NoMoreCards.tsx`, `DemoBanner.tsx`.
- **Passi:**
  1. `CityQr`: QR con `qrcode` in `--ink` su `--sheet`, 240px, e `Share link` (`navigator.share`, altrimenti copia).
  2. Link: `/?city=<città>`; in demo si aggiungono `&demo=<worldId>&role=<ruolo opposto al mio>`.
  3. Si apre da `NoMoreCards` e, in demo, dal pannello della fascia con il testo `Bring a second phone`.
  4. `Landing` con `demo` e `role`: un solo pulsante grande, `Join the demo as a Local` o `Join the demo as New here`. `WORLD_NOT_FOUND` e `WORLD_FULL`: testo A.7 e ingresso normale. Le precedenze tra link e profili già presenti sono nella sezione 5, "Link dal QR".
- **Accettazione:** il secondo telefono, senza cercare, trova il primo come prima carta, e viceversa.
- **Test:** `two-phones.spec.ts`: due contesti nella stessa demo si vedono in cima, si scelgono, e il momento del match appare su **entrambi** senza ricaricare.
- **Commit:** `Add city QR and two-phone demo`

#### 2.7 Test con due telefoni simulati e richieste simultanee
- **Obiettivo:** dimostrare i criteri più delicati su un server vero.
- **Dipende da:** 2.5, 2.6.
- **File:** modifica `tests/e2e/two-phones.spec.ts`; crea `tests/e2e/concurrency.spec.ts`.
- **Passi:**
  1. `two-phones.spec.ts`, app vera, Copenaghen: due profili creati da zero, swipe, match, missione, messaggio che arriva all'altro, doppia conferma, timbro da una parte e numero dall'altra.
  2. `concurrency.spec.ts` usa `ConvexHttpClient` di `convex/browser` verso `http://127.0.0.1:3210`, senza schermate. Una funzione d'aiuto crea una persona con `profiles.create`, `getUploadUrl`, una foto minuscola caricata con `fetch` e `setPhotos`. Casi: venti coppie si dicono sì nello stesso istante (`Promise.all`) e ogni coppia ha un solo match; una persona con 2 missioni aperte riceve cinque doppi sì insieme e resta a 3; due conferme simultanee danno un timbro e un solo +1; due voti simultanei fissano una sola missione.
- **Accettazione:** `npm run e2e` passa 3 volte di seguito.
- **Test:** quelli descritti.
- **Commit:** `Prove two-phone flow and simultaneous requests`

#### 2.8 ⏳ Prova con due telefoni veri e versione 0.1
- **Obiettivo:** prima versione completa, provata da persone.
- **Dipende da:** 1.17, 2.7 e azione H5.
- **File:** correzioni dove serve; crea `docs/TEST_NOTES.md`.
- **Passi:**
  1. Dai al team la lista dell'azione H5. Aspetta i risultati.
  2. Correggi i problemi, uno per commit, con un test quando è possibile.
  3. Scrivi in `docs/TEST_NOTES.md` data, telefoni, browser, tempi misurati. Nessun nome di persona.
- **Accettazione:** iPhone e Android completano insieme il percorso dal sito pubblico; prima carta in meno di 60 secondi, cronometrata.
- **Test:** `npm run check`, `npm run e2e`.
- **Commit:** `Record first full version test`, poi `git tag v0.1 && git push origin v0.1`

### Fase 3

#### 3.1 Block, Report, Unmatch
- **Obiettivo:** chiudere subito con una persona, senza avvisarla.
- **Dipende da:** 2.7.
- **File:** crea `convex/safety.ts`, `convex/safety.test.ts`, `src/components/SafetySheet.tsx`, `src/screens/profile/Blocked.tsx` e i `.module.css`; modifica `Chat.tsx`, `PersonSheet.tsx`, `Profile.tsx`.
- **Passi:**
  1. `block`: riga in `blocks`; se c'è un match attivo `closeMatch("block")`. `unblock` toglie la riga, ma la persona non torna tra le carte (D10).
  2. `report`: una riga per coppia; blocca; conta le persone diverse e con 3 mette `hidden = true`.
  3. `SafetySheet`: `Unmatch`, `Block`, `Report` con i quattro motivi e il testo `They won't know. We'll also hide you from each other.`
  4. `Blocked`: elenco con `Unblock`.
- **Accettazione:** chi è bloccato legge `This chat is closed.`, identico a un unmatch.
- **Test:** dopo un blocco nessuno dei due è nelle carte, nei profili o nei match dell'altro, in tutti e due i sensi; missione aperta annullata e posto liberato; la stessa persona che segnala 3 volte conta 1; tre persone diverse → sparisce dalle carte; E2E: il blocco su un telefono chiude la chat aperta sull'altro.
- **Commit:** `Add block, report and unmatch`

#### 3.2 Test da malintenzionato
- **Obiettivo:** provare che le regole reggono chiamando il server direttamente.
- **Dipende da:** 3.1.
- **File:** crea `convex/hostile.test.ts`; correzioni dove serve.
- **Passi:**
  1. Per **ogni** funzione pubblica della sezione 4.2: chiamala con chiave vuota, chiave inventata, chiave di un estraneo, id di un altro mondo.
  2. Aggiungi i casi mirati elencati nei test.
  3. Un test elenca le funzioni pubbliche esportate e fallisce se ne trova una non coperta.
- **Accettazione:** ogni chiamata indebita dà `null` (query) o un errore previsto (mutation), mai dati.
- **Test:** scrivere senza match, con match ma senza missione, dopo unmatch e dopo block; votare in un match altrui; votare una missione fuori dal mazzo; confermare per l'altro; swipare se stessi, una persona del proprio ruolo, di un'altra città o mondo, in pausa, nascosta, senza foto; far finta di avere un altro `today` non aumenta i sì disponibili; collegare la foto di un altro; dare un complimento da Local.
- **Commit:** `Add hostile client tests`

#### 3.3 Test: nessuna fuga di informazioni
- **Obiettivo:** nessuna risposta rivela match o missioni di una persona con altri.
- **Dipende da:** 3.2.
- **File:** crea `convex/privacy.test.ts`; correzioni dove serve.
- **Passi:**
  1. Test di confronto: B legge `feed`, `profile`, `matches.list`, `matches.get`, `messages.list`. Poi A ottiene tre match e tre missioni aperte con altre persone. B rilegge: le risposte devono essere **identiche**.
  2. Stesso confronto tra "A non ha ancora votato" e "A ha votato sì ma è al limite", sia durante lo swipe delle missioni sia durante una proposta.
  3. Un test controlla che ogni funzione pubblica dichiari `returns`.
- **Accettazione:** se un campo cambia, si corregge il server, non il test.
- **Test:** quelli descritti; in più, nessuna risposta contiene le parole `openMissions` (tranne `me`), `seenCount`, `hidden`, `botReply`, `closedReason`, `pendingKey`, `remainingMs`.
- **Commit:** `Prove responses never leak other matches`

#### 3.4 Scadenze e pause
- **Obiettivo:** 72 ore senza missione, 14 giorni senza doppia conferma, avviso prima.
- **Dipende da:** 2.7.
- **File:** crea `convex/cleanup.ts`, `convex/crons.ts`, `convex/cleanup.test.ts`; modifica `Matches.tsx`.
- **Passi:**
  1. `cleanup.sweep` e il suo cron ogni 15 minuti (4.4), con `crons.interval`.
  2. Etichetta `Expires soon` nella riga e pallino su *Matches* se almeno una riga la ha.
  3. Match scaduto: sparisce dall'elenco, senza messaggi.
- **Accettazione:** nessuna risposta contiene l'ora di scadenza.
- **Test** (con `vi.setSystemTime`): a 71 ore attivo e in scadenza, a 73 chiuso; con la pausa la scadenza slitta esattamente della pausa; `expiresSoon` non torna `false` durante una pausa; dopo la prima missione nessuna scadenza; missione a 14 giorni chiusa senza timbro, posto liberato e missione in attesa fissata; una sola conferma non salva la missione.
- **Commit:** `Add match and mission expiry`

#### 3.5 Elimina tutto e pulizia delle demo
- **Obiettivo:** cancellazione vera e database piccolo.
- **Dipende da:** 3.4.
- **File:** modifica `convex/profiles.ts`, `convex/cleanup.ts`, `convex/crons.ts`, `src/screens/profile/Profile.tsx`, `src/lib/session.ts`; crea `convex/deletion.test.ts`.
- **Passi:**
  1. `deleteMe` e `internal.cleanup.purgeProfile` (4.3.8).
  2. `cleanup.oldWorlds` con cron ogni ora (4.4). Quando un blocco è pieno, la funzione riprogramma se stessa.
  3. `Delete everything`: pannello con `This removes your profile, photos, chats and stamps. No undo.` e `Delete everything`. Poi cancella la chiave e torna a `/`.
  4. `Reset demo` chiama prima `deleteMe` con la vecchia chiave.
- **Accettazione:** dopo la cancellazione, nessuna tabella contiene l'id della persona, tranne `guided.newId`.
- **Test:** scorri tutte le tabelle e cerca l'id; i file delle foto non ci sono più; l'altra persona conserva timbro e numero; un mondo di 25 ore sparisce del tutto, uno di 23 resta; il mondo `real` non viene toccato.
- **Commit:** `Add full deletion and demo cleanup`

#### 3.6 Avviso di sicurezza e timbri mancanti
- **Obiettivo:** ricordare come incontrarsi; dare un motivo per tornare.
- **Dipende da:** 1.16, 2.4.
- **File:** modifica `Missions.tsx`, `MissionHeader.tsx`, `StampBook.tsx`.
- **Passi:**
  1. La prima volta che a una persona si fissa una missione: pannello `Meet in public. Tell a friend.` con `Got it`. Si ricorda in `localStorage`.
  2. La stessa frase resta sotto la missione in chat finché la coppia non ha completato la prima (`doneCount` = 0).
  3. Toccando un timbro mancante: pannello con titolo della missione e `Find someone for this`, che apre `/discover?for=<topic>`.
- **Accettazione:** l'app non dice mai che livelli o numeri garantiscono sicurezza.
- **Test:** `demo.spec.ts`: l'avviso appare una volta; da un timbro mancante di tipo Nightlife la prima carta offre Nightlife.
- **Commit:** `Add safety reminder and find someone for this`

#### 3.7 Immagine da condividere
- **Obiettivo:** condividere il passaporto senza dati di altri.
- **Dipende da:** 1.16.
- **File:** crea `src/screens/passport/shareImage.ts`; modifica `Passport.tsx`, `src/lib/share.ts`.
- **Passi:**
  1. `canvas` 1080×1350 con sfondo, carattere e timbri dell'app. New here: `My Madrid: 9 stamps`. Local: `I showed 10 people around Madrid` e il livello. In basso nome dell'app e indirizzo.
  2. `navigator.share({ files })` se `navigator.canShare` lo permette, altrimenti scarica il PNG.
- **Accettazione:** nell'immagine non ci sono nickname, foto o Paesi di altre persone.
- **Test:** `demo.spec.ts`: il pulsante `Share` produce un PNG di almeno 20 KB. Guarda l'immagine.
- **Commit:** `Add shareable passport image`

#### 3.8 Complimenti
- **Obiettivo:** dire grazie senza voti.
- **Dipende da:** 1.16.
- **File:** modifica `convex/missions.ts`, `convex/completion.test.ts`, `StampMoment.tsx`, `PersonSheet.tsx`, `GuidePanel.tsx`.
- **Passi:**
  1. `missions.compliment`: salva sulla missione; se la quaterna non esiste ancora, inseriscila e aumenta `stays.compliments[kind]`.
  2. Per chi è New here, dopo il timbro: `Leave one compliment?` con quattro etichette e `Skip`.
  3. Mostra i primi due con almeno 3 persone nel profilo aperto e nel pannello del Local.
- **Accettazione:** nessun numero accanto ai complimenti.
- **Test:** tre complimenti uguali dalla stessa persona contano 1; da tre persone compare; un solo complimento per missione; un Local non può darne.
- **Commit:** `Add compliments`

#### 3.9 Foto della missione
- **Obiettivo:** un ricordo privato, da condividere solo se entrambi vogliono.
- **Dipende da:** 1.16, 2.3.
- **File:** modifica `convex/missions.ts`, `convex/completion.test.ts`, `StampMoment.tsx`, `Chat.tsx`; crea `src/components/MissionPhoto.tsx` e il `.module.css`.
- **Passi:**
  1. `setPhoto` e `setShareOk` come in 4.2, con `prepareImage`.
  2. `Add a photo (optional)` compare mentre si aspetta l'altra conferma e sotto il timbro. `Only you two can see it.`
  3. Interruttore `OK to share`. Quando entrambi accettano: `Share photo`.
- **Accettazione:** con un solo consenso il pulsante di condivisione non esiste.
- **Test:** un estraneo non riceve mai l'indirizzo della foto; sostituire la foto azzera i consensi; chi non l'ha caricata non può toglierla.
- **Commit:** `Add private mission photo with double consent`

#### 3.10 Errori, connessione assente, accessibilità
- **Obiettivo:** l'app non lascia mai una pagina bianca e si usa anche senza swipe.
- **Dipende da:** 3.1, 3.6.
- **File:** modifica `ErrorBoundary.tsx`, `App.tsx`, componenti che lo richiedono.
- **Passi:**
  1. Fascia `You're offline. We'll catch up when you're back.` quando `useConvexConnectionState().isWebSocketConnected` è falso per più di 3 secondi.
  2. Ogni pulsante si disattiva mentre aspetta il server. Ogni errore ha un testo di A.7.
  3. Etichette per lettori di schermo, ordine del focus nei pannelli, Esc per chiudere, tasti ← e → per swipare, `aria-live` per match, missione fissata e timbro.
  4. `prefers-reduced-motion` ovunque (6.5).
  5. Nomi di 20 caratteri, frasi di 80, foto molto larghe o molto alte: nulla esce dai bordi a 360×640.
- **Accettazione:** tutto il percorso demo si completa solo da tastiera.
- **Test:** `demo.spec.ts` ripetuto con `reducedMotion: "reduce"`; un test solo da tastiera fino al match; `context.setOffline(true)` mostra la fascia.
- **Commit:** `Harden error, offline and accessibility states`

#### 3.11 Velocità e consumi
- **Obiettivo:** prima carta rapida e limiti gratuiti lontani.
- **Dipende da:** 3.5, 3.10.
- **File:** modifiche dove serve; aggiorna `docs/TEST_NOTES.md`.
- **Passi:**
  1. `npm run build`: JavaScript iniziale sotto 200 KB compressi. Se è di più, carica con `React.lazy` le schermate diverse da apertura e Discover.
  2. Foto demo in WebP sotto 120 KB, con dimensioni dichiarate per evitare salti.
  3. Chiedi al team di fare 5 demo complete e di leggere *Usage* nella dashboard di Convex prima e dopo. Scrivi consumo per demo e quante demo stanno nel mese.
  4. Se una demo consuma più di 2 MB di *Database I/O*, riduci le letture del feed (meno candidati, meno query contemporanee).
- **Accettazione:** almeno 500 demo al mese dentro ogni limite.
- **Test:** `npm run check`, `npm run e2e`.
- **Commit:** `Trim load size and measure usage`

#### 3.12 ⏳ Foto vere
- **Obiettivo:** sostituire i segnaposto.
- **Dipende da:** 1.6 e azione H4.
- **File:** crea `scripts/prepare-photos.mjs`; modifica `shared/demoPeople.ts`, `public/demo/people/`, `public/cities/`, `docs/CREDITS.md`.
- **Passi:**
  1. Lo script legge `photos-inbox/` (ignorata da Git), con `sharp` ritaglia a 900×1200 (città 1080×1920), toglie i metadati e scrive WebP qualità 75.
  2. Aggiungi gli id a `READY_PHOTOS`, togli gli SVG sostituiti, scrivi una riga in `CREDITS.md` per ogni foto.
  3. Guarda ogni carta: il viso non deve finire sotto le etichette. Se succede, usa `object-position`.
- **Accettazione:** nessuna foto senza riga nei crediti; nessun metadato EXIF.
- **Test:** il gruppo `unit` controlla che ogni id di `READY_PHOTOS` abbia il file e una riga in `CREDITS.md`.
- **Commit:** `Add licensed demo photos and credits`

### Fase 4

#### 4.1 Come funziona, spiegato
- **Obiettivo:** ogni membro del team sa spiegare il codice ai giudici.
- **Dipende da:** 3.5.
- **File:** crea `docs/HOW_IT_WORKS.md` (in italiano).
- **Passi:** massimo 2 pagine: il percorso di uno swipe, dal dito al database e ritorno; perché due sì contemporanei danno un match; come funziona il limite di 3 senza rivelarlo; filtri reciproci; ordine delle carte con un esempio di punteggio; demo e app vera; cosa sono `args` e `returns`. Per ogni punto, file e funzione da aprire. In fondo, 10 domande probabili dei giudici con risposta breve.
- **Accettazione:** ogni file e funzione citati esistono.
- **Test:** `npm run check`.
- **Commit:** `Explain how the app works`

#### 4.2 Crediti
- **Obiettivo:** dichiarare tutto ciò che non è nostro.
- **Dipende da:** 4.1.
- **File:** crea o completa `docs/CREDITS.md` (in inglese).
- **Passi:** tabella delle foto (file, autore, link, licenza, data); tabella delle librerie con licenza, letta dai `package.json` in `node_modules`; carattere Archivo (SIL OFL); servizi usati. Se una foto è nostra: `Photo by the team, with consent`, senza nomi.
- **Accettazione:** ogni file in `public/` è elencato.
- **Test:** `npm run check`.
- **Commit:** `Complete credits`

#### 4.3 ⏳ README e uso dell'AI
- **Obiettivo:** un giudice capisce, prova e avvia il progetto in pochi minuti.
- **Dipende da:** 4.2 e azione H6.
- **File:** modifica `README.md` (in inglese).
- **Passi:** nell'ordine: nome, frase, divisione **College+**, indirizzo pubblico e `Try the demo`; un'immagine; problema e per chi; cosa funziona; come provarlo da soli e con due telefoni; come avviarlo (`npm install`, `npm run dev`, `npm run check`, `npm run e2e`); com'è fatto, con lo schema della sezione 2; regole garantite dal server, con il link al test di ognuna; limiti dichiarati (nessuna verifica di studente, età o identità; moderazione a mano; profilo legato al dispositivo; fino a 200 candidati per città; scadenze precise a 15 minuti); uso dell'AI: strumenti, per cosa, come abbiamo controllato; crediti; team, con i soli nomi che il team ha fornito.
- **Accettazione:** una persona che non conosce il progetto lo avvia seguendo solo il README. Nessuna affermazione senza prova.
- **Test:** clona la repo in una cartella nuova e segui i passi.
- **Commit:** `Write README with AI disclosure`

#### 4.4 Copione del video
- **Obiettivo:** registrare in una mattina, senza improvvisare.
- **Dipende da:** 3.11.
- **File:** crea `docs/VIDEO.md` (in italiano, battute in inglese).
- **Passi:** per ogni scena della sezione 10 di PRODOTTO.md: durata, inquadratura, cosa toccare e su quale telefono, battuta in inglese. Aggiungi la preparazione: due telefoni nella stessa demo via QR, luminosità al massimo, notifiche spente, registrazione dello schermo, un secondo ciak per scena. Se H6 non ha fornito una fonte, la scena del problema racconta un'esperienza e non cita numeri.
- **Accettazione:** durata tra 2:00 e 3:00, *College+* nei primi 5 secondi, uso dell'AI e limiti citati.
- **Test:** leggi le battute ad alta voce con un cronometro, oppure conta 150 parole al minuto.
- **Commit:** `Add video script`

#### 4.5 ⏳ Controllo finale e blocco
- **Obiettivo:** consegnare senza sorprese.
- **Dipende da:** tutti i compiti non tagliati, H7 e H8.
- **File:** aggiorna `docs/TEST_NOTES.md`.
- **Passi:**
  1. `npm run check`, `npm run e2e`, e la tabella della sezione 11 riga per riga.
  2. Cerca chiavi e dati personali: `git log -p | grep -iE "deploy_key|secret|prod:|password"` e controlla ogni risultato.
  3. Il commit online è quello di `main`. Link del sito, della repo e del video aperti da una finestra anonima.
  4. `git tag v1.0 && git push origin v1.0`. Dopo la chiusura, nessun push fino al 23 gennaio.
- **Accettazione:** tutti i criteri della sezione 11 hanno una prova.
- **Test:** quelli descritti.
- **Commit:** `Final checks for submission`

## 9. Cosa tagliare, in ordine

Si taglia solo se la data della fase è a rischio, e lo decide il team. Chi esegue segnala il ritardo e propone il primo taglio non ancora fatto. Un compito tagliato resta nella lista con `(tagliato)` e la casella vuota.

1. **3.9** Foto della missione.
2. **3.8** Complimenti.
3. **3.7** Immagine da condividere.
4. Filtri per lingua e tipo di aiuto (dentro 2.4). **Il filtro di genere resta.**
5. Passo 3 di 3.6: `Find someone for this`.
6. Copenaghen: restano Milano e Madrid. Va chiesto, perché PRODOTTO.md parla di altre due città.
7. Etichetta `Expires soon` (la scadenza resta).
8. Rimbalzo e lampo del match: resta la dissolvenza con la scritta.

**Non si tagliano mai:** percorso demo, due telefoni, limite di 3, filtri di genere reciproci, blocco, test 3.2 e 3.3, README, dichiarazione sull'AI. Senza questi cade un criterio della sezione 11 o un requisito di consegna.

## 10. Azioni che devono fare le persone

Nessuna chiave va scritta in chat, nei file o nei commit. Le chiavi si incollano solo nelle pagine di Convex e Cloudflare.

| # | Azione | Prima di |
|---|---|---|
| **H1** | **Convex.** 1) Crea un account gratuito su [dashboard.convex.dev](https://dashboard.convex.dev) e un progetto `meet-your-local`. 2) Alla creazione del deployment di produzione scegli **Europe (Ireland)**: la regione non si può cambiare dopo. 3) *Production → Settings → General → Generate Production Deploy Key*, con il permesso `deployment:deploy`. Copiala per H2. 4) *Settings → Usage limits*: avviso (*warning*) mensile a 0,7 GB di *Database I/O* e 700.000 *Function calls*. **Non** impostare la soglia che disattiva | 1.5 |
| **H2** | **Cloudflare.** 1) Crea un account gratuito. 2) *Workers & Pages → Create application → Continue to Pages → Import an existing Git repository* e scegli questa repo. 3) Production branch `main`; build command `npm run check && npx convex deploy --cmd 'npm run build'`; output directory `dist`. 4) Variabile `CONVEX_DEPLOY_KEY` con la chiave di H1, di tipo segreto, solo per Production. 5) *Settings → Build → Branch control*: preview branch su **None**. Se il compito 1.1 non è ancora su `main` la prima build fallisce: è normale | 1.5 |
| **H3** | Scrivi in chat l'indirizzo pubblico, per esempio `https://meet-your-local.pages.dev`. Non è un segreto | 1.5 |
| **H4** | **Foto.** 32 ritratti verticali con il viso nella metà alta, più 3 foto di città. Nomi dei file nell'allegato B. Prima scelta: amici maggiorenni che dicono sì **per iscritto**. Seconda: Unsplash o Pexels, preferendo persone poco riconoscibili (di spalle, lontane, con occhiali da sole), segnando per ognuna autore e link. Bastano 12 per iniziare: `milan-local-1…5`, `milan-new-1…5`, `you-new`, `you-local`. Allegale in chat o mettile in `photos-inbox/` sul computer dove lavora l'agente. **Non caricarle su GitHub**: contengono la posizione dello scatto | 3.12 |
| **H5** | **Prova a due telefoni**, un iPhone e un Android, dal sito pubblico. 1) App vera, stessa città, uno New here e uno Local: tutto fino al timbro. Cronometrate da *Start* alla prima carta. 2) Demo a due telefoni con il QR. 3) Demo da soli, cronometrata. Segnate dove vi siete fermati a pensare | 2.8 |
| **H6** | **Per il README:** nomi con cui volete comparire; strumenti di AI usati e per cosa, compresi quelli usati prima della repo; una fonte sui programmi buddy, oppure la conferma che non se ne parla con dati | 4.3 |
| **H7** | **Video:** persone, luogo della missione, riprese, montaggio, caricamento con link apribile da tutti. Durata 2-3 minuti | 4.5 |
| **H8** | **Devpost:** iscrizione di tutti e tre, divisione **College+** e Paese nel profilo, link a repo, sito e video. Consegna entro le 20:00 del 18 gennaio | 4.5 |
| **H9** | **Punti bonus:** il regolamento dà 3 punti per ogni workshop, una volta sola per squadra. Basta che uno partecipi e compili il modulo, oppure guardi la registrazione e mandi due righe, entro il 18 gennaio | subito |
| **H10** | **Capire il codice.** Alla fine di ogni fase ciascuno legge i file di quella fase e li spiega agli altri due. I giudici possono fare domande, e "tecnica" vale 20 punti | ogni fase |

## 11. Criteri di PRODOTTO.md e compiti che li soddisfano

| Criterio (sezione 9 di PRODOTTO.md) | Costruito in | Dimostrato da |
|---|---|---|
| Prima carta in meno di 60 secondi | 2.2, 2.3 | Cronometro in 2.8 |
| Due telefoni completano swipe, match, missione, chat e timbro | 1.12-1.16, 2.1-2.6 | `two-phones.spec.ts` (2.7), prova vera (2.8) |
| Stesso percorso in demo, da soli, in meno di 2 minuti | 1.6, 1.10-1.16 | `demo.spec.ts` (1.17), prova del team (2.8) |
| New here a Madrid e Local a Milano, una città attiva | 2.1, 2.5 | `profiles.test.ts` (2.1), `demo.spec.ts` (2.5) |
| Contano solo persone diverse con doppia conferma | 1.9 | `completion.test.ts` (1.9), `concurrency.spec.ts` (2.7) |
| Mai più di 3 missioni aperte, anche con richieste simultanee | 1.8 | `rounds.test.ts` (1.8), `concurrency.spec.ts` (2.7) |
| Nessuna risposta rivela match o missioni con altri | 1.4, 1.7, 1.8 | `privacy.test.ts` (3.3) |
| Il Local entra senza domande su esperienze all'estero | 2.1, 2.2 | `profiles.test.ts` (2.1), `two-phones.spec.ts` (2.2) |
| Filtri reciproci e coperti da test | 1.3, 1.7, 2.4 | `rules.test.ts` (1.3), `discover.test.ts` (1.7) |
| Senza match non si scrive, nemmeno chiamando il server | 1.9 | `messages.test.ts` (1.9), `hostile.test.ts` (3.2) |
| Block fa sparire subito entrambi | 3.1 | `safety.test.ts` e E2E (3.1) |
| Due sì contemporanei, un solo match | 1.7 | `discover.test.ts` (1.7), `concurrency.spec.ts` (2.7) |
| Il README spiega avvio, funzioni, limiti e uso dell'AI | 4.3 | Avvio da una copia nuova (4.3) |

## Allegato A. Testi e catalogo

### A.1 Limiti (`shared/limits.ts`)

| Costante | Valore | | Costante | Valore |
|---|---|---|---|---|
| `YES_PER_DAY` | 15 | | `REPORTS_TO_HIDE` | 3 |
| `MAX_OPEN_MISSIONS` | 3 | | `COMPLIMENT_MIN_PEOPLE` | 3 |
| `MATCH_TTL_MS` | 72 ore | | `MESSAGE_MAX` | 500 |
| `EXPIRY_WARNING_MS` | 24 ore | | `MESSAGES_SHOWN` | 100 |
| `MISSION_TTL_MS` | 14 giorni | | `NICKNAME_MIN`, `NICKNAME_MAX` | 2, 20 |
| `DECK_SIZE` | 8 | | `PROMPT_MAX` | 80 |
| `FEED_SIZE` | 10 | | `PHOTOS_MAX` | 4 |
| `FEED_CANDIDATES` | 200 | | `PHOTO_MAX_BYTES` | 1.000.000 |
| `DEMO_TTL_MS` | 24 ore | | `DEMO_MAX_HUMANS` | 4 |
| `RECENT_DAYS` | 3 | | `TOKEN_LENGTH` | 64 |

### A.2 Tipi di aiuto (`TOPICS`)

| Chiave | Etichetta | Icona lucide |
|---|---|---|
| `food` | Food | `Utensils` |
| `nightlife` | Nightlife | `Moon` |
| `bureaucracy` | Bureaucracy | `FileText` |
| `housing` | Housing | `House` |
| `study` | Study spots | `BookOpen` |
| `sport` | Sport | `Dumbbell` |
| `hidden` | Hidden places | `MapPin` |
| `language` | Language | `Languages` |

### A.3 Missioni (`MISSIONS`), in quest'ordine

| Chiave | Titolo | topic | Etichetta del timbro | Icona lucide | firstAllowed |
|---|---|---|---|---|---|
| `sandwich` | Eat the sandwich locals argue about | food | SANDWICH | `Sandwich` | sì |
| `coffee` | Order coffee without looking like a tourist | food | COFFEE | `Coffee` | sì |
| `shared-kitchen` | Cook one dish from each other's country, in a shared kitchen | food | TWO DISHES | `CookingPot` | **no** |
| `sim-card` | Get a SIM card without being ripped off | bureaucracy | SIM CARD | `Smartphone` | sì |
| `public-office` | Survive one public office together | bureaucracy | SURVIVED | `Landmark` | sì |
| `transport-pass` | Buy the right transport pass | bureaucracy | RIGHT PASS | `TramFront` | sì |
| `free-view` | Find the best view that's free | hidden | FREE VIEW | `Mountain` | sì |
| `zero-tourists` | Go somewhere with zero tourists | hidden | NO TOURISTS | `EyeOff` | sì |
| `five-words` | Learn five words your professor wouldn't teach you | language | FIVE WORDS | `MessageCircle` | sì |
| `get-lost` | Get lost for one hour, no maps | hidden | GOT LOST | `Compass` | sì |
| `study-spot` | Find a study spot that isn't the library | study | NOT LIBRARY | `Library` | sì |
| `loud-bar` | Watch a match in the loudest bar | nightlife | LOUD BAR | `Beer` | sì |
| `student-night` | Do the student night everyone talks about | nightlife | THAT NIGHT | `PartyPopper` | sì |
| `play-badly` | Play something badly together | sport | PLAYED BADLY | `Volleyball` | sì |

### A.4 Città (`CITIES`)

| Chiave | Nome | Paese | `aliases` | Sul timbro | Università (poi sempre `Other`) |
|---|---|---|---|---|---|
| `milan` | Milan | IT | milan, milano | MILANO | Politecnico di Milano; Università degli Studi di Milano; Università Bocconi; Università di Milano-Bicocca; Università Cattolica; IULM |
| `madrid` | Madrid | ES | madrid | MADRID | Universidad Complutense de Madrid; Universidad Autónoma de Madrid; Universidad Carlos III de Madrid; Universidad Politécnica de Madrid; Universidad Rey Juan Carlos; IE University |
| `copenhagen` | Copenhagen | DK | copenhagen, kobenhavn, københavn | KØBENHAVN | University of Copenhagen; Copenhagen Business School; Technical University of Denmark; IT University of Copenhagen; Roskilde University |

### A.5 Frasi da completare (`PROMPTS`)

`tourist` You can spot a tourist here because… · `place` I'll take you to the place where… · `food` My most controversial food opinion is… · `talent` My most useless talent is… · `along` We'll get along if… · `dont` Don't ask me about…

### A.6 Altri elenchi

- **`GENDERS`**: `woman` Woman · `man` Man · `nonbinary` Non-binary · `undisclosed` Prefer not to say.
- **`REPORT_REASONS`**: `fake` Fake profile · `rude` Rude or creepy · `spam` Spam or selling something · `unsafe` Felt unsafe in person.
- **`COMPLIMENTS`**: `taste` Great food taste · `shortcuts` Knows every shortcut · `laugh` Made me laugh · `paperwork` Saved me from paperwork.
- **`QUICK_REPLIES`**: `today` Today? · `week` This week? · `place` You choose the place.
- **`LANGUAGES`** (codici; i nomi arrivano da `Intl.DisplayNames`): en, it, es, fr, de, pt, nl, da, sv, no, fi, is, pl, cs, sk, hu, ro, bg, hr, sr, sl, el, tr, ru, uk, ar, he, fa, hi, ur, bn, ta, zh, ja, ko, vi, th, id, ms, tl, sw, am, ca, eu, gl, et, lv, lt, sq, ga.

### A.7 Errori (`convex/model/errors.ts` e `src/lib/errors.ts`)

| Codice | Testo mostrato |
|---|---|
| `NO_PROFILE` | You need a profile first. |
| `ALREADY_EXISTS` | You already have a profile on this phone. |
| `NOT_ADULT` | You need to be 18 or older. |
| `INVALID_INPUT` | Something's off here. Check it and try again. |
| `PROFILE_INCOMPLETE` | Add a photo to start swiping. |
| `YES_LIMIT` | That was your 15th yes today. Come back tomorrow, they'll still be here. |
| `NOT_AVAILABLE` | *(nessun testo: si passa alla carta dopo)* |
| `NOT_FOUND` | This isn't here anymore. |
| `CHAT_LOCKED` | Pick a mission first. Then talk. |
| `MISSION_NOT_OPEN` | This mission is already closed. |
| `STALE` | Things moved. Take another look. |
| `WORLD_NOT_FOUND` | This demo has ended. Start your own. |
| `WORLD_FULL` | This demo is full. Start your own. |
| qualsiasi altro | That didn't work. Try again. |

### A.8 Altri testi

| Dove | Testo |
|---|---|
| Provenienza, New here | `from {homeCity} {flag}, in {City} until {Month}`. Sull'etichetta il nome è già scritto grande |
| Provenienza, Local di quella città | `{City} local` |
| Provenienza, Local di altrove | `{City} local, from {homeCity}` |
| Livello sulla carta | 0: `First-timer · Be the first` · 1: `Guide · Showed 1 person around` · altri: `{Level} · Showed {n} people around` |
| Passaporto del Local | 0: `Be the first to show someone around.` · 1: `You showed 1 person around` · altri: `You showed {n} people around`. Sotto: `{n} more to {Level}` |
| Matches vuoto | `No matches yet. Someone's out there, also not swiping.` con pulsante `Discover` |
| Missioni, attesa | `Waiting for {name}` e sotto `You'll see it here when you both like one.` |
| Missioni, limite | `You both said yes to this one.` e sotto `Finish or cancel a mission and it locks by itself.` |
| Missioni, proposta | `No match on missions. How about this?` |
| Missioni finite | `You did them all. Now you're just friends.` |
| Chat vuota | `Mission accepted. Now pick a time.` |
| Conferma annulla missione | `Cancel this mission?` · `Your chat stays open.` · `Cancel mission` · `Keep it` |
| Conferma unmatch | `Unmatch {name}?` · `The chat closes for both of you.` · `Unmatch` · `Stay` |
| Timbro | `Stamped!` e sotto, solo per il Local, la frase del passaporto |
| Pannello demo | `These people are made up. The app is real.` · `Bring a second phone` · `Reset demo` · `Exit demo` |

### A.9 Frasi dei bot (`shared/demoScript.ts`)

- **`opening`** (alla missione fissata): `Mission accepted. I know exactly where.` · `Finally, someone with good taste.` · `Deal. Wear comfortable shoes.`
- **Alle risposte rapide**: `Today?` → `Today works. 6pm, by the tram stop?` · `This week?` → `Thursday. I have a free afternoon and no plan.` · `You choose the place` → `Dangerous. I'm choosing the place.`
- **`replies`**: `Perfect. I'll be the one looking lost.` · `Ha, okay. You'll fit in fine.` · `No umbrella? Brave.` · `I'll bring snacks. This is not negotiable.` · `Noted. See you there.` · `Tap Done! when we've actually done it.`

## Allegato B. Personaggi della demo

Regole per i campi fuori tabella: tutti parlano anche inglese (già incluso); `filters` tutti aperti; `lastActiveDay` oggi; `university` a rotazione dall'elenco della città; `homeUniversity` solo per chi è New here; arrivo da 1 a 4 mesi fa e partenza tra 3 e 6 mesi, a rotazione; `compliments` vuoto, tranne `milan-local-2`, `madrid-local-1` e `copenhagen-local-3`, che hanno `taste: 4, laugh: 3`.
`guided` è il numero di persone accompagnate, `seen` è `seenCount`. Colonna "Bot": L = `likes`, S = `shy`. **Non cambiare topics, seen e Bot**: garantiscono il match entro 5 swipe.

| demoId | Nome | Genere | Da | Lingue | topics | Bot | seen | guided | Frase 1 | Frase 2 |
|---|---|---|---|---|---|---|---|---|---|---|
| `milan-local-1` | Giulia | woman | Milan, IT | en, it | food, hidden | S | 0 | 1 | `place` the barista already knows you're lost | `along` you walk faster than a tram |
| `milan-local-2` | Davide | man | Bari, IT | en, it | food, bureaucracy | L | 1 | 10 | `food` Milan has better focaccia than it admits | `tourist` they queue where the influencers queue |
| `milan-local-3` | Chiara | woman | Milan, IT | en, it, fr | bureaucracy, hidden, nightlife | L | 2 | 0 | `talent` I can find a free toilet in any district | `dont` my first and last attempt at risotto |
| `milan-local-4` | Omar | man | Cairo, EG | en, ar, it | food, hidden, sport | L | 3 | 5 | `place` dinner costs less than the metro fine I once got | `along` you're never "not hungry" |
| `milan-local-5` | Noa | nonbinary | Turin, IT | en, it, es | food, bureaucracy, study | L | 4 | 2 | `tourist` they order a cappuccino after lunch, bravely | `food` pineapple is fine, silence is worse |
| `milan-local-6` | Matteo | man | Milan, IT | en, it | hidden, nightlife | S | 9 | 3 | `talent` I know which night bus is secretly a party | `along` one last drink is a flexible concept |
| `milan-local-7` | Ilaria | woman | Brescia, IT | en, it, de | food, language | L | 11 | 7 | `dont` the difference between a panino and a panini | `place` the menu is one line long |
| `milan-local-8` | Tommaso | man | Milan, IT | en, it | housing, study | L | 14 | 0 | `talent` I can smell a fake flat ad | `along` you bring snacks to the library |
| `milan-new-1` | Hanna | woman | Hamburg, DE (Universität Hamburg) | en, de | food, hidden | S | 0 | - | `food` bread is a personality trait | `along` you also read maps upside down |
| `milan-new-2` | João | man | Porto, PT (Universidade do Porto) | en, pt | food, bureaucracy | L | 1 | - | `dont` how many forms I've filled in this week | `talent` I can nap on any public transport |
| `milan-new-3` | Aisha | woman | Casablanca, MA (Université Hassan II) | en, fr, ar | bureaucracy, hidden, study | L | 2 | - | `along` you laugh at office opening hours | `food` mint tea fixes most things |
| `milan-new-4` | Lukas | man | Vienna, AT (Universität Wien) | en, de | food, hidden, nightlife | L | 3 | - | `talent` I can judge a bar by its chairs | `dont` why I packed three coats and no socks |
| `milan-new-5` | Mei | woman | Taipei, TW (National Taiwan University) | en, zh | food, bureaucracy, language | L | 4 | - | `food` dinner at 6 is a human right | `along` you teach me words I can't say in class |
| `milan-new-6` | Erik | man | Gothenburg, SE (Göteborgs universitet) | en, sv | hidden, sport | S | 9 | - | `talent` losing at padel with great style | `dont` the winter, I moved here to forget it |
| `milan-new-7` | Camille | nonbinary | Lyon, FR (Université Lyon 2) | en, fr | food, housing | L | 11 | - | `food` yes, I will compare the cheese | `along` you've also lived out of a suitcase |
| `milan-new-8` | Diego | man | Bogotá, CO (Universidad de los Andes) | en, es | nightlife, language | L | 14 | - | `place` nobody claps on the wrong beat | `talent` I learn swear words first, grammar later |
| `madrid-local-1` | Lucía | woman | Seville, ES | en, es | food, hidden, nightlife | L | 0 | 10 | `place` the waiter insults you and it's an honour | `tourist` they look for dinner at seven |
| `madrid-local-2` | Pablo | man | Madrid, ES | en, es | bureaucracy, study | L | 2 | 4 | `talent` I know which office window is the kind one | `along` you accept that lunch is at three |
| `madrid-local-3` | Inés | woman | Madrid, ES | en, es, it | hidden, language | S | 4 | 1 | `dont` my opinion on paella with chorizo | `place` you can see the whole city for free |
| `madrid-local-4` | Karim | man | Tangier, MA | en, es, ar, fr | food, sport | L | 6 | 0 | `food` the best croquetas are in the ugliest bar | `along` you play badly and celebrate loudly |
| `madrid-new-1` | Sofia | woman | Naples, IT (Università Federico II) | en, it | food, hidden | L | 0 | - | `food` I will be difficult about pizza | `along` getting lost counts as a plan |
| `madrid-new-2` | Tom | man | Cork, IE (University College Cork) | en | nightlife, bureaucracy | L | 1 | - | `dont` my tan, there isn't one | `talent` I can start a sing-along anywhere |
| `madrid-new-3` | Yuki | nonbinary | Osaka, JP (Osaka University) | en, ja | language, study | S | 3 | - | `along` you like quiet cafés and loud food | `talent` folding laundry into tiny squares |
| `copenhagen-local-1` | Freja | woman | Copenhagen, DK | en, da | hidden, sport | L | 0 | 5 | `tourist` they stand still in the bike lane | `along` a cold swim sounds like a good idea |
| `copenhagen-local-2` | Mikkel | man | Aarhus, DK | en, da, de | food, nightlife | L | 2 | 1 | `food` a hot dog is a full meal | `place` the beer is cheap by our tragic standards |
| `copenhagen-local-3` | Leila | woman | Shiraz, IR | en, da, fa | bureaucracy, housing | L | 4 | 12 | `talent` I read letters from the city for fun | `along` you hate forms as much as I love them |
| `copenhagen-local-4` | Anton | man | Copenhagen, DK | en, da, sv | study, hidden | S | 6 | 0 | `dont` how much my coffee costs | `place` nobody talks and everybody's happy |
| `copenhagen-new-1` | Marta | woman | Kraków, PL (Uniwersytet Jagielloński) | en, pl | housing, food | L | 0 | - | `along` you know what a fair rent looks like | `food` pierogi solve problems |
| `copenhagen-new-2` | Arjun | man | Pune, IN (Savitribai Phule Pune University) | en, hi | bureaucracy, sport | L | 1 | - | `talent` I can ride a bike, just not here yet | `dont` how cold I am right now |
| `copenhagen-new-3` | Zoé | woman | Ghent, BE (Universiteit Gent) | en, nl, fr | hidden, nightlife | S | 3 | - | `food` fries are Belgian, thank you | `along` you never take the obvious street |

**Profili pronti per chi prova la demo**

| demoId | Ruolo | Nome | Genere | Da | Lingue | topics | Università | Frase 1 | Frase 2 |
|---|---|---|---|---|---|---|---|---|---|
| `you-new` | new, Milan, arrivo 1 mese fa, partenza tra 5 | Alex | undisclosed | Madrid, ES (Universidad Complutense de Madrid) | en, es | food, bureaucracy, hidden | Politecnico di Milano | `food` tortilla has onion in it, end of discussion | `along` you say yes before reading the plan |
| `you-local` | local, Milan | Sam | undisclosed | Milan, IT | en, it | food, bureaucracy, hidden | Università degli Studi di Milano | `place` nobody takes photos of the food | `tourist` they try to pay the tram driver |

**Foto.** Un file per `demoId`. Hanno anche una seconda foto, con `-b` alla fine del nome, `milan-local-1…5` e `milan-new-1…5`: serve a mostrare il tocco sui lati. Le città sono `milan`, `madrid`, `copenhagen` in `public/cities/`.

## Allegato C. File di configurazione verificati

Provati insieme il 25 dicembre 2026. Copiali identici. Non aggiornare le versioni durante il progetto.

**`package.json`**

```json
{
  "name": "meet-your-local",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "convex dev --start \"vite --host\"",
    "build": "vite build",
    "typecheck": "tsc --noEmit",
    "lint": "oxlint src shared convex tests",
    "test": "vitest run --project unit --project server",
    "e2e": "node scripts/reset-local.mjs && playwright test --trace off",
    "check": "npm run typecheck && npm run lint && npm run test"
  },
  "dependencies": {
    "@fontsource-variable/archivo": "5.3.1",
    "convex": "1.52.0",
    "lucide-react": "1.96.0",
    "motion": "15.0.3",
    "qrcode": "1.5.4",
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "react-router": "8.5.5"
  },
  "devDependencies": {
    "@edge-runtime/vm": "5.0.0",
    "@playwright/test": "1.66.1",
    "@types/node": "22.20.8",
    "@types/qrcode": "1.5.6",
    "@types/react": "19.3.4",
    "@types/react-dom": "19.3.0",
    "@vitejs/plugin-react": "6.4.0",
    "convex-test": "0.0.76",
    "oxlint": "1.99.0",
    "sharp": "0.35.6",
    "typescript": "7.1.2",
    "vite": "8.4.6",
    "vitest": "5.1.2"
  }
}
```

**`tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "types": ["vite/client", "node"],
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "isolatedModules": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src", "shared", "convex", "tests", "*.config.ts"]
}
```

**`vite.config.ts`**

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Cloudflare Pages sets CF_PAGES_COMMIT_SHA. index.html prints it, so we can check which version is online.
process.env.VITE_COMMIT = process.env.CF_PAGES_COMMIT_SHA ?? "local";

export default defineConfig({ plugins: [react()] });
```

**`vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    passWithNoTests: true,
    projects: [
      { test: { name: "unit", include: ["shared/**/*.test.ts"], environment: "node" } },
      {
        test: {
          name: "server",
          include: ["convex/**/*.test.ts"],
          environment: "edge-runtime",
          server: { deps: { inline: ["convex-test"] } },
        },
      },
    ],
  },
});
```

**`playwright.config.ts`**

```ts
import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Cloud sessions ship their own Chromium. On a normal computer: npx playwright install chromium
const cloudChromium = "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  workers: 1,
  reporter: "list",
  use: {
    ...devices["Pixel 7"],
    baseURL: "http://127.0.0.1:5173",
    launchOptions: existsSync(cloudChromium) ? { executablePath: cloudChromium } : {},
  },
  webServer: [
    {
      command: "npx convex dev",
      url: "http://127.0.0.1:3210/version",
      timeout: 90_000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 3_000 },
    },
    {
      command: "npx vite --host 127.0.0.1 --port 5173 --strictPort",
      url: "http://127.0.0.1:5173",
      timeout: 60_000,
    },
  ],
});
```

**`index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#17153B" />
    <meta name="commit" content="%VITE_COMMIT%" />
    <title>Meet Your Local</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**`.gitignore`**

```text
node_modules/
dist/
.convex/
.env
.env.*
test-results/
playwright-report/
photos-inbox/
.DS_Store
*.log
```

**`.nvmrc`**

```text
22
```

**`scripts/reset-local.mjs`**

```js
// Deletes the local database, so end-to-end tests always start from zero.
// It refuses to run if this folder points at a cloud deployment.
import { existsSync, readFileSync, rmSync } from "node:fs";
import { connect } from "node:net";

if (existsSync(".env.local")) {
  const deployment = readFileSync(".env.local", "utf8").match(/^CONVEX_DEPLOYMENT=(\S+)/m)?.[1];
  if (deployment && !deployment.startsWith("anonymous:")) {
    console.error(`This folder uses "${deployment}". Tests only run on a local deployment.`);
    process.exit(1);
  }
}

const portInUse = await new Promise((resolve) => {
  const socket = connect(3210, "127.0.0.1");
  socket.once("connect", () => resolve(true)).once("error", () => resolve(false));
});
if (portInUse) {
  console.error("Port 3210 is busy. Stop `npm run dev` first.");
  process.exit(1);
}

rmSync(".convex/local", { recursive: true, force: true });
```

**Cose che abbiamo già scoperto**

- `npx convex dev` funziona senza account: scarica un server locale la prima volta (se il download fallisce, riprova) e scrive `.env.local`.
- In un terminale senza interazione usa `npx convex dev --once` per aggiornare `convex/_generated`, poi termina da solo.
- Se compare `A local backend is still running on port 3210`, un avvio precedente non si è chiuso: `pkill -f convex-local-backend`.
- `npx convex dev` rimette in fondo a `AGENTS.md` il suo blocco `convex-agent-rules`: c'è già, lascialo lì.
- Convex ignora i file con due punti nel nome (`test.helpers.ts`, `*.test.ts`): non finiscono sul server.
- Nel registro del server durante gli E2E compaiono errori come `STALE` o `NOT_FOUND`: se i test passano, sono quelli voluti dai test.
- Dai `import.meta.glob` di `convex-test` si ottiene ogni funzione esportata: quelle pubbliche hanno `isPublic: true`, e `exportReturns()` dice se dichiarano la risposta. Serve in 3.2 e 3.3.
- Le sessioni cloud non possono aprire connessioni WebSocket verso Internet: il sito pubblico si prova da un telefono o da un computer, gli E2E girano sempre in locale.

## Allegato D. Fonti

Consultate il 25 dicembre 2026.

- Hackathon: [regolamento](https://www.cosmohacks.com/rules.html), [criteri di giudizio e punti bonus](https://www.cosmohacks.com/judging.html), [guida e lista di consegna](https://www.cosmohacks.com/builder-guide.html).
- Convex: [limiti](https://docs.convex.dev/production/state/limits), [prezzi](https://www.convex.dev/pricing), [transazioni e simultaneità](https://docs.convex.dev/database/advanced/occ), [sviluppo locale](https://docs.convex.dev/cli/local-deployments), [agenti](https://docs.convex.dev/cli/agent-mode), [test](https://docs.convex.dev/testing/convex-test), [pubblicazione](https://docs.convex.dev/production/hosting/custom), [regioni](https://docs.convex.dev/production/regions), [soglie di consumo](https://docs.convex.dev/production/usage-limits).
- Cloudflare Pages: [limiti](https://developers.cloudflare.com/pages/platform/limits/), [richieste statiche gratuite](https://developers.cloudflare.com/pages/functions/pricing/), [collegamento a Git](https://developers.cloudflare.com/pages/get-started/git-integration/), [app a pagina singola](https://developers.cloudflare.com/pages/configuration/serving-pages/). Cloudflare consiglia Workers per i progetti nuovi: Pages resta supportato ed è più semplice, perché non chiede file di configurazione.
- Alternative scartate: [Supabase, pausa dopo una settimana](https://supabase.com/pricing), [Firebase, Cloud Storage solo con Blaze](https://firebase.google.com/pricing), [Vercel Hobby e autore dei commit](https://vercel.com/docs/deployments/troubleshoot-project-collaboration), [Netlify, crediti per pubblicazione](https://www.netlify.com/pricing/).
- Foto: [regole di Pexels sulle persone riconoscibili](https://help.pexels.com/hc/en-us/articles/360042332714-What-are-the-rules-for-using-Pexels-photos-or-videos).
