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

È la stessa app. Ogni riga ha un campo `world`: `"real"` oppure l'id di una demo. `demo.start` (`convex/demo.ts`) crea un mondo con 132 personaggi (`shared/people/`), 22 per città. I personaggi agiscono con le stesse funzioni delle persone (`convex/bots.ts`); l'unico punto che controlla se qualcuno è un bot è `nudgeBot` in `convex/model/matching.ts`. I mondi vecchi di 24 ore vengono cancellati (`oldWorlds` in `convex/cleanup.ts`).

## 7. `args` e `returns`

Ogni funzione pubblica dichiara cosa accetta (`args`) e cosa restituisce (`returns`). Convex rifiuta una chiamata con campi in più o di tipo sbagliato, e rifiuta anche una **risposta** con un campo non dichiarato: un dato privato non può uscire per distrazione. Prove: `convex/hostile.test.ts` chiama ogni funzione con chiavi e id altrui.

## 10 domande probabili

1. **Come sapete che sono uno studente?** Non lo sappiamo. È un limite dichiarato.
2. **Non c'è il login: chi sono?** Il telefono crea una chiave casuale di 32 byte; il server ne conserva solo l'impronta SHA-256. Se cancelli i dati del browser perdi il profilo.
3. **Posso imbrogliare chiamando il server?** Le regole sono sul server; `hostile.test.ts` prova a farlo.
4. **Cosa succede se blocco qualcuno?** Sparite l'uno per l'altro e la chat si chiude. L'altra persona non viene avvisata.
5. **E la moderazione?** Con 3 segnalazioni da persone diverse il profilo è nascosto. Il resto è manuale.
6. **Perché non si scrive prima della missione?** Il punto è fare qualcosa insieme: la chat serve a mettersi d'accordo.
7. **La demo è finta?** Le persone sì, e c'è scritto. Il codice è quello vero.
8. **Regge tanti utenti?** Ci sono limiti: 200 candidati per città, e molti caricamenti di foto nello stesso secondo possono dover essere ripetuti.
9. **Che dati conservate?** Quelli del profilo. `Delete everything` cancella tutto; resta solo, per chi ti ha fatto da guida, il conteggio.
10. **I livelli garantiscono sicurezza?** No. Contano le missioni confermate da due persone, e l'app dice: incontratevi in un luogo pubblico e avvisate un amico.
