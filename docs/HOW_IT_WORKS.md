# Come funziona

Il telefono (React, in `src/`) chiama funzioni del server Convex (in `convex/`), che legge e scrive il database. Le regole stanno in `shared/` e sono scritte una volta sola. Quando i dati cambiano, Convex aggiorna da solo tutti i telefoni che li stanno guardando.

## 1. Uno swipe, dal dito al database e ritorno

1. `src/components/SwipeStack.tsx`, `SwipeStack`: segue il dito. Oltre la soglia la carta vola via e chiama `onDecide`.
2. `src/screens/discover/Discover.tsx`, `decide`: toglie subito la carta (`src/lib/useDeck.ts`, `useDeck`) e chiama il server.
3. `convex/discover.ts`, `swipe`: capisce chi sei dalla chiave (`requireMe` in `convex/model/session.ts`), controlla che tu possa vedere quella persona (`canSee`), conta il sì del giorno (`spendYes`), salva la riga in `swipes`.
4. Se l'altra persona aveva già detto sì, `createMatch` (`convex/model/matching.ts`) crea il match.
5. La query `matches.list` cambia, e `src/components/MatchMoment.tsx` mostra il momento del match su **entrambi** i telefoni.

Se il server rifiuta, la carta torna al suo posto (`putBack`).

## 2. Due sì nello stesso istante: un solo match

Ogni mutation di Convex è una **transazione**: o avviene tutta o niente, e se due toccano gli stessi dati una viene rieseguita. Il secondo `swipe` trova quindi il sì del primo. In più c'è una sola riga per coppia: `pairKey` è uguale in qualunque ordine, e `createMatch` cerca prima con `findMatch`. Prova: `tests/e2e/concurrency.spec.ts`.

## 3. Il limite di 3 missioni, senza rivelarlo

- Il numero di missioni aperte sta in `usage.openMissions`; lo cambia solo `changeOpenMissions`.
- `tryLock` (`convex/model/rounds.ts`) fissa la missione solo se **entrambi** hanno un posto. Altrimenti il doppio sì resta in attesa (`pendingKey`).
- `roundView` mostra "hai già 3 missioni" solo a chi è al limite. L'altra persona vede le stesse cose di prima.
- Quando si libera un posto, `tryPending` fissa le missioni in attesa, dalla più vecchia.
- Anche la scadenza di 72 ore si ferma (`refreshTimer`), e il telefono non riceve mai l'ora: vede solo "Expires soon".

Prova: `convex/privacy.test.ts` confronta le risposte prima e dopo, e devono essere identiche.

## 4. Filtri reciproci

`canMeet` (`shared/rules.ts`) richiede: stesso mondo, stessa città, ruoli opposti, nessuno in pausa o nascosto, e che **ognuno dei due** passi i filtri dell'altro. Se non vedi qualcuno per un filtro, nemmeno lui vede te.

**Fine delle carte.** Chi hai saltato non è perso: `seeSkipped` (`convex/discover.ts`) cancella i tuoi no e quelle persone tornano nel mazzo. Mai chi hai bloccato o chi ha chiuso un match con te.

## 5. L'ordine delle carte

`scoreCandidate` (`shared/rules.ts`), usato da `rank` in `convex/discover.ts`:

| Cosa | Punti |
|---|---|
| Ogni argomento in comune | 3 |
| Almeno una lingua in comune | 2 |
| Sei Local e la persona New here è in città in questo periodo | 2 |
| Attiva negli ultimi 3 giorni | 1 |
| È stata vista meno o quanto la media | 3 |

Esempio: un New here che cerca *food* e *bureaucracy* guarda un Local che offre entrambi (6), parla inglese come lui (2), è entrato ieri (1) ed è poco visto (3): **12**. Il livello di guida **non** dà punti: chi è appena arrivato non resta in fondo.

## 6. Demo e app vera

È la stessa app. Ogni riga ha un campo `world`: `"real"` oppure l'id di una demo. `demo.start` (`convex/demo.ts`) crea un mondo con 220 personaggi (`shared/people/`), 22 per città. I personaggi agiscono con le stesse funzioni delle persone (`convex/bots.ts`); l'unico punto che controlla se qualcuno è un bot è `nudgeBot` in `convex/model/matching.ts`. I mondi vecchi di 24 ore vengono cancellati (`oldWorlds` in `convex/cleanup.ts`).

## 7. `args` e `returns`

Ogni funzione pubblica dichiara cosa accetta (`args`) e cosa restituisce (`returns`). Convex rifiuta una chiamata con campi in più o di tipo sbagliato, e rifiuta anche una **risposta** con un campo non dichiarato: un dato privato non può uscire per distrazione. Prove: `convex/hostile.test.ts` chiama ogni funzione con chiavi e id altrui.

## 8. Dal match all'incontro

**Appuntamento** (`convex/model/plans.ts`). Uno per missione, scritto nella riga della missione. `proposeMeeting` lo mette o lo cambia, e chi propone è già d'accordo; `acceptMeeting` vale solo per l'ultima versione (`version`): non si può accettare un orario cambiato un attimo prima. Gli orari sono nel fuso della città (`shared/meeting.ts`).

**Timbro** (`convex/model/codes.ts`).
1. `showCode` crea 6 caratteri casuali per quella missione e quella persona. Il QR contiene un link con il codice dopo `#`, che il browser non manda al server della pagina.
2. L'altro telefono legge il QR (`src/screens/meet/Scanner.tsx`), oppure si digitano i caratteri, e chiama `redeemCode`.
3. Il server controlla: è dell'altra persona, ha meno di 60 secondi, non è stato usato, non ci sono stati 5 errori. Poi chiama `completeMission`, l'unico punto che dà i timbri.

**Posizione** (`convex/model/live.ts`). Una riga per persona in `positions`, sovrascritta a ogni passo. `live.share` la accetta solo a missione aperta, appuntamento accettato e tra 15 minuti prima e 15 dopo. Si cancella quando si smette, si chiude la mappa, finisce la missione o la finestra, e con `Delete everything`. Se il telefono si spegne, la toglie la pulizia programmata, e intanto non la vede più nessuno fuori dalla finestra.

**Feed** (`shared/feed/`). È un elenco nel codice, non nel database. *Do this with a Local* chiama `wishes.add`; `buildDeck` mette fino a 2 missioni salvate per persona in cima al mazzo. L'altra persona vede la missione, non chi l'ha salvata.

**Studente** (`src/screens/profile/StudentSheet.tsx`). Simulato: l'immagine resta nel telefono, il server riceve solo `setStudentBadge(true)`. La prova in `tests/e2e/meeting.spec.ts` controlla che non parta nessuna richiesta.

**Simulato nella demo** (`convex/bots.ts`): il personaggio accetta l'orario, cammina (`walk`) e legge il codice (`scan`) chiamando le stesse funzioni delle persone.

## 9. Housing e l'ingresso di UniLife

**Ingresso** (`src/screens/home/Home.tsx`). Per ogni metà: la strada vera e la demo. Chi è già dentro torna alla sezione dell'ultima volta (`src/lib/section.ts`); il marchio UniLife in alto riporta all'ingresso. I link con `?city=` o `?demo=` aprono direttamente Meet Your Local.

**Senza profilo.** Entrando in Housing il telefono crea la chiave casuale (`ensureRealToken`), la stessa che userà l'eventuale profilo. I salvati stanno in `savedHomes` sotto l'impronta della chiave (`homeSeeker` in `convex/model/housing/access.ts`): per questo restano quando si crea un profilo, e spariscono con *Forget my saved homes* o *Delete everything*. Il server non sa altro di un ospite.

**Una lettura sola.** `src/screens/housing/Housing.tsx` legge annunci e salvati una volta, sopra tutte le schermate: andare e tornare è immediato. I filtri lavorano sul telefono (`shared/housing/filter.ts`), quindi i luoghi scelti non partono mai. Un punto scritto a mano resta in memoria e sparisce ricaricando.

**Tornare allo stesso punto** (`src/screens/housing/store.ts`). Si ricorda quale casa era in alto e a che altezza, non i pixel: funziona anche se nel frattempo la lista è cambiata.

**Foto** (`src/screens/housing/Photo.tsx`). Lo spazio è riservato prima. Una foto di forma simile al riquadro lo riempie, le altre si vedono intere sopra la loro miniatura sfocata. La seconda foto si chiede solo quando qualcuno mostra interesse.

## 10. Plans: l'ultimo posto e il gruppo che si riempie

**L'ultimo posto.** Il numero di iscritti (`memberCount`) sta nella riga del plan e cambia in una sola funzione, `setMembership` in `convex/model/groupPlans.ts`. Due Join nello stesso istante leggono e scrivono la stessa riga: Convex esegue le mutation come transazioni, rifà quella che ha letto un dato ormai cambiato, e la seconda trova il plan pieno e risponde "Someone just took the last spot.". Non servono lucchetti. Lo prova `tests/e2e/plans.spec.ts` con due browser, cinque volte.

**Il riempimento in demo.** Alla pubblicazione, se il mondo è una demo, il server prenota il primo passo di una tabella oraria (`shared/plans/fill.ts`): ingressi, saluti, due commenti, tutto entro circa 60 secondi. Ogni passo (`convex/planBots.ts`) rilegge il plan e, se è annullato, cominciato o il mondo non c'è più, si ferma; poi prenota il successivo. I personaggi entrano con le stesse funzioni delle persone, quindi le regole valgono anche per loro. Le frasi sono fisse (`shared/plans/script.ts`), nessuna AI e nessuna lettura dei messaggi.

**Chi vede cosa.** La pagina di un plan è visibile nella città; la chat solo a chi è dentro. Chi è bloccato non compare e non legge; con un blocco uno dei due esce dal plan.

## 11. UniMarket: una chat per acquirente, i cambiamenti, le foto

**Una chat per acquirente e annuncio.** Il primo messaggio passa da `marketChats.start`, che cerca la chat con un indice su annuncio e acquirente e, se non c'è, la crea nella stessa mutation. Due invii insieme leggono lo stesso intervallo dell'indice: Convex rifà il secondo, che trova la chat. Ogni invio porta un `requestId`, così un doppio tocco scrive un messaggio solo.

**I cambiamenti.** Prezzo, titolo e stato stanno nella riga dell'annuncio; quando cambiano, la stessa mutation scrive una riga di sistema nelle chat aperte, e la testata della chat legge l'annuncio dal vivo. Modifica e cambio di stato portano la `version` letta: chi arriva con una versione vecchia riceve "Things moved. Take another look." e non sovrascrive. Vendita e primo messaggio toccano la stessa riga: o la chat nasce prima della vendita, o non nasce.

**La foto in una transazione.** `market.addPhoto` riceve i byte (ridotti sul telefono), controlla peso, firma JPEG e limiti, poi salva file e riga nella stessa mutation: se qualcosa fallisce non resta nessuno dei due. Le foto non pubblicate si cancellano dopo un giorno.

**La demo.** I personaggi (`convex/marketBots.ts`) passano dalle stesse regole delle persone, rispondono con frasi fisse prese dall'annuncio e lavorano solo nei mondi demo. Tra due persone vere nessun messaggio è automatico.

## 13 domande probabili

1. **Come sapete che sono uno studente?** Non lo sappiamo. Il bollino è simulato e lo dice: nessuno guarda l'immagine.
2. **Non c'è il login: chi sono?** Il telefono crea una chiave casuale di 32 byte; il server ne conserva solo l'impronta SHA-256. Se cancelli i dati del browser perdi il profilo.
3. **Posso imbrogliare chiamando il server?** Le regole sono sul server; `hostile.test.ts` prova a farlo.
4. **Cosa succede se blocco qualcuno?** Sparite l'uno per l'altro e la chat si chiude. L'altra persona non viene avvisata.
5. **E la moderazione?** Con 3 segnalazioni da persone diverse il profilo è nascosto. Il resto è manuale.
6. **Perché non si scrive prima della missione?** Il punto è fare qualcosa insieme: la chat serve a mettersi d'accordo.
7. **La demo è finta?** Le persone sì, e c'è scritto. Il codice è quello vero.
8. **Regge tanti utenti?** Ci sono limiti: 200 candidati per città, e molti caricamenti di foto nello stesso secondo possono dover essere ripetuti.
9. **Che dati conservate?** Quelli del profilo. `Delete everything` cancella tutto; resta solo, per chi ti ha fatto da guida, il conteggio.
10. **I livelli garantiscono sicurezza?** No. Contano gli incontri con timbro, e l'app dice: incontratevi in un luogo pubblico e avvisate un amico.
11. **Si può barare col QR?** Sì, mandando in fretta uno screenshot all'altra persona: dura un minuto. Serve comunque che collaborino in due, e un timbro falso non dà niente a nessuno. Non lo presentiamo come prova certa.
12. **Seguite le persone?** No. Si vede una posizione sola, l'ultima, solo se la condividi, solo con quella persona, al massimo per mezz'ora.
13. **Come guadagnerebbe?** Con post *Sponsored* di locali, sempre etichettati e mai tra le persone. L'esempio nell'app è inventato.
