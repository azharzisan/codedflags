# CodedFlags

An offline ESM library for looking up countries and territories by two-letter code. The bundled snapshot covers 249 entries. See [data sources and limitations](DATA-SOURCES.txt) for coverage and attribution.

## Install locally

Use Node.js 24 or later. Run `npm ci`, `npm run build`, then `npm pack` in this repository. In a consumer project run `npm install /path/to/codedflags-0.1.0.tgz`. The package includes TypeScript declarations and has zero runtime dependencies.

## Use

```js
import { country } from "codedflags";

country.find("ie")?.callingCode; // "+353"
country.list().reject(["US", "CA"]);
export const selectable = country.configure({ reject: ["IE"] });
```

Lookups trim whitespace and ignore case. Unknown codes and invalid inputs return `null`. Configured exclusions apply to lists. `selectable.find("IE")` still returns Ireland. Further configuration adds exclusions to a new instance. Each list and lookup returns fresh records. `reject` takes an array and returns a filtered array. Unrecognized entries have no effect.

### React dropdown

```jsx
import { country } from "codedflags";

export function CountrySelect() {
  return <select aria-label="Country">{country.list().map(({ code, name }) =>
    <option key={code} value={code}>{name}</option>
  )}</select>;
}
```

## Develop

- `npm run generate` regenerates `src/data/countries.json` from pinned local inputs. Review the diff and reported discrepancies.
- `npm run validate` checks the schema, source identifiers, missing values and generated file.
- `npm run build` emits JavaScript, bundled JSON and declarations in `dist/`.
- `npm test` validates data, checks types, builds and runs the Node test suite.

Each record has `name`, `code`, `code3`, `callingCode`, `currency` and `languages`. Unknown details use `null`. Calling prefixes and currencies each represent one snapshot selection.
