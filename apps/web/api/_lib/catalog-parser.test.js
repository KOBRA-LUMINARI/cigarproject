import test from "node:test";
import assert from "node:assert/strict";
import { parsePortugueseDate, parseSourceDocument, parseAdditives, parseRegulationHtml, parseProducts, diffCatalogRecords } from "./catalog-parser.js";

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

test("reads ANVISA page modification dates", () => {
  assert.equal(parsePortugueseDate("Modificado em 04/02/2025 16:57"), "2025-02-04");
});

test("parses the additive regulation page as contextual evidence, not as a list of allowed substances", async () => {
  const html = Buffer.from([
    "<h1>Regulamentação</h1>",
    "<p>Modificado em 04/02/2025 16:57</p>",
    "<p>A Resolução RDC nº 14/2012 da Anvisa proibiu o uso da maioria dos aditivos em todos os produtos derivados do tabaco.</p>",
    "<p>A IN 06/2013 definiu que 121 substâncias poderiam ser utilizadas durante o prazo de 12 meses, em caráter excepcional.</p>",
    "<p>O julgamento do STF não teve efeito vinculante e existem decisões judiciais em instâncias inferiores.</p>"
  ].join(" "), "utf8");
  const parsed = await parseSourceDocument("regulation_context", html, "anvisa_additive_regulation", null);
  assert.equal(parsed.sourceUpdatedAt, "2025-02-04");
  assert.equal(parsed.records.length, 1);
  assert.equal(parsed.records[0].recordType, "regulatory_context");
  assert.match(parsed.records[0].excerpt, /121 substâncias/);
});

test("preserves consecutive additive entries merged into one PDF text line", () => {
  const records = parseAdditives([
    "951. PULEGONA 89-82-7 952. RESINA ALQUÍDICA DE LINHAÇA 68309-48-8 953. RESINA ALQUÍDICA DE SOJA 67700-81-6"
  ]);
  assert.deepEqual(records.map(record => record.sequence), [951, 952, 953]);
  assert.equal(records.length, 3);
});

test("preserves distinct official additive rows even when CAS numbers repeat", () => {
  const records = parseAdditives([
    "1. SUBSTÂNCIA ALFA 123-45-6",
    "2. SUBSTÂNCIA BETA 123-45-6"
  ]);
  assert.equal(records.length, 2);
  assert.notEqual(records[0].recordKey, records[1].recordKey);
});

test("reconstructs additive names split around their CAS number in PDF text", () => {
  const records = parseAdditives([
    "951. PULEGONA 89-82-7",
    "RESINA ALQUÍDICA DE ÓLEO DE LINHAÇA-ÁCIDO ISOFTÁLICO-PENTAERITRITOL-TRIMETILO PROPANO",
    "952. 68309-48-8",
    "(ALQUÍDO DE LINHAÇA)",
    "RESINA ALQUÍDICA DE ÓLEO DE LINHAÇA-ÁCIDO ISOFTÁLICO-TRIMETILO PROPANO (ALQUÍDO DE",
    "953. 67700-81-6",
    "LINHAÇA)",
    "954. RESINA ALQUÍDICA DE ÓLEO DE LINHAÇA-ÓLEO DE SOJA-ÁCIDO ISOFTÁLICO-TRIMETILO PROPANO 63148-69-6"
  ]);
  assert.deepEqual(records.map(record => record.sequence), [951, 952, 953, 954]);
  assert.match(records[1].name, /RESINA ALQUÍDICA DE ÓLEO DE LINHAÇA/);
  assert.match(records[2].name, /RESINA ALQUÍDICA DE ÓLEO DE LINHAÇA/);
  assert.equal(records[1].casNumber, "68309-48-8");
  assert.equal(records[2].casNumber, "67700-81-6");
});

test("parses RDC 896 Annex I tables across the three regulatory sections", () => {
  const html = [
    "<h2>ANEXO I</h2>",
    "<p>PARÂMETROS E COMPOSTOS PRESENTES NAS CORRENTES PRIMÁRIAS, SECUNDÁRIA E NO TABACO TOTAL</p>",
    "<h3>I - Parâmetros e Compostos Presentes na Corrente Primária¹</h3>",
    "<table><tr><th>Compostos</th><th>Unidade</th></tr><tr><td><p>1. Alcatrão&sup2; , &sup3;</p></td><td><p>mg/unidade</p></td></tr></table>",
    "<h3>II - Compostos Presentes na Corrente Secundária¹</h3>",
    "<table><tr><td>1. Nicotina²</td><td>mg/unidade</td></tr></table>",
    "<h3>III - Parâmetro e Compostos Presentes no Tabaco Total¹</h3>",
    "<table><tr><td>1. Vanilina</td><td>ug/g de tabaco</td></tr></table>",
    "<h2>ANEXO II</h2>"
  ].join("");
  const records = parseRegulationHtml(html);
  assert.equal(records.length, 3);
  assert.deepEqual(records.map(record => record.section), ["Corrente primária", "Corrente secundária", "Tabaco total"]);
  assert.equal(records[0].name, "Alcatrão");
});

test("normalizes registered product names, types, packaging and process numbers", () => {
  const records = parseProducts([
    "1. BRIX SPECIAL TABACO BLEND LTDA",
    "CNPJ: 12.345.678/0001-90",
    "1. GRIFFE BLUE (cigarro com filtro) - embalagens primárias maço e box.",
    "25351.125913/2022-01"
  ], "anvisa_cigarettes");
  assert.equal(records.length, 1);
  assert.equal(records[0].name, "GRIFFE BLUE");
  assert.equal(records[0].productType, "Cigarro com filtro");
  assert.equal(records[0].processNumber, "25351.125913/2022-01");
  assert.equal(records[0].manufacturer, "BRIX SPECIAL TABACO BLEND LTDA");
});
