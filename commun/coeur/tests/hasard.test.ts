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

test("mêmes tirages que l'ancienne version avec Math.imul", () => {
  let etat = 12345;
  const ancien = () => {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const h = creerHasard(12345);
  for (let i = 0; i < 100000; i++) assert.equal(tirer(h), ancien());
});
