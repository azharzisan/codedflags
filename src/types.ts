export interface Country {
  name: string;
  code: string;
  code3: string;
  callingCode: string | null;
  currency: string | null;
  languages: string[] | null;
}

export interface CountryList extends Array<Country> {
  reject(codes: readonly string[]): Country[];
}

export type CountrySortKey = "name" | "code" | "code3" | "callingCode" | "currency";
export type CountrySortOrder = "asc" | "desc";

export interface CountryConfig {
  only?: readonly string[];
  prioritize?: readonly string[];
  sortBy?: CountrySortKey;
  sortOrder?: CountrySortOrder;
  reject?: readonly string[];
}

export interface CountryLibrary {
  find(code: string): Country | null;
  list(): CountryList;
  configure(config: CountryConfig): CountryLibrary;
}
