# ev-planner-tarife

Öffentliche Tarifdaten für den Ladeplaner, eine private Android-App für E-Autos. Die App lädt [`tarife.json`](tarife.json) beim Start und plant Ladestopps mit der jeweils günstigsten Ladekarte.

| Datei | Inhalt |
|---|---|
| [`tarife.yaml`](tarife.yaml) | Quelle: Preise je Karte und Netz (AC/DC/HPC), Blockiergebühren, Abo-Kandidaten, Betreiber-Zuordnung, Quellen |
| [`tarife.json`](tarife.json) | Aus der YAML erzeugt (`node konvertiere.mjs`), das liest die App |
| [`TARIFPFLEGE.md`](TARIFPFLEGE.md) | Ablauf der monatlichen Preisprüfung |

Alle Preise stammen aus öffentlichen Preisangaben der Anbieter und aus Vergleichsportalen, die Quellen stehen in der YAML. Keine Gewähr, Preise vor dem Laden in der jeweiligen App prüfen.
