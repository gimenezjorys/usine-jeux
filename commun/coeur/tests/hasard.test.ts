import { test } from "node:test";
import assert from "node:assert/strict";
import { creerHasard, tirer, entre } from "../index.ts";

test("même graine, même suite", () => {
  const a = creerHasard(42);
  const b = creerHasard(42);
  for (let i = 0; i < 100; i++) assert.equal(tirer(a), tirer(b));
});

test("entre reste dans ses bornes", () => {
  const h = creerHasard(7);
  for (let i = 0; i < 1000; i++) {
    const n = entre(h, 3, 5);
    assert.ok(n >= 3 && n <= 5 && Number.isInteger(n));
  }
});
