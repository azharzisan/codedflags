import type { CountryList } from "../types.js";
import { exclusions } from "../core/normalize.js";
import { countries, copy } from "./find.js";

export function list(hidden: ReadonlySet<string>): CountryList {
  const rows = countries.filter(row => !hidden.has(row.code)).map(copy);
  return Object.defineProperty(rows, "reject", {
    value(codes: readonly string[]) {
      const excluded = exclusions(codes);
      return rows.filter(row => !excluded.has(row.code));
    }
  }) as CountryList;
}
