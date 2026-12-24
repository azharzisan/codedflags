export function normalize(code: unknown): string {
  return typeof code === "string" && /^[a-z]{2}$/i.test(code.trim())
    ? code.trim().toUpperCase()
    : "";
}

export function exclusions(codes: readonly string[]): Set<string> {
  if (!Array.isArray(codes)) throw new TypeError("Expected an array of country codes");
  return new Set(codes.map(normalize));
}
