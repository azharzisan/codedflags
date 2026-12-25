import type { Country, CountryList } from "../types.js";
import type { ListConfig } from "../core/config.js";
import { exclusions } from "../core/normalize.js";
import { countries, copy } from "./find.js";

const alphabetical = new Intl.Collator("en", { sensitivity: "base" });
const numeric = new Intl.Collator("en", { numeric: true });

export function list(config: ListConfig): CountryList {
  const { only, hidden, prioritize, sortBy, sortOrder } = config;
  let rows = countries.filter(row => (!only || only.has(row.code)) && !hidden.has(row.code)).map(copy);

  if (sortBy || sortOrder) {
    const field = sortBy ?? "name";
    const collator = field === "callingCode" ? numeric : alphabetical;
    rows.sort((a, b) => {
      const left = a[field];
      const right = b[field];
      if (!left || !right) return Number(!left) - Number(!right);
      return sortOrder === "desc" ? collator.compare(right, left) : collator.compare(left, right);
    });
  }

  if (prioritize?.size) {
    const eligible = new Map(rows.map(row => [row.code, row]));
    const pinned: Country[] = [];
    for (const code of prioritize) {
      const row = eligible.get(code);
      if (row) {
        pinned.push(row);
        eligible.delete(code);
      }
    }
    rows = [...pinned, ...eligible.values()];
  }

  return Object.defineProperty(rows, "reject", {
    value(codes: readonly string[]) {
      const excluded = exclusions(codes);
      return rows.filter(row => !excluded.has(row.code));
    }
  }) as CountryList;
}
