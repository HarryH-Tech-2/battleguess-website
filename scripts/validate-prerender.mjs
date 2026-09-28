// scripts/validate-prerender.mjs
// Validates that prerendered pages contain expected content

import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(__dirname, '..', 'dist');

const checks = [
  {
    path: 'battles/2-battle-of-thermopylae/index.html',
    mustContain: ['<title>', 'Thermopylae', '<main'],
  },
  {
    path: 'modes/daily/index.html',
    mustContain: ['<title>', 'Daily', '<main'],
  },
  {
    path: 'faq/index.html',
    // Answers must be in the static HTML, not only inside the FAQPage JSON-LD.
    mustContain: ['<title>', 'FAQ', '<main', '<p class="px-5 pb-4', 'completely free to play'],
  },
  {
    path: 'guides/best-free-history-quiz-games/index.html',
    mustContain: ['<title>', 'history quiz', '<main', '<table'],
  },
  {
    path: 'guides/10-most-decisive-battles-in-history/index.html',
    // Byline, sources and an auto-linked battle must all be in the static HTML.
    mustContain: ['<title>', 'Harry H', 'Sources and further reading', 'href="/battles/42-battle-of-gaugamela"'],
  },
  {
    path: 'guides/world-war-ii-turning-points/index.html',
    mustContain: ['<title>', 'Harry H', 'Sources and further reading', 'href="/battles/5-battle-of-stalingrad"'],
  },
  {
    path: 'guides/index.html',
    mustContain: ['<title>', 'Military History Guides', '/guides/women-in-military-history'],
  },
  {
    path: 'spa-shell.html',
    mustContain: ['name="robots" content="noindex, follow"', '<div id="root"></div>'],
    // The bare shell is intentionally tiny; only rendered pages get the 5 KB floor.
    minLength: 2000,
    maxLength: 60000,
  },
];

let failures = 0;

for (const check of checks) {
  const filePath = resolve(distDir, check.path);
  let checkFailed = false;

  if (!existsSync(filePath)) {
    console.error(`FAIL: ${check.path} does not exist`);
    failures++;
    continue;
  }

  const html = readFileSync(filePath, 'utf-8');

  for (const needle of check.mustContain) {
    if (!html.includes(needle)) {
      console.error(`FAIL: ${check.path} missing expected content: "${needle}"`);
      failures++;
      checkFailed = true;
    }
  }

  const minLength = check.minLength ?? 5000;
  if (html.length < minLength) {
    console.error(`FAIL: ${check.path} is suspiciously small (${html.length} bytes, minimum ${minLength}) — likely not rendered`);
    failures++;
    checkFailed = true;
  }

  if (check.maxLength && html.length > check.maxLength) {
    console.error(`FAIL: ${check.path} is ${html.length} bytes; expected the bare shell (max ${check.maxLength})`);
    failures++;
    checkFailed = true;
  }

  if (!checkFailed) {
    console.log(`PASS: ${check.path}`);
  }
}

if (failures > 0) {
  console.error(`\n${failures} validation failure(s). Prerendered output may be broken.`);
  process.exit(1);
} else {
  console.log('\nAll prerender validations passed.');
}
