// El worker de estado (modules/memory/status-worker.js) no debe marcar FAILED una memoria o glosario
// recien creado al que DAAIT aun responde 404: la fila se crea ANTES de que termine la subida a DAAIT.
// Caso real (2026-12-18, ai4cpecat): "Mobile_French_fr-FR" quedo FAILED a los 2 s de crearse y DAAIT
// la indexo bien (41.696 TUs); una subida de Temu murio igual.
// node --test "tests/**/*.test.mjs"
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MISSING_IN_DAAIT_GRACE_MS,
  isMissingInDaaitFinal,
} from "../../modules/memory/status.js";

const NOW = Date.parse("2026-12-18T12:33:00Z");

test("recien creada (2 s, 10 min, 59 min): un 404 NO la marca FAILED", () => {
  for (const ageMs of [2_000, 10 * 60_000, MISSING_IN_DAAIT_GRACE_MS - 1]) {
    assert.equal(isMissingInDaaitFinal(new Date(NOW - ageMs), NOW), false, `edad ${ageMs} ms`);
  }
});

test("pasado el plazo de gracia, un 404 SI es FAILED", () => {
  assert.equal(isMissingInDaaitFinal(new Date(NOW - MISSING_IN_DAAIT_GRACE_MS), NOW), true);
  assert.equal(isMissingInDaaitFinal(new Date(NOW - 16 * 86_400_000), NOW), true);
});

test("plazo de gracia de una hora", () => {
  assert.equal(MISSING_IN_DAAIT_GRACE_MS, 60 * 60 * 1000);
});

test("createdAt como cadena (MySQL/JSON) tambien vale", () => {
  assert.equal(isMissingInDaaitFinal("2026-12-18T12:32:58.000Z", NOW), false);
  assert.equal(isMissingInDaaitFinal("2026-12-02T09:51:58.656Z", NOW), true);
});

test("sin createdAt valido se trata como antigua (comportamiento de antes: FAILED)", () => {
  for (const v of [undefined, null, "", "no-es-fecha"]) {
    assert.equal(isMissingInDaaitFinal(v, NOW), true, String(v));
  }
});

test("una fecha en el futuro (relojes desfasados) cuenta como recien creada", () => {
  assert.equal(isMissingInDaaitFinal(new Date(NOW + 5_000), NOW), false);
});
