// Erzeugt die Ladesäulen-Dateien für den Ladeplaner aus dem Ladesäulenregister der Bundesnetzagentur.
//
//   node stationen.mjs              lädt das aktuelle Register von bundesnetzagentur.de
//   node stationen.mjs --csv x.csv  nimmt eine bereits heruntergeladene CSV
//
// Ergebnis:
//   stationen.json        DC-Standorte mit CCS-Ladepunkten ≥ 50 kW
//   stationen-ac.json     AC-Standorte mit Typ-2-Ladepunkten ≥ 3,7 kW
//   stationen-stand.json  Name der Register-Datei und Anzahl der Standorte (daran erkennt die App neue Daten)
//
// Format je Standort: [betreiber, anzeigename, lat, lon, maxKw, ladepunkte, adresse, oeffnung]
// Datenquelle: Bundesnetzagentur, Ladesäulenregister, Lizenz CC BY 4.0.
import { readFileSync, writeFileSync } from "node:fs";

const SEITE = "https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/E-Mobilitaet/start.html";
const UA = "ev-planner-tarife/1.0";

function parseCsv(text, sep = ";") {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === sep) { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const TAG = { Montag: "Mo", Dienstag: "Di", Mittwoch: "Mi", Donnerstag: "Do", Freitag: "Fr", Samstag: "Sa", Sonntag: "So" };

/** "" = rund um die Uhr oder keine Angabe; sonst z. B. "Mo–Sa 07:00-21:00, So zu" */
function kompakteOeffnung(art, tage, zeiten) {
  if (art.trim() !== "Eingeschränkt") return "";
  const t = tage.split(";").map((x) => TAG[x.trim()] ?? x.trim());
  const z = zeiten.split(";").map((x) => x.trim());
  const gruppen = [];
  t.forEach((tag, i) => {
    const letzte = gruppen[gruppen.length - 1];
    if (letzte && letzte.zeit === z[i]) letzte.tage.push(tag);
    else gruppen.push({ tage: [tag], zeit: z[i] ?? "?" });
  });
  const text = gruppen
    .map((g) => `${g.tage.length > 1 ? `${g.tage[0]}–${g.tage[g.tage.length - 1]}` : g.tage[0]} ${g.zeit}`)
    .join(", ");
  return text + (t.includes("So") ? "" : ", So zu");
}

const zahl = (s) => Number((s ?? "").trim().replace(",", ".")) || 0;

// DC: nur CCS-Ladepunkte ≥ 50 kW. AC: Typ-2-Ladepunkte (Steckdose oder Kabel) ≥ 3,7 kW.
const ARTEN = {
  dc: { stecker: /CCS|Combo/i, minKw: 50, datei: "stationen.json", min: 5000 },
  ac: { stecker: /AC Typ 2/i, minKw: 3.7, datei: "stationen-ac.json", min: 20000 },
};

function baue(rows, { stecker, minKw }) {
  const kopf = rows.findIndex((r) => r[0] === "Ladeeinrichtungs-ID");
  if (kopf < 0) throw new Error("Kopfzeile im Ladesäulenregister nicht gefunden");
  const gruppen = new Map();
  for (const r of rows.slice(kopf + 1)) {
    if (r.length < 25 || r[3] !== "In Betrieb") continue;
    // Je Ladepunkt ab Spalte 23: Steckertypen (i), Leistung (i+1). Nur passende Stecker zählen.
    let kw = 0;
    let punkte = 0;
    for (let i = 23; i + 1 < r.length; i += 4) {
      if (!stecker.test(r[i] ?? "")) continue;
      punkte++;
      kw = Math.max(kw, zahl(r[i + 1]));
    }
    if (kw < minKw) continue;
    const lat = zahl(r[15]);
    const lon = zahl(r[16]);
    if (!lat || !lon) continue;
    // Ladeeinrichtungen desselben Betreibers im Umkreis ~100 m = ein Standort
    const key = `${r[1]}|${lat.toFixed(3)}|${lon.toFixed(3)}`;
    const g = gruppen.get(key);
    if (g) {
      g[4] = Math.max(g[4], kw);
      g[5] += punkte;
    } else {
      gruppen.set(key, [
        r[1].trim(), r[2].trim(), +lat.toFixed(5), +lon.toFixed(5), kw, punkte,
        `${r[8]} ${r[9]}, ${r[11]} ${r[12]}`.trim(),
        kompakteOeffnung(r[20] ?? "", r[21] ?? "", r[22] ?? ""),
      ]);
    }
  }
  // feste Reihenfolge, damit unveränderte Daten keinen Commit erzeugen
  return [...gruppen.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([, v]) => v);
}

async function ladeCsv() {
  const html = await (await fetch(SEITE, { headers: { "User-Agent": UA } })).text();
  const m = html.match(/href="([^"]*Ladesaeulenregister[^"]*\.csv)"/i);
  if (!m) throw new Error("CSV-Link auf der BNetzA-Seite nicht gefunden");
  const url = new URL(m[1], SEITE).toString();
  console.error(`Lade ${url} …`);
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Download fehlgeschlagen: HTTP ${res.status}`);
  return { name: url.split("/").pop().split("?")[0], bytes: Buffer.from(await res.arrayBuffer()) };
}

const csvArg = process.argv.indexOf("--csv");
const { name, bytes } = csvArg > 0
  ? { name: process.argv[csvArg + 1].split(/[\\/]/).pop(), bytes: readFileSync(process.argv[csvArg + 1]) }
  : await ladeCsv();

const rows = parseCsv(new TextDecoder("latin1").decode(bytes));
const stand = { register: name, quelle: "Bundesnetzagentur, Ladesäulenregister, CC BY 4.0" };
for (const [art, cfg] of Object.entries(ARTEN)) {
  const liste = baue(rows, cfg);
  // Plausibilitätsprüfung: ein kaputtes Register darf die App-Daten nicht leeren
  if (liste.length < cfg.min) throw new Error(`${art.toUpperCase()}: nur ${liste.length} Standorte (erwartet ≥ ${cfg.min}) – nichts geschrieben`);
  writeFileSync(cfg.datei, JSON.stringify(liste));
  stand[art] = liste.length;
  console.log(`${art.toUpperCase()}: ${liste.length} Standorte → ${cfg.datei}`);
}
writeFileSync("stationen-stand.json", JSON.stringify(stand, null, 2) + "\n");
console.log(`Stand: ${name}`);
