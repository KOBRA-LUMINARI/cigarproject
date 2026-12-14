import test from "node:test";
import assert from "node:assert/strict";
import { parsePortugueseDate, diffCatalogRecords } from "./catalog-parser.js";

test("reads numeric ANVISA publication dates", () => {
  assert.equal(parsePortugueseDate("RELAÇÃO DE ADITIVOS (ATUALIZADA EM 19/10/2026)"), "2026-10-19");
});

test("reads long Portuguese ANVISA publication dates", () => {
  assert.equal(parsePortugueseDate("ATUALIZADA EM 07 DE DEZEMBRO DE 2026"), "2026-12-07");
});

test("falls back to the known source date when no date is present", () => {
  assert.equal(parsePortugueseDate("Documento oficial", "2024-08-27"), "2024-08-27");
});

test("computes added, removed, changed and unchanged catalogue records", () => {
  const before = [
    { recordKey: "a", name: "Antigo", unit: "mg" },
    { recordKey: "b", name: "Igual" },
    { recordKey: "c", name: "Removido" }
  ];
  const after = [
    { recordKey: "a", name: "Atualizado", unit: "mg" },
    { recordKey: "b", name: "Igual" },
    { recordKey: "d", name: "Novo" }
  ];
  const diff = diffCatalogRecords(before, after);
  assert.deepEqual(
    { added: diff.added, removed: diff.removed, changed: diff.changed, unchanged: diff.unchanged },
    { added: 1, removed: 1, changed: 1, unchanged: 1 }
  );
});
