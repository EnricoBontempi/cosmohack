# Mettere online UniLife

Stato al 27 dicembre 2026: **non è online**. Il codice è pronto e la versione di produzione è provata in locale. Mancano solo due account che deve aprire il team, perché aprirli significa accettarne le condizioni: **Convex** (database e server) e **Cloudflare** (sito).

## Cosa serve

| Cosa | Dove si mette | Segreta? |
|---|---|---|
| `CONVEX_DEPLOY_KEY`, chiave di produzione del progetto Convex | Cloudflare Pages, variabile di tipo *Secret*, solo Production | **Sì.** Mai in chat, file o commit |
| `VITE_CONVEX_URL`, indirizzo del server | Da nessuna parte: la passa `convex deploy` durante la build | No, si vede nel sito |

Non ci sono altre chiavi. Gli annunci e la mappa non ne usano.

## Passi

1. **Convex.** Su [dashboard.convex.dev](https://dashboard.convex.dev) crea un progetto. Per la produzione scegli *Europe (Ireland)*: dopo non si cambia. In *Production → Settings → General* genera una *Production Deploy Key*.
2. **Cloudflare.** *Workers & Pages → Create application → Pages → Import an existing Git repository*, questa repo.
   - Production branch: `main`
   - Build command: `npm run check && npx convex deploy --cmd 'npm run build'`
   - Output directory: `dist`
   - Variabile segreta `CONVEX_DEPLOY_KEY`, solo per Production
   - *Branch control*: nessuna preview, altrimenti ogni branch proverebbe a pubblicare
3. Avvia la build. Pubblica prima il server, poi il sito che lo usa.
4. Controlla da fuori:

```bash
npm run site:check -- https://indirizzo-del-sito
```

Guarda che si aprano la prima pagina e i link diretti, che ci siano le regole di sicurezza, che si carichino codice e immagini e che il server risponda. Legge soltanto. Stampa anche la versione online, da confrontare con l'ultimo commit di `main`.

5. A mano, su un telefono: *Try sample homes*, poi *Try the demo* fino al timbro, con la fotocamera.
6. Scrivi l'indirizzo in `README.md` e in `AGENTS.md`.

## Gli annunci veri restano spenti

Un server nuovo parte con le fonti spente: *Real homes aren't open here yet* e la demo con gli annunci simulati. **Non accenderle in pubblico senza un'autorizzazione scritta** delle fonti: vedi [HOUSING_SOURCES.md](HOUSING_SOURCES.md). Quando c'è:

```bash
npx convex run --prod housingSync:enable '{"source":"milanolocare"}'
```

```bash
npx convex run --prod housingSync:enable '{"source":"milanhousing"}'
```

## Cosa fa da sola la build

- **Si ferma** se manca `VITE_CONVEX_URL`: senza, il sito si aprirebbe senza mai caricare.
- Scrive `dist/_headers` (`scripts/site-headers.ts`): il browser può parlare solo con il nostro server e mostrare immagini solo dal sito, dal server, da OpenStreetMap e dalle due fonti. **Una fonte nuova va aggiunta anche lì**: un test lo ricorda.
- I file in `/assets` hanno il contenuto nel nome e si conservano per sempre. La pagina si ricontrolla ogni volta.
- I link diretti funzionano perché non c'è un `404.html`: Cloudflare Pages risponde con la pagina dell'app.
- Dopo una nuova versione, una pagina rimasta aperta si ricarica una volta da sola se le manca un file (`src/main.tsx`).

Le pulizie e la lettura delle fonti (`convex/crons.ts`) partono con il server.

## Provare in locale la versione di produzione

Con `npm run dev` attivo in un altro terminale:

```bash
npm run build && npm run preview
```

Il sito è su `http://127.0.0.1:4173`, con le stesse regole di sicurezza che avrà online.

## Tornare indietro

In Cloudflare, *Deployments → Rollback* riporta il sito a una versione precedente. Il server non torna indietro da solo: si annulla il commit su `main` e si ripubblica.
