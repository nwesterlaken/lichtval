#!/usr/bin/env node
/**
 * Improves Keystatic's Dutch interface after `npm ci`, when the site's
 * language (lichtval.config.json) is Dutch. Keystatic is only used for
 * pages and login in Lichtval, but its buttons should still match.
 *
 * Keystatic ships a machine-translated nl-NL locale ("Redden" for save,
 * "Helder" for clear) and some buttons that are hardcoded in English.
 * This replaces the strings an editor actually sees. It never fails the
 * install: a string that is no longer found (after a Keystatic upgrade)
 * only prints a warning.
 */

import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve(import.meta.dirname, "../node_modules/@keystatic/core/dist");
const CONFIG = path.resolve(import.meta.dirname, "../../lichtval.config.json");

let language = "en";
try {
  language = JSON.parse(fs.readFileSync(CONFIG, "utf8")).language || "en";
} catch {
  // No site config next to the admin (e.g. a partial checkout): keep English.
}
if (language !== "nl") process.exit(0);

const REPLACEMENTS = [
  // nl-NL locale
  ["\"save\": `Redden`", "\"save\": `Opslaan`"],
  ["\"clear\": `Helder`", "\"clear\": `Wissen`"],
  ["\"edit\": `Bewerking`", "\"edit\": `Bewerken`"],
  ["\"create\": `Creëren`", "\"create\": `Aanmaken`"],
  ["\"collection\": `Verzameling`", "\"collection\": `Collectie`"],
  ["\"singleton\": `eenling`", "\"singleton\": `Pagina`"],
  ["\"singletons\": `Eenlingen`", "\"singletons\": `Pagina's`"],
  ["\"deleteBranch\": `Filiaal verwijderen`", "\"deleteBranch\": `Branch verwijderen`"],
  ["\"pullRequests\": `Trek verzoeken`", "\"pullRequests\": `Pull requests`"],
  // Hardcoded English buttons and tooltips
  ['isCreating ? "Create" : "Save"', 'isCreating ? "Aanmaken" : "Opslaan"'],
  ['children: "Regenerate"', 'children: "Opnieuw maken"'],
  ['children: "Choose file"', 'children: "Kies bestand"'],
  ['children: "Remove"', 'children: "Verwijderen"'],
  ['label: "Preview"', 'label: "Bekijk op de site"'],
  ['children: "Unsaved"', 'children: "Niet opgeslagen"'],
  ['children: "Changed"', 'children: "Gewijzigd"'],
  ['children: "Empty list"', 'children: "Nog leeg"'],
  ['children: "Add the first item to see it here."', 'children: "Klik op Toevoegen om er een toe te voegen."'],
  ['label: "Reset changes"', 'label: "Wijzigingen ongedaan maken"'],
  ['label: "Reset"', 'label: "Ongedaan maken"'],
  ['label: "Copy entry"', 'label: "Kopiëren"'],
  ['label: "Paste entry"', 'label: "Plakken"'],
];

if (!fs.existsSync(DIST)) {
  console.warn("keystatic-nl: @keystatic/core not installed, skipping");
  process.exit(0);
}

const files = fs
  .readdirSync(DIST)
  .filter((f) => f.endsWith(".js"))
  .map((f) => path.join(DIST, f));
const contents = new Map(files.map((f) => [f, fs.readFileSync(f, "utf8")]));

for (const [from, to] of REPLACEMENTS) {
  let found = false;
  for (const [file, text] of contents) {
    if (text.includes(from)) {
      contents.set(file, text.replaceAll(from, to));
      found = true;
    } else if (text.includes(to)) {
      found = true; // already applied
    }
  }
  if (!found) console.warn(`keystatic-nl: not found, skipped: ${from}`);
}

for (const [file, text] of contents) fs.writeFileSync(file, text);
console.log("keystatic-nl: Dutch interface strings applied");
