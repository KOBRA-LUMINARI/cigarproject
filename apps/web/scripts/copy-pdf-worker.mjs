import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const source = require.resolve("pdfjs-dist/legacy/build/pdf.worker.mjs");
const packageDir = dirname(fileURLToPath(import.meta.url));
const target = resolve(packageDir, "../api/_lib/pdf.worker.mjs");
mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
process.stdout.write("PDF.js worker copied to " + target + "\n");
