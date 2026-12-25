import assert from "node:assert/strict";
import test from "node:test";
import { country, type CountryConfig, type CountrySortKey } from "codedflags";

const codes = (options: CountryConfig) => country.configure(options).list().map(row => row.code);

test("only filters in dataset order and reject takes precedence", () => {
  assert.deepEqual(codes({ only: ["GB", " ie ", "IE", "XX"] }), ["IE", "GB"]);
  assert.deepEqual(codes({ only: ["IE", "GB"], reject: ["IE"] }), ["GB"]);
  assert.deepEqual(codes({ only: [] }), []);
  assert.deepEqual(codes({ only: ["XX"] }), []);
  assert.deepEqual(codes({ only: undefined, prioritize: [] }), country.list().map(row => row.code));
});

test("sort keys use English collation, numeric calling codes and stable ties", () => {
  const only = ["IE", "GB", "CA", "US", "DE", "FR"];
  const expected: Record<CountrySortKey, string[]> = {
    name: ["CA", "FR", "DE", "IE", "GB", "US"],
    code: ["CA", "DE", "FR", "GB", "IE", "US"],
    code3: ["CA", "DE", "FR", "GB", "IE", "US"],
    callingCode: ["CA", "US", "FR", "GB", "DE", "IE"],
    currency: ["CA", "FR", "DE", "IE", "GB", "US"]
  };
  for (const key of Object.keys(expected) as CountrySortKey[]) {
    assert.deepEqual(codes({ only, sortBy: key }), expected[key]);
  }
  assert.deepEqual(codes({ only, sortOrder: "desc" }), expected.name.slice().reverse());
  assert.deepEqual(codes({ only, sortBy: "code", sortOrder: "desc" }), expected.code.slice().reverse());
  assert.deepEqual(codes({ only, sortBy: "callingCode", sortOrder: "desc" }), ["IE", "DE", "GB", "FR", "CA", "US"]);
  for (const sortOrder of ["asc", "desc"] as const) {
    assert.equal(codes({ only: ["AQ", "IE", "GB"], sortBy: "currency", sortOrder }).at(-1), "AQ");
  }
});

test("priority pins eligible records once and preserves the remaining order", () => {
  const original = codes({});
  assert.deepEqual(codes({ prioritize: [" gb ", "GB", "XX"] }), ["GB", ...original.filter(code => code !== "GB")]);
  const options = { only: ["IE", "GB", "FR", "DE", "US"], reject: ["US"],
    prioritize: ["US", "GB", "CA", "IE"], sortBy: "name", sortOrder: "desc" } as const;
  const instance = country.configure(options);
  assert.deepEqual(codes(options), ["GB", "IE", "DE", "FR"]);
  assert.deepEqual(instance.list().reject(["IE"]).map(row => row.code), ["GB", "DE", "FR"]);
  assert.ok(instance.find("US"));
  assert.deepEqual(codes({}), original);
});

test("instances snapshot inputs and inherit omitted options", () => {
  const only = ["IE", "GB", "FR"];
  const prioritize = ["GB"];
  const parent = country.configure({ only, prioritize, sortBy: "name" });
  only.pop();
  prioritize.pop();
  const child = parent.configure({ prioritize: [], sortOrder: "desc" });
  assert.deepEqual(child.list().map(row => row.code), ["GB", "IE", "FR"]);
  parent.list().reverse();
  assert.deepEqual(parent.list().map(row => row.code), ["GB", "FR", "IE"]);
  assert.deepEqual(parent.configure({ only: ["CA"] }).list().map(row => row.code), ["CA"]);
});

test("invalid options identify the option at configuration time", () => {
  for (const key of ["only", "prioritize", "sortBy", "sortOrder"]) {
    for (const value of [null, 123, "invalid", [123]]) {
      assert.throws(() => country.configure({ [key]: value }), { name: "TypeError", message: new RegExp(key) });
    }
  }
  assert.throws(() => {
    // @ts-expect-error languages is not a sortable field
    country.configure({ sortBy: "languages" });
  }, TypeError);
  assert.throws(() => {
    // @ts-expect-error sortOrder accepts asc or desc
    country.configure({ sortOrder: "ascending" });
  }, TypeError);
});
