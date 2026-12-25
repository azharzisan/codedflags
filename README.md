# CodedFlags

Simple country data for JavaScript, TypeScript and React applications.

Find a country by its two-letter code, access its basic details or create a country list for a dropdown. CodedFlags is designed for React and other JavaScript projects and uses bundled data, so lookups don't require an API request.

## Installation

```bash
npm install codedflags
```

## Quick start

```js
import { country } from "codedflags";

const ireland = country.find("IE");

if (ireland) {
  console.log(ireland.name);        // "Ireland"
  console.log(ireland.code);        // "IE"
  console.log(ireland.code3);       // "IRL"
  console.log(ireland.callingCode); // "+353"
  console.log(ireland.currency);    // "EUR"
  console.log(ireland.languages);   // Array of language names
}
```

## Country details

A country record contains:

| Property | Type | Description |
| --- | --- | --- |
| `name` | `string` | Country or territory name. |
| `code` | `string` | Two-letter country code, such as `IE`. |
| `code3` | `string` | Three-letter country code, such as `IRL`. |
| `callingCode` | `string \| null` | International calling code, such as `+353`, when available. |
| `currency` | `string \| null` | Currency code, such as `EUR`, when available. |
| `languages` | `string[] \| null` | Language names when available. |

A `null` field means data isn't available in the dataset; it doesn't necessarily mean no such value exists.

## API

### `country.find(code)`

Find a country using its two-letter code. The planned lookup is case-insensitive and returns `null` if there is no match.

```js
const bangladesh = country.find("BD");
const sameCountry = country.find("bd");
const unknown = country.find("XX"); // null

if (bangladesh) {
  console.log(bangladesh.name);
}
```

### `country.list()`

Get the list of countries and territories. Use it to build a dropdown or work with country data in your application.

```js
const countries = country.list();
const names = countries.map((item) => item.name);
```

### `country.list().reject(codes)`

Exclude countries from a particular list using their two-letter codes:

```js
const availableCountries = country.list().reject(["IE", "US"]);
```

This applies to the returned list. A separate call to `country.list()` uses its own list.

### `country.configure(options)`

Create a configured instance that you can share between files in your application:

```js
// countries.js
import { country } from "codedflags";

export const countries = country.configure({
  reject: ["IE", "US"],
});
```

```js
// another-file.js
import { countries } from "./countries.js";

const availableCountries = countries.list();
```

This configuration belongs to the exported instance. The effect of configured exclusions on `find()` is still to be decided; check the final release documentation before relying on that behavior.

## React example

```jsx
import { country } from "codedflags";

const countries = country.list().reject(["IE", "US"]);

export function CountrySelect() {
  return (
    <label>
      Country
      <select name="country" defaultValue="">
        <option value="" disabled>
          Select a country
        </option>
        {countries.map((item) => (
          <option key={item.code} value={item.code}>
            {item.name}
          </option>
        ))}
      </select>
    </label>
  );
}
```

## Data and limitations

The current starter dataset includes country and territory entries based on ISO 3166-1 codes. Its names and codes come from the [iso-codes project](https://salsa.debian.org/iso-codes-team/iso-codes); calling codes, currencies and languages are derived from [Annexare Countries](https://github.com/annexare/Countries). See `DATA-SOURCES.txt` for attribution and licence notices.

- Calling codes may be shared by multiple countries or territories. They aren't unique country identifiers.
- When the source lists multiple calling codes or currencies, the current dataset stores only the first. It may not cover every valid option.
- Language lists depend on the source's coverage and aren't a complete list of every language spoken in a country.
- Some fields may be `null`. The dataset needs review and updates over time.
- Flag images and SVGs are not included in the MVP.

## The Project

This project CodedFlags is my personal project to simplify country data finding and there may be issues and bugs. The library is safe to use so don't worry and feel free to try it and if you find any issue, let me now through my email.

## Contributing

Data corrections and improvements are welcome. When suggesting a data change, include a reliable source and describe the affected country codes. Before submitting implementation changes, run the checks documented by the project once its build and test scripts have been established.

## Licence

The project is on MIT licence. Third-party dataset licences and notices are documented separately in `DATA-SOURCES.txt` and `notices` folder and must be retained as required when redistributing data.
