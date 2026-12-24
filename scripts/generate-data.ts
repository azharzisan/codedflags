import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { hash } from "node:crypto";
import { createRequire } from "node:module";
import type { Countries } from "world-countries";
import { validateData } from "./validate-data.ts";

const starter: unknown = JSON.parse(readFileSync(new URL("../countries.json", import.meta.url), "utf8"));
validateData(starter);
if (hash("sha256", JSON.stringify(starter)) !== "81110aac2e1bd5c1eb0174a1042517f4c2921eb580d1562cde12b0465858552e") {
  throw Error("Starter snapshot changed. Review the data diff before updating its pin.");
}
const upstream: Countries = createRequire(import.meta.url)("world-countries");
const byCode = new Map(upstream.map(row => [row.cca2, row]));
if (byCode.size !== upstream.length) throw Error("Ambiguous upstream alpha-2 identifiers");

const rows = starter.map(row => {
  const match = byCode.get(row.code);
  if (!match || match.cca3 !== row.code3) throw Error(`Identifier mismatch: ${row.code}`);
  const prefixes = match.idd.suffixes.map(suffix => match.idd.root + suffix);
  const currencies = Object.keys(match.currencies);
  const languages = Object.values(match.languages);
  if (prefixes.length !== 1 || prefixes[0] !== row.callingCode ||
      currencies.length !== 1 || currencies[0] !== row.currency) {
    console.warn(`${row.code}: retained snapshot prefix ${row.callingCode} and currency ${row.currency}; upstream lists ${prefixes.length} prefixes and [${currencies.join(", ")}]`);
  }
  return { ...row, languages: languages.length ? languages : null };
});
validateData(rows);
for (const field of ["currency", "callingCode", "languages"] as const) {
  console.log(`Missing ${field}: ${rows.filter(row => row[field] === null).map(row => row.code).join(", ") || "none"}`);
}
const directory = new URL("../src/data/", import.meta.url);
const target = new URL("countries.json", directory);
const output = JSON.stringify(rows, null, 2) + "\n";
if (process.argv.includes("--write")) {
  mkdirSync(directory, { recursive: true });
  writeFileSync(target, output);
} else if (readFileSync(target, "utf8").replaceAll("\r\n", "\n") !== output) {
  throw Error("Bundled data differs. Run npm run generate and review the changes.");
}
console.log(`Validated ${rows.length} countries and territories.`);
