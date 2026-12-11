import test from "node:test";
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";

test("SQL migrations have unique, sequential four-digit versions", async () => {
  const directory = new URL("../migrations/", import.meta.url);
  const files = (await readdir(directory))
    .filter((name) => /^\d{4}_[a-z0-9_]+\.sql$/i.test(name))
    .sort();

  const versions = files.map((name) => Number(name.slice(0, 4)));
  assert.ok(files.length > 0, "at least one migration should exist");
  assert.equal(new Set(versions).size, versions.length, "migration version numbers must be unique");

  for (let index = 0; index < versions.length; index += 1) {
    assert.equal(
      versions[index],
      index + 1,
      `expected migration ${String(index + 1).padStart(4, "0")}, found ${files[index]}`
    );
  }
});
