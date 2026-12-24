import type { Country } from "../types.js";
import { normalize } from "../core/normalize.js";
import records from "../data/countries.json" with { type: "json" };

export const countries: readonly Country[] = records;
const byCode = new Map(countries.map(country => [country.code, country]));

export function copy(country: Country): Country {
  return { ...country, languages: country.languages?.slice() ?? null };
}

export function find(code: string): Country | null {
  const match = byCode.get(normalize(code));
  return match ? copy(match) : null;
}
