# Note di prova

## UniMarket (29 dicembre 2026)

`npm run check`: 562 test. `npm run e2e`: 86, tutti verdi, sul backend locale azzerato. I percorsi di UniMarket sono gli 11 di `tests/e2e/market.spec.ts`.

| Prova | Esito |
|---|---|
| Demo: esplorare, filtrare, aprire, chi vende, domanda suggerita e testo libero | Passa |
| Demo: annuncio pubblicato con due foto | Tre chat di tre personaggi entro 60 secondi, l'annuncio resta disponibile |
| Due persone vere: pubblicare, scrivere, prezzo, riservato, venduto | Passa, i cambiamenti arrivano senza ricaricare, nessun messaggio automatico |
| Cinque volte: doppio primo messaggio, vendita insieme a un primo messaggio, due modifiche | Una chat sola, nessuna vendita contraddetta, una modifica rifiutata |
| Blocco, account eliminato, annuncio rimosso, indirizzi di un altro mondo | Passa |
| `demo.start` sul backend locale, mediana di 10 | 559 ms prima di UniMarket, 604 ms dopo (in un'unica mutation) |
| JavaScript del primo caricamento, produzione, compresso | 118,3 KB (limite 200; prima 115,1). Una visita a `/plans` non scarica UniMarket |
| Foto degli annunci al primo feed | 2 |
| Schermate a 390×844, 360×640, 320×640, 1280×800; home anche a 1024, 1366 e 1920 | Guardate, con i segnaposto. Corrette le sovrapposizioni trovate nella barra delle sezioni, nella home su computer e nel dettaglio sui telefoni bassi |

Un giro completo ha avuto un test esistente (`every city has its feed and its map`) oltre il limite di 60 secondi: da solo e nei giri successivi è passato in circa 30 secondi.

Le immagini degli annunci sono segnaposto (compito U12). **Non provato:** telefoni veri (tastiera, scorrimento a scatti, scelta e rotazione di una foto), rete mobile, caricamento delle foto nel cloud, produzione. Tutte le prove sono in Chromium, su questo computer.

## Plans (29 dicembre 2026)

`npm run check`: 451 test. `npm run e2e`: 75, tutti verdi, sul backend locale azzerato. Le prove di Plans stanno in `tests/e2e/plans.spec.ts`.

| Prova | Esito |
|---|---|
| Plan da 6 creato in demo | Pieno in circa 42 s dalla pubblicazione |
| Ultimo posto, due browser insieme, 5 volte | Sempre un solo ingresso, l'altro legge il messaggio, 3 di 3 |
| `demo.start` sul backend locale, mediana di 8 | 314 ms prima di Plans, 488 ms dopo (in un'unica mutation) |
| JavaScript del primo caricamento, produzione, compresso | 115,1 KB (limite 200). Nessun file di Plans finché la sezione non si apre |
| Schermate a 390×844, 360×640, 1366×768 | Guardate, con i segnaposto. Niente esce ai lati |

Le immagini del catalogo sono segnaposto: la resa con le immagini vere è da guardare quando arrivano (compito I1). **Nessuna prova su telefoni veri** (tastiera, scorrimento a scatti, caricamento di una foto).

## UniLife, ingresso unico e nuova Housing (27 dicembre 2026)

`npm run check`: 387 test. `npm run e2e`: 68, sul backend locale azzerato.

| Primo caricamento, versione di produzione | Compresso |
|---|---|
| JavaScript iniziale | 114,9 KB (prima 197,4; limite 200) |
| CSS iniziale | 4,0 KB |
| Housing, quando si apre | 11,7 KB di JavaScript, 3,2 KB di CSS |

| Prova | Esito |
|---|---|
| Versione di produzione in locale con le regole di sicurezza che avrà online (`npm run preview`, `npm run site:check`) | Prima pagina, link diretti, codice, immagini e server rispondono. Nessun blocco del browser |
| Fonti vere | milanolocare 25 annunci, Milan Housing 32 |
| Foto vere nella versione di produzione | Orizzontali e verticali a posto, seconda foto e schermo intero. In questo ambiente una parte delle richieste a milanolocare è stata rifiutata dal proxy quando si scorre in fretta: riaprendo gli annunci uno alla volta le foto rispondono. Da rivedere su una rete normale |
| Ritorno allo stesso punto dopo scheda, salvati, cambio di sezione e ricarica | Automatica, in `housing.spec.ts` |
| Ospite: salva, prova la demo, crea il profilo, cancella tutto | Automatica, in `housing.spec.ts` |
| Schermate a 390×844, 360×640, 820×1100, 1360×850 | Guardate. A 360 e 320 pixel niente esce dai bordi nelle schermate principali |

Mancano: telefoni veri, sito pubblicato (vedi [DEPLOY.md](DEPLOY.md)), mappe con le immagini di OpenStreetMap (qui la rete non le raggiunge).

## Peso del primo caricamento, prima del 27 dicembre

Misurato con `npm run build` il 25 dicembre 2026.

| File | Compresso |
|---|---|
| JavaScript iniziale | 195,5 KB (limite: 200 KB; prima della terza estensione 181,8) |
| CSS iniziale | 8,0 KB |

Si caricano solo quando servono: feed e posti (19 KB), mappa (44 KB), lettore del QR (50 KB).

## Housing con fonti reali (26 dicembre 2026)

`npm run check`: 380 test. `npm run e2e`: 67. JavaScript iniziale: 197,4 KB compressi; Housing a parte, 7,5 KB. I test ordinari non contattano le fonti.

| Prova sulle fonti vere | Esito |
|---|---|
| Acquisizione dal server Convex locale | milanolocare 25 annunci in 15 s, Milan Housing 32 in 39 s |
| Seconda acquisizione | Stesse 57 righe, nessun doppione: cambia solo l'ora dell'ultimo controllo |
| 13 schede contro gli originali (6 Milan Housing, 7 milanolocare) | 13 su 13: identificativo, prezzo, tipologia, foto, link |
| Browser, profilo vero | 57 schede su 57 con la prima foto caricata |
| Percorso feed → filtro → salva → ricarica → confronta → originale | Riuscito per entrambe le fonti |
| Schermate a 390×844 e 360×640 | Guardate |

Ritiri, risposte 403, 429, rete assente, pagine mancanti e totali incoerenti sono provati con risposte finte in `convex/housingSync.test.ts`: dal vivo non si sono presentati.

Con `SHOTS_DIR` attivo, «every city has its feed and its map» supera il minuto se gira insieme agli altri: è il tempo degli screenshot. Senza, passa in 25 s.

Mancano: telefoni veri, server Convex pubblicato, più giorni di aggiornamenti.

## UniLife Housing, demo (26 dicembre 2026)

`npm run check`: 365 test. `npm run e2e`: 66, sul backend locale azzerato. Le prove Housing stanno in `tests/e2e/housing.spec.ts`. JavaScript iniziale: 197,4 KB compressi; Housing si carica a parte (7 KB).

Dove `version.convex.dev` non è raggiungibile, la CLI non scarica il backend locale: nelle prove la versione è stata fissata a `precompiled-2026-12-24-ae41d52` con un precaricamento di Node fuori dalla repository.

Manca la prova su telefoni veri.

## Consumo di Convex

Da misurare (compito 3.11): 5 demo complete, leggendo *Usage* nella dashboard prima e dopo. Serve l'account Convex del team.

## Prove con telefoni veri

Da fare (compiti 1.17 e 2.8).

In più, con la terza estensione, servono telefoni veri e HTTPS per: fotocamera che legge il QR, permesso e precisione della posizione, mappa con rete lenta.

## Terza estensione (25 dicembre 2026)

`npm run check`: 327 test passati. `npm run e2e`: 48 passati. Screenshot guardati a 390×844 e 360×640.

| Novità | Prova automatica |
|---|---|
| QR: letto da una fotocamera finta, digitato, aperto dal link, usato due volte, scaduto | `tests/e2e/meeting.spec.ts`, `convex/meeting.test.ts` |
| Appuntamento: proposta, cambio, accettazione, versione vecchia | gli stessi |
| Posizione: finestra, consenso, cancellazione, estranei | `convex/meeting.test.ts`, `convex/deletion.test.ts` |
| Bollino: nessuna richiesta parte quando si sceglie l'immagine | `tests/e2e/meeting.spec.ts` |
| Feed e mappa in dieci città; ogni posto ha fonte https e missione vera | `tests/e2e/meeting.spec.ts`, `shared/feed.test.ts` |

## Seconda notte: controllo finale (parte automatica, 25 dicembre 2026)

`npm run check`: 158 test passati. `npm run e2e`: 34 passati.

| Criterio (sezione 11 della roadmap) | Prova automatica | Cosa manca |
|---|---|---|
| Prima carta in meno di 60 secondi | — | Cronometro con una persona (2.8) |
| Due telefoni: swipe, match, missione, chat, timbro | `two-phones.spec.ts` | Prova con telefoni veri |
| Demo da soli in meno di 2 minuti | `demo.spec.ts` (9 tocchi fino al timbro) | Prova di una persona |
| New here in una città e Local in un'altra, una attiva | `profiles.test.ts`, `demo.spec.ts` | |
| Contano solo persone diverse con doppia conferma | `completion.test.ts`, `concurrency.spec.ts` | |
| Mai più di 3 missioni aperte | `rounds.test.ts`, `concurrency.spec.ts` | |
| Nessuna risposta rivela match o missioni con altri | `privacy.test.ts` | |
| Il Local entra senza domande sull'estero | `profiles.test.ts`, `two-phones.spec.ts` | |
| Filtri reciproci coperti da test | `rules.test.ts`, `discover.test.ts` | |
| Senza match non si scrive | `messages.test.ts`, `hostile.test.ts` | |
| Block fa sparire subito entrambi | `safety.test.ts`, `two-phones.spec.ts` | |
| Due sì contemporanei, un solo match | `discover.test.ts`, `concurrency.spec.ts` | |
| Il README spiega avvio, funzioni, limiti e AI | Avvio provato da una copia nuova | Indirizzo pubblico e team |

Ricerca di chiavi in tutta la storia Git: nessuna trovata. Gli unici risultati sono nomi di test e testi dei documenti.
