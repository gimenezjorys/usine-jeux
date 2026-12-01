import { test } from "node:test";
import assert from "node:assert/strict";
import { creerHorloge, avancer } from "../index.ts";

test("le temps avance, s'accélère et s'arrête en pause", () => {
  const h = creerHorloge();
  assert.equal(avancer(h, 2), 2);
  h.vitesse = 60;
  assert.equal(avancer(h, 1), 60);
  h.enPause = true;
  assert.equal(avancer(h, 5), 0);
  assert.equal(h.secondes, 62);
});
