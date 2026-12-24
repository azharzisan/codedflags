import assert from "node:assert/strict";
import test from "node:test";
import { country } from "codedflags";
import { validateData } from "../scripts/validate-data.ts";

test("lookup normalizes codes and isolates returned records", () => {
  const ie = country.find(" ie ")!;
  assert.equal(ie.code3, "IRL");
  assert.equal(ie.callingCode, "+353");
  ie.languages!.length = 0;
  assert.ok(country.find("IE")!.languages!.includes("Irish"));
  for (const code of ["", "IRL", "XX", null, 12]) assert.equal(country.find(code as string), null);
});

test("list supports arrays, iteration, mapping and independent rejection", () => {
  const all = country.list();
  assert.ok(Array.isArray(all));
  assert.deepEqual([...all].map(row => row.name), all.map(row => row.name));
  assert.deepEqual(all.reject([]), [...all]);
  assert.equal(all.reject([" ie ", "IE", "?"]).length, all.length - 1);
  assert.ok(all.some(row => row.code === "IE"));
  assert.equal(Object.keys(all).includes("reject"), false);
  assert.throws(() => all.reject(null as never), TypeError);
});

test("configured lists inherit exclusions while lookups stay available", () => {
  const codes = ["ie"];
  const first = country.configure({ reject: codes });
  codes.pop();
  const second = first.configure({ reject: ["us"] });
  assert.equal(second.list().some(row => ["US", "IE"].includes(row.code)), false);
  assert.ok(first.list().some(row => row.code === "US"));
  assert.equal(first.find("IE")?.name, "Ireland");
  assert.ok(country.list().some(row => row.code === "IE"));
});

test("schema validation rejects duplicate identifiers and malformed fields", () => {
  const rows = country.list();
  validateData(rows);
  assert.equal(rows.length, 249);
  assert.equal(country.find("AQ")?.currency, null);
  assert.equal(country.find("CA")?.callingCode, country.find("US")?.callingCode);
  assert.equal(country.find("BS")?.currency, "BSD");
  for (const patch of [{ code: rows[1].code }, { code3: rows[1].code3 }, { languages: [] }, { currency: "bad" }, { callingCode: 1 }]) {
    assert.throws(() => validateData([{ ...rows[0], ...patch }, rows[1]]));
  }
});
