// Replit may bootstrap npm before the build. Only normalize development
// flags when the entire dependency graph otherwise matches the reviewed lock.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { isDeepStrictEqual } from 'node:util';

const committed = name => execFileSync('git', ['show', 'HEAD:' + name], {encoding:'utf8', maxBuffer: 8388608});
const file = 'package-lock.json';
const lock = committed(file);
const actual = readFileSync(file, 'utf8');
if (actual !== lock) {
  const withoutDevFlags = data => {
    const parsed = JSON.parse(data);
    for (const pkg of Object.values(parsed.packages)) delete pkg.dev;
    return parsed;
  };
  if (!isDeepStrictEqual(withoutDevFlags(actual), withoutDevFlags(lock)) ||
      committed('package.json') !== readFileSync('package.json','utf8')) {
    throw new Error('Review dependency changes before publishing.');
  }
  const backup = join(mkdtempSync(join(tmpdir(), 'p5-bootstrap-')), file);
  writeFileSync(backup, actual, {mode: 0o600});
  writeFileSync(file, lock);
  console.log('Using reviewed dependency flags. Preserved bootstrap lock at', backup);
}
