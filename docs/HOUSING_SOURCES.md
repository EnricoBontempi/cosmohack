# Housing: le fonti reali

Stato al 27 dicembre 2026: **due fonti funzionanti**, provate con acquisizioni vere. Sono spente finché qualcuno non le accende (sotto), e **restano spente in pubblico**: nessuna delle due ha dato un'autorizzazione al riuso.

## Piano seguito

1. Cercare chi gestisce direttamente case a Milano e pubblica senza vietare il riuso automatico, invece dei grandi portali che lo vietano.
2. Una fonte completa dall'acquisizione al link, poi una seconda indipendente.
3. Riusare H1–H5: stesso modello, stesso ciclo di vita. Si aggiungono solo gli adattatori e la sincronizzazione.
4. Leggere dal server tre volte al giorno. Chi scorre legge solo il nostro database.

## Fonti accese

| | milanolocare | Milan Housing |
|---|---|---|
| Chi è | Agenzia di locazioni | Servizio alloggi per studenti che gestisce le stanze |
| Accesso | API REST pubblica di WordPress (`/wp-json/wp/v2/`), senza chiave | Pagine pubbliche: elenco unico più una pagina per annuncio |
| Provati il 26 dicembre | 25 annunci: 22 appartamenti, 3 stanze | 32 annunci: 27 stanze, 5 appartamenti |
| Identificativo | ID WordPress | ID mostrato nella pagina e nell'indirizzo |
| Costi | Canone e spese condominiali. Utenze, deposito e commissioni non sono in campi strutturati: «Not provided» | Canone, spese incluse, bollette, deposito, costi amministrativi |
| Posizione | Coordinate. «Esatta» solo se c'è il numero civico | Segnaposto senza indirizzo: sempre «area» |
| Zona | Quella dell'agenzia | Quartiere che contiene il segnaposto (OpenStreetMap, ODbL) |
| Data della fonte | Ultima modifica | Non la dichiara |
| Richieste per lettura | Circa 6 | 1 più una per annuncio disponibile (circa 33) |
| Cosa si scarta | Stato diverso da «in affitto» o vuoto, uffici, box, fuori Milano, liberi tra più di un anno | Già opzionati (pallino arancione), posti in camera doppia, liberi tra più di un anno |

### Condizioni verificate

- `robots.txt` di entrambe permette i percorsi usati. Nessun accesso, chiave o CAPTCHA.
- Sulle pagine pubbliche delle due fonti non abbiamo trovato condizioni d'uso: solo le informative su privacy e cookie, che non parlano di riuso o lettura automatica.
- **Il silenzio non è una licenza.** Testi e foto restano dei titolari. Per questo salviamo solo fatti e indirizzi, non le descrizioni; **le foto non vengono copiate**: il telefono le carica dal sito della fonte, con il credito e il link all'originale.
- **Da fare dal team prima di un lancio pubblico:** chiedere a entrambe un'autorizzazione scritta. Nessuno è stato contattato. Se una dice no, si spegne con un comando.

## Accendere, aggiornare, spegnere

In locale, con `npm run dev` attivo in un altro terminale:

```bash
npx convex run housingSync:enable '{"source":"milanolocare"}'
```

```bash
npx convex run housingSync:enable '{"source":"milanhousing"}'
```

Entro un minuto gli annunci compaiono a chiunque apra *Browse homes*, anche senza profilo (mai in demo). Sul server pubblicato si aggiunge `--prod`, **solo con l'autorizzazione scritta della fonte**. Non servono chiavi né variabili.

Con le fonti spente l'app dice *Real homes aren't open here yet* e propone gli annunci simulati.

| Azione | Comando |
|---|---|
| Rileggere subito | `npx convex run housingSync:sync '{"source":"milanolocare"}'` |
| Vedere lo stato | `npx convex data housingSources` |
| Spegnere e togliere tutto subito | `npx convex run housingSources:revoke '{"world":"real","source":"milanolocare"}'` |
| Riaccendere | Di nuovo `enable` |

`npm run e2e` azzera il database locale: dopo va riacceso tutto.

## Come si aggiornano

- Ogni 8 ore (`convex/crons.ts`). Al massimo una richiesta al secondo per fonte, una lettura alla volta.
- Una lettura completa aggiorna, aggiunge e toglie ciò che non c'è più. Nei salvati resta «No longer available».
- Una lettura incompleta (totale diverso da quello dichiarato, pagina mancante o irriconoscibile, elenco vuoto) **non toglie nulla** e mostra l'avviso sopra il feed.
- Occupata o muta: altri due tentativi, rispettando `Retry-After` fino a un minuto. Dopo 24 ore senza conferme gli annunci si nascondono.
- Se risponde 401 o 403 (`failure: "refused"`) si smette di chiedere finché qualcuno non riaccende.
- Nei log solo conteggi e codici.

Foto: per ogni immagine si salvano due indirizzi della fonte, quella grande e la sua miniatura. La miniatura si vede sfocata mentre arriva l'altra. Una foto che non si carica diventa «Photo unavailable», mai un'immagine generica.

Duplicati: nessun riferimento comune tra le due fonti, quindi **nessuna unione** tra loro. Anche due annunci uguali della stessa agenzia restano due schede.

## Fonti escluse

| Fonte | Perché |
|---|---|
| HousingAnywhere | Condizioni del 15 luglio 2026, §5.9: vietati crawler e screen scraping |
| Coliving.com | Condizioni, §2: niente robot senza permesso scritto. Ha un server MCP pubblico, che le condizioni non citano: da chiarire con loro |
| Uniplaces, Inlife, Joivy, Spacest, Wikicasa | Vietano raccolta automatica, copia o riuso. Clausole lette nei risultati di ricerca, non sulle pagine |
| idealista, Immobiliare.it, Spotahome | Vedi la roadmap, §3: servono consenso o accordo |
| Bakeca, ioAffitto | Rispondono 403: non si aggira |
| Zappyrent | Condizioni non raggiungibili da qui: non valutata |
| CasaDaPrivato, ClickCase | Uso subordinato a condizioni generali non esaminate |
| Homizy | Vende tipologie configurabili, non singole stanze. Riserva |

## Limiti

- 57 annunci non sono «tutta Milano»: sono due operatori.
- La lettura è provata nel server Convex locale. **Non è ancora provata da un server Convex pubblicato**, che oggi non esiste: una fonte potrebbe rifiutare i suoi indirizzi.
- Milan Housing si legge dall'HTML: se cambia la pagina, la lettura fallisce in modo visibile e va corretto l'adattatore.
- «For students» deriva da come Milan Housing descrive il servizio, che ha l'ufficio nel campus NABA e Domus Academy.
- Alcune righe di spesa (tassa di registro, pulizia finale, TARI) si leggono solo sull'originale.
