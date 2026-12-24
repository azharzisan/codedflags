import type { Country } from "../src/types.ts";

export function validateData(input: unknown): asserts input is Country[] {
  if (!Array.isArray(input) || !input.length) throw Error("Expected country records");
  const alpha2 = new Set<string>();
  const alpha3 = new Set<string>();
  for (const [index, row] of input.entries()) {
    if (!row || typeof row.name !== "string" || !row.name.trim() ||
        typeof row.code !== "string" || !/^[A-Z]{2}$/.test(row.code) ||
        typeof row.code3 !== "string" || !/^[A-Z]{3}$/.test(row.code3) ||
        !(row.currency === null || typeof row.currency === "string" && /^[A-Z]{3}$/.test(row.currency)) ||
        !(row.callingCode === null || typeof row.callingCode === "string" && /^\+[1-9]\d*$/.test(row.callingCode)) ||
        !(row.languages === null || Array.isArray(row.languages) && row.languages.length &&
          row.languages.every((name: unknown) => typeof name === "string" && name.trim()))) {
      throw Error(`Invalid country at index ${index}`);
    }
    if (alpha2.has(row.code) || alpha3.has(row.code3)) throw Error(`Duplicate identifier for ${row.code}`);
    alpha2.add(row.code);
    alpha3.add(row.code3);
  }
}
