import type { CountryLibrary } from "../types.js";
import { find } from "../methods/find.js";
import { list } from "../methods/list.js";
import { exclusions } from "./normalize.js";

export function createCountry(hidden = new Set<string>()): CountryLibrary {
  return {
    find,
    list: () => list(hidden),
    configure({ reject = [] }) {
      return createCountry(new Set([...hidden, ...exclusions(reject)]));
    }
  };
}
