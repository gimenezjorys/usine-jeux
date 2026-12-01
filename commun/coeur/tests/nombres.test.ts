import { test } from "node:test";
import assert from "node:assert/strict";
import { plancher, puissance, estFini, minimum, maximum } from "../index.ts";

test("plancher fait comme Math.floor", () => {
  for (const x of [0, 1, 2.5, 2.999, -0.5, -2, -2.5, 1e9 + 0.7, -1e9 - 0.7]) assert.equal(plancher(x), Math.floor(x));
});

test("puissance", () => {
  assert.equal(puissance(2, 10), 1024);
  assert.equal(puissance(1.15, 0), 1);
  assert.ok(Math.abs(puissance(1.15, 7) - 1.15 ** 7) < 1e-9);
});

test("estFini écarte NaN, l'infini, l'absent et ce qui n'est pas un nombre", () => {
  assert.ok(estFini(0) && estFini(-3.5) && estFini(1e300));
  for (const x of [NaN, Infinity, -Infinity, undefined, JSON.parse("null"), "5", true]) {
    assert.equal(estFini(x as number), false, String(x));
  }
});

test("minimum et maximum", () => {
  assert.equal(minimum(2, 3), 2);
  assert.equal(maximum(2, 3), 3);
});
