// Require a fresh, readable build for each advertised download before publishing.
import { copyFile, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { PDFDocument } from 'pdf-lib';

const stage = process.env.P5_BUILD_DOWNLOADS;
if (!stage) throw new Error('No download staging directory');
const target = '.next/standalone/public/downloads';
const pdfs = async dir => (await readdir(dir)).filter(f => f.endsWith('.pdf')).sort();
const expected = await pdfs('public/downloads');
if (!expected.length || JSON.stringify(await pdfs(stage)) !== JSON.stringify(expected)) {
  throw new Error('Generated downloads do not match the published file list');
}
for (const name of expected) {
  const file = join(stage, name);
  const bytes = await readFile(file);
  const pages = (await PDFDocument.load(bytes)).getPageCount();
  if (pages < 1) throw new Error('Empty PDF: ' + name);
  const destination = join(target, name);
  await copyFile(file, destination);
  if (!(await readFile(destination)).equals(bytes)) throw new Error('Copy failed: ' + name);
  console.log('Packaged', name, pages, 'pages', createHash('sha256').update(bytes).digest('hex'));
}
