import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { Script } from "node:vm";

test("the browser application bundle parses as a classic script", async () => {
  const source = await readFile(new URL("../assets/app.js", import.meta.url), "utf8");
  assert.ok(source.length > 0);
  assert.doesNotThrow(() => new Script(source, { filename: "assets/app.js" }));
});
