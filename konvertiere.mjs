// tarife.yaml → tarife.json (wird von der Ladeplaner-App geladen) und prüft die Struktur.
// Aufruf: npm install && node konvertiere.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";

const d = parse(readFileSync(new URL("tarife.yaml", import.meta.url), "utf8"));

const fehler = [];
if (!Array.isArray(d.tarife) || d.tarife.length === 0) fehler.push("tarife fehlt oder ist leer");
for (const t of d.tarife ?? []) {
  if (!t.id || !t.name) fehler.push(`Tarif ohne id/name: ${JSON.stringify(t).slice(0, 80)}`);
  for (const n of t.netze ?? []) {
    if (n.preise === null) continue;
    for (const k of ["ac", "dc", "hpc"]) {
      const p = n.preise?.[k];
      if (typeof p !== "number" || p < 0.05 || p > 2) fehler.push(`${t.id}/${n.netz}: Preis ${k} unplausibel (${p})`);
    }
  }
}
for (const a of d.abo_kandidaten ?? []) {
  if (typeof a.grundgebuehr_monat !== "number") fehler.push(`Abo ${a.id}: grundgebuehr_monat fehlt`);
}
if (!d.betreiber_mapping) fehler.push("betreiber_mapping fehlt");

if (fehler.length) {
  console.error("Fehler in tarife.yaml:\n- " + fehler.join("\n- "));
  process.exit(1);
}
const stand = readFileSync(new URL("tarife.yaml", import.meta.url), "utf8").match(/Stand der Recherche: (\d{4}-\d{2}-\d{2})/)?.[1];
writeFileSync(new URL("tarife.json", import.meta.url), JSON.stringify({ ...d, stand: stand ?? null }, null, 1));
console.log(`tarife.json geschrieben (${d.tarife.length} Tarife, ${d.abo_kandidaten?.length ?? 0} Abo-Kandidaten, Stand ${stand}).`);
