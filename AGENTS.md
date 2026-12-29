# Istruzioni per chi scrive il codice

Progetto: **UniLife**, sito web con tre sezioni costruite, **Meet Your Local**, **Housing** e **Plans**, e una quarta progettata, **UniMarket**, hackathon Cosmo Hacks 2026. La repo è **pubblica**.

- Cosa costruire: [docs/PRODOTTO.md](docs/PRODOTTO.md). Le decisioni della sezione 11 sono chiuse.
- Come e in che ordine: [docs/ROADMAP.md](docs/ROADMAP.md). Dove [docs/NIGHT_2.md](docs/NIGHT_2.md) dice altro, vale NIGHT_2.
- Come funziona oggi: [docs/HOW_IT_WORKS.md](docs/HOW_IT_WORKS.md). Fonti degli annunci: [docs/HOUSING_SOURCES.md](docs/HOUSING_SOURCES.md).
- Terza sezione, **Plans** (costruita; mancano le immagini definitive, compito I1): [docs/PLANS_ROADMAP.md](docs/PLANS_ROADMAP.md). Quando il compito è Plans, vale quel file e i compiti sono nella sua sezione 12, non nella sezione 7 della roadmap.
- Quarta sezione, **UniMarket** (solo progettata: roadmap e catalogo, niente codice): [docs/UNIMARKET_ROADMAP.md](docs/UNIMARKET_ROADMAP.md). Quando il compito è UniMarket, vale quel file e i compiti sono nella sua sezione 12.
- Sito pubblico: non ancora online. Passi e account mancanti: [docs/DEPLOY.md](docs/DEPLOY.md).

## Un compito alla volta

1. `git pull origin main`. Prendi il **primo compito non spuntato** della sezione 7 della roadmap. Se è segnato ⏳ e l'azione delle persone non è stata fatta, dillo e passa al successivo che non dipende da quello.
2. Leggi la sua scheda e **tutte** le sezioni e gli allegati che cita. La roadmap è lunga: `grep -n '^## \|^### \|^#### ' docs/ROADMAP.md` dà le righe da aprire.
3. Fai solo quello. Niente anticipi, niente ritocchi ad altro.
4. Scrivi i test della scheda. Falli passare (sotto).
5. Spunta la casella, fai **un solo commit** con il messaggio della scheda, push su `main`.
6. **Fermati** e riferisci: cosa funziona, cosa hai provato, cosa hai notato. Se hai trovato un errore in un compito precedente, correggilo in un commit separato con un test.

Se manca un'informazione, cercala in: scheda, sezioni 3-6, allegati, PRODOTTO.md. Se non c'è, chiedi al team. **Non inventare.**

## Divieti

- **Non aggiungere funzioni**, schermate, campi, tabelle, librerie o testi che la roadmap non prevede. Se ti sembra utile qualcosa, scrivilo nel messaggio finale.
- Non spegnere, saltare o indebolire un test per farlo passare.
- Non scrivere chiavi, indirizzi email, nomi veri o foto non autorizzate in file, commit o log.
- Non usare `git push --force`. Non aprire pull request.
- Non chiamare `npx convex deploy`: pubblica Cloudflare a ogni push su `main`.
- Dopo le 23:00 italiane del 18 gennaio 2027 e fino al 23 gennaio, nessun push.

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm install` | Installa le versioni fissate |
| `npm run dev` | Server locale e sito su `http://localhost:5173`. Non serve un account |
| `npx convex dev --once` | Aggiorna `convex/_generated` dopo aver cambiato `convex/`, poi termina |
| `npm run check` | Tipi, lint e test veloci |
| `npm run e2e` | Percorsi veri nel browser, con server locale azzerato. Prima ferma `npm run dev` |
| `npm run build && npm run preview` | La versione di produzione su `http://127.0.0.1:4173`, con le sue regole di sicurezza. Serve `npm run dev` attivo |
| `npm run site:check -- URL` | Controlla da fuori il sito pubblicato |
| `npm run photos` | Porta le foto da `photos-inbox/` nell'app, in WebP leggero |
| `npm run photos:list` | Riscrive `docs/IMAGES.json`. Da lanciare se cambi una persona, una missione o una città |
| `npm run photos:placeholders` | Disegna i segnaposto che mancano, senza toccare le foto |
| `npx playwright install chromium` | Solo su un computer normale, una volta. Nelle sessioni cloud il browser c'è già |

## Prima di ogni commit

- [ ] `npm run check` passa.
- [ ] `npm run e2e` passa, se la scheda lo chiede o se hai toccato `src/` o `convex/`.
- [ ] Se hai cambiato l'interfaccia: hai guardato gli screenshot a 390×844 e 360×640.
- [ ] `git diff --staged` non contiene chiavi o dati personali.

Se un test fallisce e non riesci a risolverlo, non fare push: riferisci con il messaggio di errore.

## Convenzioni

- Codice, nomi dei file, commenti, commit e testi dell'app in **inglese**. Documenti in `docs/` in italiano, tranne `CREDITS.md`. README in inglese.
- Il team deve saper spiegare ogni riga: funzioni brevi, nomi chiari, la soluzione più semplice. Commenti solo per il perché.
- TypeScript `strict`, senza `any` e senza `@ts-ignore`.
- `shared/` è puro: non importa `convex` né `react`. Regole, limiti e testi stanno lì, una volta sola.
- Ogni funzione pubblica in `convex/` dichiara `args` **e** `returns`, trova la persona dal `token` e applica i controlli **sul server**. L'interfaccia non è mai l'unico controllo.
- Per i dati usa gli indici (`withIndex`), non `.filter()`. Nelle query niente `Date.now()`.
- Le importazioni circolari tra file di `convex/model/` sono ammesse solo tra funzioni.
- Stile: un `.module.css` per componente, solo variabili di `tokens.css`. Numeri delle animazioni solo in `src/components/motion.ts`.
- `if (demo)` e `kind === "bot"` solo dove dice la sezione 5 della roadmap.
- Nei test E2E cerca gli elementi per ruolo e testo (`getByRole`), non per classe.

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

<!-- prettier-ignore -->
If your user has no Convex account, `npx convex dev` runs a backend on this
machine only. To put the app online without an account, follow
`node_modules/convex/docs/auth.md`.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->
