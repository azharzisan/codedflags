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

export interface CountryConfig {
  reject?: readonly string[];
}

export interface CountryLibrary {
  find(code: string): Country | null;
  list(): CountryList;
  configure(config: CountryConfig): CountryLibrary;
}
