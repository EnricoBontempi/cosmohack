# Diario della notte

> Riguarda la prima notte. Per la seconda (stile, sei città, persone, missioni, foto) vale [NIGHT_2.md](NIGHT_2.md), che sostituisce anche il punto 5 sulle foto.

## In breve

L'app è completa in locale: 158 test e 34 percorsi nel browser passano. **Non è online** e **nessuno l'ha ancora provata con un telefono vero**.

## Cosa dovete fare voi, in ordine di importanza

1. **Pubblicare il sito** (H1 Convex, H2 Cloudflare, H3 indirizzo), poi il compito 1.5. Senza, i giudici non possono provarlo.
2. **Provarlo con un iPhone e un Android** (H5, compiti 1.17 e 2.8): tutto il percorso fino al timbro; demo da soli e a due telefoni con il QR; cronometro da `Start` alla prima carta (meno di 60 secondi) e della demo (meno di 2 minuti). Guardate: swipe col pollice, vibrazione, chat con la tastiera aperta, campi mese su iPhone, foto dalla galleria, `Share`, `Share link`, `Share photo`, modalità aereo, VoiceOver o TalkBack. Scrivete i risultati in `docs/TEST_NOTES.md`, poi `git tag v0.1`.
3. **README** (H6): nomi con cui comparire, strumenti di AI usati prima della repo, indirizzo pubblico. Se avete una fonte sui programmi buddy, datecela.
4. **Video** (H7) seguendo `docs/VIDEO.md`; **Devpost** (H8).
5. **Foto vere** (H4): in `photos-inbox/`, poi `node scripts/prepare-photos.mjs`, aggiungere i nomi a `READY_PHOTOS` e le righe in `docs/CREDITS.md`, guardare ogni carta. Le foto delle città richiedono anche di cambiare il percorso nella pagina iniziale.
6. **Consumo di Convex** (3.11): 5 demo complete, leggendo *Usage* prima e dopo.
7. **Controllo finale** (4.5): finestra anonima per sito, repo e video, poi `git tag v1.0`.

## Problemi aperti

Caselle non spuntate, con il motivo:

- **1.5** Prima pubblicazione: mancano H1, H2, H3.
- **1.17** Il test è fatto; mancano il sito pubblico e la prova su telefoni.
- **2.8** Serve la prova con telefoni veri (H5). Nessun tag creato.
- **3.11** Il peso è a posto (181,8 KB su 200); manca la misura del consumo e le foto demo in WebP.
- **3.12** Mancano le foto (H4). Pronti lo script e il test su file e crediti.
- **4.3** README scritto e provato da una copia nuova; mancano indirizzo, team e H6.
- **4.5** Fatta la parte automatica (vedi `docs/TEST_NOTES.md`); mancano sito, video e tag v1.0.

Limite noto: `profiles.setPhotos` rifiuta un file già usato da altri e, senza nuove tabelle, per farlo legge tutti i profili. Se decine di persone caricano una foto nello stesso secondo, qualche salvataggio può fallire con `OptimisticConcurrencyControlFailure` (compare il pulsante per riprovare). Va bene per l'hackathon, non per migliaia di persone.

Non visto a schermo: l'etichetta `Expires soon` e il pallino su Matches (coperti dai test del server; serve un match di due giorni).

## Compiti fatti
- 1.1 Progetto, comandi e test.
- 1.2 Testi, catalogo e limiti.
- 1.3 Regole pure.
- 1.4 Schema, identità, errori.
- 1.6 Mondo demo.
- 1.7 Carte e swipe sul server.
- 1.8 Match e scelta della missione sul server.
- 1.9 Chat, conferma, timbro e passaporto sul server.
- 1.10 Mosse dei bot.
- 1.11 Base dell'interfaccia e apertura.
- 1.12 Discover.
- 1.13 Momento del match ed elenco dei match.
- 1.14 Swipe delle missioni.
- 1.15 Chat.
- 1.16 Timbro e passaporto.
- 2.1 Profilo vero sul server.
- 2.2 Profilo: passi 1 e 2.
- 2.3 Profilo: passi 3 e 4.
- 2.4 Filtri e carte finite.
- 2.5 Pagina del profilo e cambio di città.
- 2.6 QR della città e demo a due telefoni.
- 2.7 Due telefoni simulati e richieste simultanee (e2e passato 3 volte di fila).
- 3.1 Block, Report, Unmatch.
- 3.2 Test da malintenzionato.
- 3.3 Nessuna fuga di informazioni.
- 3.4 Scadenze e pause.
- 3.5 Elimina tutto e pulizia delle demo.
- 3.6 Avviso di sicurezza e timbri mancanti.
- 3.7 Immagine da condividere (i timbri nell'immagine hanno testo e colore, senza icona).
- 3.8 Complimenti.
- 3.9 Foto della missione.
- 3.10 Errori, connessione assente, accessibilità (trovati e corretti 3 testi/foto che uscivano dallo schermo).
- 4.1 Come funziona, spiegato.
- 4.2 Crediti.
- 4.4 Copione del video.

## Scelte fatte

- 3.9: testo non previsto: `Remove photo` (solo per chi l'ha caricata). La casella `OK to share` si spunta quando il server ha risposto.
- 3.1: testi non previsti dalla roadmap: `Block or report` (nel profilo aperto), `Block {nome}?` con `Cancel`, `Report {nome}`, `You haven't blocked anyone.`
- 3.1: chi blocca una persona mai swipata la segna come già vista, così dopo lo sblocco non torna tra le carte (D10).
- 2.6: chiudendo il QR nella demo si torna a Discover con carte ridistribuite, così il primo telefono vede per primo chi è appena entrato (le carte già caricate non vengono riordinate).
- 2.5: per ripartire dai valori salvati di una città già usata, `profiles.me` restituisce in `stays` anche università, date e temi (la roadmap prevedeva solo città e ruolo).
- 2.5: il pulsante che salva profilo e città si chiama `Save` (la roadmap non dava il testo).
- I controlli schermata per schermata sono in `tests/e2e/demo-screens.spec.ts`; `demo.spec.ts` contiene solo i due percorsi interi chiesti da 1.17.
- Nella chat la barra in basso non c'è: con la tastiera aperta servono spazio e la freccia indietro basta. Per la tastiera l'app usa l'altezza davvero visibile (`src/lib/useVisibleHeight.ts`).
- Nello swipe delle missioni ci sono anche due pulsanti, `Nah` e `I'm in`, per chi non trascina.
- 3.6: l'avviso di sicurezza aggiunge un tocco: ora sono 9 fino al timbro.
