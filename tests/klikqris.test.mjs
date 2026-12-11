import test from "node:test";
import assert from "node:assert/strict";
import { parseIdr } from "../functions/_lib/klikqris.js";

test("parseIdr accepts whole-Rupiah integer numbers and digit strings", () => {
  assert.equal(parseIdr(0), 0);
  assert.equal(parseIdr(5000), 5000);
  assert.equal(parseIdr("5000"), 5000);
  assert.equal(parseIdr(" 0005000 "), 5000);
  assert.equal(parseIdr("5000.00"), 5000);
});

test("parseIdr rejects fractional, negative, unsafe, and non-numeric amounts", () => {
  for (const value of [
    5000.5, "5000.5", "5000.50", -1, "-1", "1e3", "Rp5000",
    "", " ", NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, true, null, {}, []
  ]) {
    assert.equal(parseIdr(value), null, String(value));
  }
});
