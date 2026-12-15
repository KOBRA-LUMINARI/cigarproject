import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const MONTHS = {
  JANEIRO: "01", FEVEREIRO: "02", MARÇO: "03", MARCO: "03", ABRIL: "04",
  MAIO: "05", JUNHO: "06", JULHO: "07", AGOSTO: "08", SETEMBRO: "09",
  OUTUBRO: "10", NOVEMBRO: "11", DEZEMBRO: "12"
};
const PROCESS_RE = /\b\d{5}\.\d{4,6}\/\d{4}-\d{2}\b/;
const CAS_RE = /\b\d{2,7}-\d{2}-\d\b/;
const PRODUCT_TYPE_RE = /\(([^)]*(?:cigarro|charuto|cigarrilha|bidi|fumo|tabaco)[^)]*)\)/i;

export function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function parsePortugueseDate(text, fallback) {
  const upper = String(text).toLocaleUpperCase("pt-BR");
  const prefix = "(?:ATUALIZADA|MODIFICADO|MODIFICADA)\\s+EM\\s+";
  const numeric = upper.match(new RegExp(prefix + "(\\d{1,2})/(\\d{1,2})/(\\d{4})"));
  if (numeric) return numeric[3] + "-" + numeric[2].padStart(2, "0") + "-" + numeric[1].padStart(2, "0");
  const match = upper.match(new RegExp(prefix + "(\\d{1,2})\\s+DE\\s+([A-ZÇÃ]+)\\s+DE\\s+(\\d{4})"));
  if (!match) return fallback || null;
  const month = MONTHS[match[2]];
  if (!month) return fallback || null;
  return match[3] + "-" + month + "-" + String(match[1]).padStart(2, "0");
}

export async function extractPdfLines(bytes) {
  const canvas = await import("@napi-rs/canvas");
  globalThis.DOMMatrix ||= canvas.DOMMatrix;
  globalThis.ImageData ||= canvas.ImageData;
  globalThis.Path2D ||= canvas.Path2D;
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const require = createRequire(import.meta.url);
  const pdfjsEntry = require.resolve("pdfjs-dist/legacy/build/pdf.mjs");
  const workerCandidates = [
    join(dirname(fileURLToPath(import.meta.url)), "pdf.worker.mjs"),
    join(process.cwd(), "api/_lib/pdf.worker.mjs"),
    join(process.cwd(), "apps/web/api/_lib/pdf.worker.mjs"),
    join(dirname(pdfjsEntry), "pdf.worker.mjs")
  ];
  const workerPath = workerCandidates.find((candidate) => existsSync(candidate));
  if (!workerPath) throw new Error("O worker do PDF.js não foi incluído no pacote serverless.");
  const workerUrl = pathToFileURL(workerPath).href;
  await import(workerUrl);
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const document = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    useSystemFonts: true,
    disableFontFace: true,
    isEvalSupported: false,
    stopAtErrors: true
  }).promise;
  const lines = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const grouped = new Map();
    for (const item of content.items) {
      if (!item || typeof item.str !== "string" || !item.str.trim()) continue;
      const x = Number(item.transform?.[4] || 0);
      const y = Math.round(Number(item.transform?.[5] || 0) * 2) / 2;
      const key = String(y);
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push({ x, text: item.str });
    }
    const pageLines = [...grouped.entries()]
      .sort((a, b) => Number(b[0]) - Number(a[0]))
      .map(([, items]) => items.sort((a, b) => a.x - b.x).map((item) => item.text).join(" ").replace(/\s+/g, " ").trim())
      .filter(Boolean);
    lines.push(...pageLines);
  }
  await document.destroy();
  return lines;
}

function slug(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
}

export function parseAdditives(lines) {
  const records = [];
  let pending = null;
  const flush = () => {
    if (!pending) return;
    const casMatch = pending.value.match(CAS_RE);
    const name = (casMatch ? pending.value.slice(0, casMatch.index) : pending.value).replace(/\s+/g, " ").trim();
    if (name.length >= 2) {
      records.push({
        recordKey: "anvisa:additives:" + pending.number,
        recordType: "additive_reference",
        name,
        casNumber: casMatch ? casMatch[0] : null,
        sequence: pending.number,
        status: "listed_in_solicita",
        category: null,
        sourceNote: "A lista identifica aditivos incluídos no sistema Solicita. A presença nesta lista não confirma uso em uma marca, concentração, aprovação de uso ou segurança."
      });
    }
    pending = null;
  };
  const startRecord = (number, value) => {
    flush();
    pending = { number: Number(number), value: value.trim() };
    if (CAS_RE.test(pending.value)) flush();
  };
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = String(lines[lineIndex]);
    const starts = [...line.matchAll(/(?:^|\s)(\d{1,4})\.\s+/g)];
    if (starts.length) {
      for (let index = 0; index < starts.length; index += 1) {
        const current = starts[index];
        const valueStart = current.index + current[0].length;
        const valueEnd = starts[index + 1]?.index ?? line.length;
        let value = line.slice(valueStart, valueEnd).trim();
        const casOnly = value.match(/^(\d{2,7}-\d{2}-\d)\s*$/);
        if (casOnly) {
          const previous = String(lines[lineIndex - 1] || "").trim();
          const next = String(lines[lineIndex + 1] || "").trim();
          const previousIsNumbered = /^\d{1,4}\.\s+/.test(previous);
          const nextIsNumbered = /^\d{1,4}\.\s+/.test(next);
          const prefix = !previousIsNumbered && previous.length > 10 ? previous : "";
          const suffixLooksLikeContinuation = next && !nextIsNumbered &&
            (next.startsWith("(") || next.length <= 20 || next.endsWith(")"));
          const suffix = suffixLooksLikeContinuation ? next : "";
          value = [prefix, casOnly[1], suffix].filter(Boolean).join(" ");
          if (suffix) lineIndex += 1;
        }
        startRecord(current[1], value);
      }
      continue;
    }
    if (pending) {
      pending.value += " " + line;
      if (CAS_RE.test(pending.value)) flush();
    }
  }
  flush();
  const seen = new Set();
  return records.filter((record) => {
    if (seen.has(record.recordKey)) return false;
    seen.add(record.recordKey);
    return true;
  });
}

function looksLikeCompanyHeading(line, index, lines) {
  const match = line.match(/^\s*\d{1,3}\.\s+(.+)$/);
  if (!match || PRODUCT_TYPE_RE.test(line) || /embalagem\s+prim[aá]ria/i.test(line)) return false;
  const next = lines.slice(index + 1, index + 7).join(" ");
  return /CNPJ\s*:/i.test(next);
}

function looksLikeProductStart(line, index, lines) {
  const match = line.match(/^\s*\d{1,3}\.\s+(.+)$/);
  if (!match || looksLikeCompanyHeading(line, index, lines)) return false;
  if (PRODUCT_TYPE_RE.test(line)) return true;
  if (/embalagem\s+prim[aá]ria|caixa\s+para|maço|\bbox\b|pacote\s+para|saco\s+para/i.test(line)) return true;
  return PROCESS_RE.test(lines.slice(index + 1, index + 9).join(" "));
}

export function normalizeProductType(value) {
  if (!value) return null;
  const key = String(value).toLocaleLowerCase("pt-BR").replace(/\s+/g, " ").trim();
  const aliases = {
    "cigarro com filtro": "Cigarro com filtro",
    "cigarro kretec": "Cigarro Kretec",
    "cigarro kretek": "Cigarro Kretek",
    "charuto": "Charuto",
    "cigarro de palha": "Cigarro de palha",
    "fumo desfiado": "Fumo desfiado",
    "fumo para narguile": "Fumo para narguilé",
    "fumo para narguilé": "Fumo para narguilé",
    "fumo para cachimbo": "Fumo para cachimbo"
  };
  return aliases[key] || String(value).trim();
}

export function parseProducts(lines, sourceKey) {
  const records = [];
  let company = null;
  let cnpj = null;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const cnpjMatch = line.match(/CNPJ\s*:\s*([\d./-]+)/i);
    if (cnpjMatch) cnpj = cnpjMatch[1].trim();

    if (looksLikeCompanyHeading(line, index, lines)) {
      company = line.replace(/^\s*\d{1,3}\.\s+/, "").trim();
      const next = lines.slice(index + 1, index + 7).join(" ");
      const companyCnpj = next.match(/CNPJ\s*:\s*([\d./-]+)/i);
      if (companyCnpj) cnpj = companyCnpj[1].trim();
      continue;
    }

    if (!looksLikeProductStart(line, index, lines)) continue;
    const block = [line];
    for (let cursor = index + 1; cursor < Math.min(lines.length, index + 14); cursor += 1) {
      if (looksLikeCompanyHeading(lines[cursor], cursor, lines) || looksLikeProductStart(lines[cursor], cursor, lines)) break;
      block.push(lines[cursor]);
    }
    const fullBlock = block.join(" ");
    const typeMatch = line.match(PRODUCT_TYPE_RE);
    let name = line.replace(/^\s*\d{1,3}\.\s+/, "").trim();
    if (typeMatch) name = name.replace(typeMatch[0], "").trim();
    name = name.replace(/\s*[–—-]\s*(?:embalagem|embalagens|caixa|caixas|pacote|pacotes|maço|box|saco).*$/i, "").trim();
    name = name.replace(/\b\d{5}\.\d{4,6}\/\d{4}-\d{2}\b/g, "").replace(/^\d{1,3}[-.]\s*/, "").replace(/\s+/g, " ").replace(/[.\s]+$/g, "").trim();
    if (!name || name.length < 2) continue;

    const processNumbers = [...new Set(fullBlock.match(/\b\d{5}\.\d{4,6}\/\d{4}-\d{2}\b/g) || [])];
    const processNumber = processNumbers[0] || null;
    const packaging = block.filter((item) => /embalagem|caixa|pacote|maço|\bbox\b|unidades|saco para|gramas?/i.test(item)).join(" ").replace(/\s+/g, " ").trim();
    const notes = block.filter((item) => /recurso|indeferimento|decisão judicial|suspens|comercializad|publicada no DOU|publicada no D\.O\.U\./i.test(item)).join(" ").replace(/\s+/g, " ").trim();
    const productType = normalizeProductType(typeMatch?.[1]) || (sourceKey === "anvisa_cigarettes" ? "Cigarro (tipo não detalhado na linha)" : "Produto fumígeno (tipo a confirmar)");
    const recordKey = processNumber
      ? `process:${processNumber}:${slug(name)}`
      : `product:${slug(company)}:${slug(name)}`;
    records.push({
      recordKey,
      recordType: "registered_product",
      name,
      productType,
      manufacturer: company,
      cnpj,
      processNumber,
      packaging: packaging || null,
      regulatoryNotes: notes || null,
      status: "listed_in_anvisa_publication",
      sourceNote: "Registro cadastral publicado pela ANVISA. Consulte a publicação e o sistema oficial para a situação regulatória atual; a lista não contém a composição completa de cada marca."
    });
    index += Math.max(0, block.length - 1);
  }
  const seen = new Set();
  return records.filter((record) => {
    if (seen.has(record.recordKey)) return false;
    seen.add(record.recordKey);
    return true;
  });
}

function decodeHtml(value) {
  return String(value || "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&aacute;/gi, "á")
    .replace(/&agrave;/gi, "à")
    .replace(/&atilde;/gi, "ã")
    .replace(/&acirc;/gi, "â")
    .replace(/&eacute;/gi, "é")
    .replace(/&ecirc;/gi, "ê")
    .replace(/&iacute;/gi, "í")
    .replace(/&oacute;/gi, "ó")
    .replace(/&ocirc;/gi, "ô")
    .replace(/&otilde;/gi, "õ")
    .replace(/&uacute;/gi, "ú")
    .replace(/&uuml;/gi, "ü")
    .replace(/&ccedil;/gi, "ç")
    .replace(/&sup1;/gi, "¹")
    .replace(/&sup2;/gi, "²")
    .replace(/&sup3;/gi, "³")
    .replace(/&ordm;/gi, "º")
    .replace(/&ordf;/gi, "ª")
    .replace(/&deg;/gi, "°")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

function normalizeText(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleUpperCase("pt-BR").replace(/\s+/g, " ").trim();
}

export function htmlToLines(html) {
  return decodeHtml(String(html)
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<\/(?:td|th)>/gi, " | ")
    .replace(/<\/(?:tr|p|div|h1|h2|h3|h4|li)>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .split(/\n+/).map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean);
}

export function parseRegulationHtml(html) {
  const lines = htmlToLines(html);
  const marker = lines.findIndex((line) => normalizeText(line).includes("PARAMETROS E COMPOSTOS PRESENTES NAS CORRENTES PRIMARIAS"));
  if (marker < 0) throw new Error("Não foi possível localizar o título do Anexo I da RDC 896/2024.");
  let start = -1;
  for (let index = marker; index >= 0; index -= 1) {
    if (/^ANEXO I\b/.test(normalizeText(lines[index]))) {
      start = index;
      break;
    }
  }
  let end = -1;
  for (let index = marker + 1; index < lines.length; index += 1) {
    if (/^ANEXO II\b/.test(normalizeText(lines[index]))) {
      end = index;
      break;
    }
  }
  if (start < 0 || end < 0) throw new Error("Não foi possível delimitar o Anexo I da RDC 896/2024.");

  let section = "Corrente primária";
  const records = [];
  let pending = null;
  const flush = () => {
    if (!pending || !pending.unit) {
      pending = null;
      return;
    }
    const name = pending.name.replace(/[¹²³]+/g, "").replace(/\s*,\s*$/g, "").replace(/\s+/g, " ").trim();
    const unit = pending.unit.trim();
    if (name && /(?:unidade|tabaco|mg\/|ug\/|ng\/|%)/i.test(unit)) {
      records.push({
        recordKey: "rdc896:" + slug(pending.section) + ":" + pending.sequence,
        recordType: "regulatory_analyte_reference",
        name,
        sequence: pending.sequence,
        section: pending.section,
        unit,
        status: "parameter_required_by_rdc_896",
        sourceNote: "Parâmetro/composto listado no Anexo I da RDC 896/2024. A norma exige declaração e análise conforme o tipo de produto; esta referência não fornece o resultado de uma marca."
      });
    }
    pending = null;
  };

  for (const originalLine of lines.slice(start, end)) {
    const normalized = normalizeText(originalLine);
    if (/^II\s*[-–—]\s*COMPOSTOS PRESENTES NA CORRENTE SECUNDARIA/.test(normalized)) {
      flush();
      section = "Corrente secundária";
      continue;
    }
    if (/^III\s*[-–—]\s*PARAMETRO E COMPOSTOS PRESENTES NO TABACO TOTAL/.test(normalized)) {
      flush();
      section = "Tabaco total";
      continue;
    }
    if (/^I\s*[-–—]\s*PARAMETROS E COMPOSTOS PRESENTES NA CORRENTE PRIMARIA/.test(normalized)) {
      flush();
      section = "Corrente primária";
      continue;
    }

    const line = originalLine.replace(/^\|/, "").replace(/\|$/, "").trim();
    if (!line || line === "|") continue;

    const inline = line.match(/^\s*(\d{1,3})\.\s*(.+?)\s*\|\s*(.+?)\s*$/);
    if (inline) {
      flush();
      pending = { sequence: Number(inline[1]), name: inline[2], unit: inline[3], section };
      flush();
      continue;
    }

    const rowStart = line.match(/^\s*(\d{1,3})\.\s*(.+?)\s*$/);
    if (rowStart) {
      flush();
      pending = { sequence: Number(rowStart[1]), name: rowStart[2], unit: null, section };
      continue;
    }

    if (!pending) continue;
    if (/(?:unidade|tabaco|mg\/|ug\/|ng\/|%)/i.test(line) && line.length < 80) {
      pending.unit = line;
      flush();
    } else {
      pending.name += " " + line;
    }
  }
  flush();
  return records;
}

function parseRegulatoryContext(html) {
  const lines = htmlToLines(html);
  const relevant = lines.filter((line) => /RDC|IN\s*06\/2013|121\s+substâncias|aditivos|proibi|exceç|liminar|decisão|STF|Supremo Tribunal Federal|grupo de trabalho/i.test(line));
  const excerpt = relevant.join(" ").replace(/\s+/g, " ").slice(0, 7000);
  if (!excerpt || excerpt.length < 100) {
    throw new Error("Não foi possível extrair o contexto regulatório da página oficial de aditivos.");
  }
  return [{
    recordKey: "anvisa:additive-regulation:context",
    recordType: "regulatory_context",
    name: "Regulamentação de aditivos em produtos fumígenos",
    status: "official_regulatory_context",
    excerpt,
    sourceNote: "Contexto regulatório extraído da página oficial da ANVISA. Não é uma lista automática de substâncias proibidas ou permitidas. A situação de cada produto pode depender de exceções normativas e decisões judiciais."
  }];
}

export async function parseSourceDocument(sourceKind, bytes, sourceKey, fallbackDate) {
  if (sourceKind === "regulation_context") {
    const html = Buffer.from(bytes).toString("utf8");
    const sourceUpdatedAt = parsePortugueseDate(htmlToLines(html).join(" "), fallbackDate);
    return { records: parseRegulatoryContext(html), sourceUpdatedAt };
  }

  if (sourceKind === "regulation_html") {
    const html = new TextDecoder("iso-8859-1").decode(Buffer.from(bytes));
    const records = parseRegulationHtml(html);
    if (records.length < 200) throw new Error(`A leitura da RDC retornou apenas ${records.length} parâmetros; importação bloqueada para revisão do parser.`);
    return { records, sourceUpdatedAt: fallbackDate || "2024-08-27" };
  }

  const lines = await extractPdfLines(bytes);
  const text = lines.join("\n");
  const sourceUpdatedAt = parsePortugueseDate(text, fallbackDate);
  const records = sourceKind === "additives_pdf" ? parseAdditives(lines) : parseProducts(lines, sourceKey);
  const minimum = sourceKind === "additives_pdf" ? 300 : 5;
  if (records.length < minimum) {
    throw new Error(`A leitura do PDF retornou ${records.length} registros, abaixo do mínimo de segurança (${minimum}). Nenhum dado foi publicado.`);
  }
  return { records, sourceUpdatedAt };
}

function stableJson(value) {
  if (Array.isArray(value)) return value.map(stableJson);
  if (value && typeof value === "object") return Object.keys(value).sort().reduce((result, key) => {
    result[key] = stableJson(value[key]);
    return result;
  }, {});
  return value;
}

export function diffCatalogRecords(previous, next) {
  const before = new Map((Array.isArray(previous) ? previous : []).map((record) => [record.recordKey, record]));
  const after = new Map((Array.isArray(next) ? next : []).map((record) => [record.recordKey, record]));
  const added = [];
  const removed = [];
  const changed = [];
  let unchanged = 0;
  for (const [key, record] of after) {
    if (!before.has(key)) added.push(record);
    else if (JSON.stringify(stableJson(before.get(key))) !== JSON.stringify(stableJson(record))) changed.push({ before: before.get(key), after: record });
    else unchanged += 1;
  }
  for (const [key, record] of before) if (!after.has(key)) removed.push(record);
  return {
    added: added.length,
    removed: removed.length,
    changed: changed.length,
    unchanged,
    samples: {
      added: added.slice(0, 8).map((record) => ({ name: record.name, casNumber: record.casNumber, processNumber: record.processNumber })),
      removed: removed.slice(0, 8).map((record) => ({ name: record.name, casNumber: record.casNumber, processNumber: record.processNumber })),
      changed: changed.slice(0, 8).map((item) => ({ name: item.after.name, before: item.before, after: item.after }))
    }
  };
}
