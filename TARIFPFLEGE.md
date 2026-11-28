# Monatliche Tarifpflege

Auftrag für einen geplanten Claude-Lauf, einmal im Monat, in diesem Repo.

1. Für jede Karte unter `tarife:` und jeden Eintrag unter `abo_kandidaten:` in `tarife.yaml` die aktuellen Preise recherchieren:
   - vorrangig auf der Preisseite des Anbieters
   - sonst bei mindestens zwei aktuellen Vergleichsportalen (z. B. ladechef.de, chargesurfer.de, elektroautofahrer.net)
2. Werte vergleichen: AC, DC, HPC, Roaming, Blockiergebühr, Grundgebühr.
3. Abweichungen in `tarife.yaml` eintragen:
   - `vertrauen`: `hoch` bei einer Anbieterquelle oder zwei übereinstimmenden Quellen, sonst `mittel` oder `niedrig`.
   - `quellen` aktualisieren.
   - Kopfzeile `Stand der Recherche: JJJJ-MM-TT` auf heute setzen, auch wenn sich nichts geändert hat.
   - Befristete Aktionen nur als Kommentar, nicht als Regelpreis.
   - Struktur, IDs (`id`, `netz`) und `betreiber_mapping` nicht umbenennen, die App hängt daran.
4. Optional: Gibt es sinnvolle neue Abo-Kandidaten (z. B. EnBW M, IONITY-Abos, Elli-Abos), mit Preisen unter `abo_kandidaten` ergänzen (`id`, `grundgebuehr_monat`, `netz`, `preise` mit ac/dc/hpc).
5. `npm install && node konvertiere.mjs` ausführen. Das Skript prüft die Werte und erzeugt `tarife.json`. Bei Fehlern korrigieren.
6. Committen und nach `main` pushen: `chore: Preisstand JJJJ-MM-TT – <was sich geändert hat>`.
7. Kurze Zusammenfassung: welche Preise sich geändert haben und welche Werte unsicher bleiben.

## Ladesäulen aktualisieren (im selben Lauf, vor der Tarifpflege)

1. `node stationen.mjs` ausführen. Das Skript lädt das aktuelle Ladesäulenregister der Bundesnetzagentur und schreibt `stationen.json`, `stationen-ac.json` und `stationen-stand.json`.
2. Bricht es ab (Netzwerk gesperrt, Seite umgebaut, zu wenige Standorte), nichts von Hand ändern, den Schritt überspringen und den Fehler in der Zusammenfassung nennen.
3. Hat sich etwas geändert (`git status`), getrennt committen: `chore: Ladesäulen <Registerdatei> – DC <Anzahl>, AC <Anzahl>`.
4. Die Dateien nie von Hand bearbeiten, nur über das Skript erzeugen.
