# Note di prova

## Peso del primo caricamento

Misurato con `npm run build` il 25 dicembre 2026.

| File | Compresso |
|---|---|
| JavaScript iniziale | 181,8 KB (limite: 200 KB) |
| CSS | 4,9 KB |

Non è stato necessario caricare le schermate a pezzi.

## Consumo di Convex

Da misurare (compito 3.11): 5 demo complete, leggendo *Usage* nella dashboard prima e dopo. Serve l'account Convex del team.

## Prove con telefoni veri

Da fare (compiti 1.17 e 2.8).

## Controllo finale (parte automatica, 25 dicembre 2026)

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
