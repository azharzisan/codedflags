import type { CountryLibrary } from "../types.js";
import { find } from "../methods/find.js";
import { list } from "../methods/list.js";
import { configureList, type ListConfig } from "./config.js";

export function createCountry(config: ListConfig = { hidden: new Set() }): CountryLibrary {
  return {
    find,
    list: () => list(config),
    configure: options => createCountry(configureList(config, options))
  };
}
