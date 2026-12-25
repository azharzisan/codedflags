import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, mkdtempSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

test("packed library supports Node, TypeScript and a React/Vite production build", () => {
  const dir = mkdtempSync(join(tmpdir(), "codedflags-consumer-"));
  const npm = process.env.npm_execpath;
  assert.ok(npm, "Run this test through npm test");
  function run(args: string[], cwd = dir) {
    return execFileSync(process.execPath, args, { cwd, encoding: "utf8", stdio: "pipe" });
  }
  try {
    run([npm, "pack", "--pack-destination", dir], process.cwd());
    const [archive] = readdirSync(dir);
    assert.ok(archive.endsWith(".tgz"));
    const tarball = "./" + archive;
    writeFileSync(join(dir, "package.json"), JSON.stringify({
      private: true, type: "module", dependencies: { codedflags: tarball,
        react: "19.3.1", "react-dom": "19.3.1" }
    }));
    run([npm, "install", "--offline", "--ignore-scripts", "--no-audit"]);
    const probe = 'import { country } from "codedflags"; const rows = country.configure({ only: ["IE", "GB"], sortBy: "code3", prioritize: ["IE"] }).list(); if (rows[0]?.code !== "IE" || rows.length !== 2) throw Error("configuration failed");';
    writeFileSync(join(dir, "probe.ts"), probe);
    run(["probe.ts"]);
    run([resolve("node_modules/typescript/bin/tsc"), "--strict", "--noEmit", "--module", "NodeNext", "probe.ts"]);
    writeFileSync(join(dir, "index.html"), '<div id="root"></div><script type="module" src="/app.jsx"></script>');
    writeFileSync(join(dir, "app.jsx"), `import React from "react";
import { createRoot } from "react-dom/client";
import { country } from "codedflags";
createRoot(document.querySelector("#root")).render(<select>{country.list().map(row =>
  <option key={row.code}>{row.name}</option>)}</select>);`);
    run([resolve("node_modules/vite/bin/vite.js"), "build"]);
    assert.ok(existsSync(join(dir, "dist/index.html")));
    assert.ok(existsSync(join(dir, "node_modules/codedflags/notices/DATA-SOURCES.txt")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
