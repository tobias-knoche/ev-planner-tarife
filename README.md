# ev-planner-tarife

Öffentliche Tarifdaten für den Ladeplaner, eine private Android-App für E-Autos. Die App lädt [`tarife.json`](tarife.json) beim Start und plant Ladestopps mit der jeweils günstigsten Ladekarte.

| Datei | Inhalt |
|---|---|
| [`tarife.yaml`](tarife.yaml) | Quelle: Preise je Karte und Netz (AC/DC/HPC), Blockiergebühren, Abo-Kandidaten, Betreiber-Zuordnung, Quellen |
| [`tarife.json`](tarife.json) | Aus der YAML erzeugt (`node konvertiere.mjs`), das liest die App |
| [`stationen.json`](stationen.json), [`stationen-ac.json`](stationen-ac.json) | Schnelllader (CCS ≥ 50 kW) und AC-Säulen (Typ 2 ≥ 3,7 kW), aus dem Ladesäulenregister erzeugt (`node stationen.mjs`) |
| [`stationen-stand.json`](stationen-stand.json) | Verwendete Registerdatei und Anzahl der Standorte |
| [`TARIFPFLEGE.md`](TARIFPFLEGE.md) | Ablauf der monatlichen Preis- und Säulenpflege |

Alle Preise stammen aus öffentlichen Preisangaben der Anbieter und aus Vergleichsportalen, die Quellen stehen in der YAML. Keine Gewähr, Preise vor dem Laden in der jeweiligen App prüfen.

Ladesäulendaten: Bundesnetzagentur, [Ladesäulenregister](https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/E-Mobilitaet/start.html), Lizenz [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de). Für den Ladeplaner gefiltert und zusammengefasst (Standorte je Betreiber auf ~100 m gebündelt).
