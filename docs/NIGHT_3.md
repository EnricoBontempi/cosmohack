# Terza estensione: dal match all'incontro

Dove questo file e i precedenti si contraddicono, vale questo. Lo stato di prima è nel branch `prima-estensione`.

**Il filo:** vedi una cosa nel feed → la salvi → trovi un Local → la scegliete insieme → fissate giorno, ora e posto → vi vedete arrivare sulla mappa → uno inquadra il QR dell'altro → timbro.

## Scelte

| Tema | Scelta | Perché |
|---|---|---|
| Timbro | Codice di 6 caratteri nel QR, creato dal server, 60 secondi, un solo uso, 5 errori al massimo. *Done!* non esiste più | Serve essere insieme. Lo stesso codice si può dettare se la fotocamera non va |
| Appuntamento | Uno per missione. Chi cambia propone, l'altro accetta. Orari nel fuso della città | Una sola regola da capire |
| Posti | `shared/feed/`: posti veri con fonte e coordinate, legati alle missioni | Feed, mappa e appuntamento usano la stessa lista |
| Feed | Ogni post porta a una missione vera. *Do this with a Local* la mette in cima al prossimo mazzo | Il feed serve a uscire, non a scorrere |
| Mappa | Leaflet e OpenStreetMap, caricati solo quando si apre la mappa | Nessuna chiave, app leggera |
| Posizione | Una riga per persona, sovrascritta, da 15 minuti prima a 15 dopo. Cancellata alla fine | Non si conserva |
| Studente | Il file resta nel telefono, il server riceve solo "fatto". Etichetta *simulated* ovunque | Nessuno deve crederla una verifica vera |
| Immagini | `half` scritto in `IMAGES.json`; impronte dei segnaposto in `scripts/placeholders.json` | Le due metà non cambiano e lo script riconosce da solo cosa manca |
| Partenza | La data di partenza è facoltativa | Chi si trasferisce per studiare può restare |

## Passi

- [x] 1. Dieci città: persone, missioni, posti, feed
- [x] 2. Timbro con il QR
- [x] 3. Appuntamento
- [x] 4. Posizione dal vivo
- [x] 5. Mappa
- [x] 6. Feed e missioni salvate
- [x] 7. Bollino studente simulato
- [x] 8. Immagini e script
- [x] 9. Test, screenshot, documenti
