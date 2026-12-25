import type { CountryConfig, CountrySortKey, CountrySortOrder } from "../types.js";
import { exclusions, normalize } from "./normalize.js";

export interface ListConfig {
  hidden: ReadonlySet<string>;
  only?: ReadonlySet<string>;
  prioritize?: ReadonlySet<string>;
  sortBy?: CountrySortKey;
  sortOrder?: CountrySortOrder;
}

const sortKeys: readonly CountrySortKey[] = ["name", "code", "code3", "callingCode", "currency"];

function codeSet(option: "only" | "prioritize", codes: readonly string[]): Set<string> {
  if (!Array.isArray(codes)) throw new TypeError(`${option} must be an array of strings`);
  const result = new Set<string>();
  for (const code of codes) {
    if (typeof code !== "string") throw new TypeError(`${option} must contain only strings`);
    result.add(normalize(code));
  }
  return result;
}

export function configureList(parent: ListConfig, options: CountryConfig): ListConfig {
  const { only, prioritize, sortBy, sortOrder, reject = [] } = options;
  if (sortBy !== undefined && !sortKeys.includes(sortBy)) {
    throw new TypeError(`sortBy must be one of ${sortKeys.join(", ")}`);
  }
  if (sortOrder !== undefined && sortOrder !== "asc" && sortOrder !== "desc") {
    throw new TypeError("sortOrder must be asc or desc");
  }
  return {
    hidden: new Set([...parent.hidden, ...exclusions(reject)]),
    only: only === undefined ? parent.only : codeSet("only", only),
    prioritize: prioritize === undefined ? parent.prioritize : codeSet("prioritize", prioritize),
    sortBy: sortBy ?? parent.sortBy,
    sortOrder: sortOrder ?? parent.sortOrder
  };
}
