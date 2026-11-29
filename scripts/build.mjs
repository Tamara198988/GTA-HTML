import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const parts = [
  "src/01-helpers.js",
  "src/02-ads.js",
  "src/03-translations.js",
  "src/04-districts.js",
  "src/05-challenges.js",
  "src/06-art.js",
  "src/07-state.js",
  "src/08-radio.js",
  "src/09-effects.js",
  "src/10-achievements.js",
  "src/11-city.js",
  "src/12-missions.js",
  "src/13-minigames.js",
  "src/14-garage.js",
  "src/15-graffiti.js",
  "src/16-phone.js",
  "src/17-navigation.js",
  "src/18-init.js"
];
const contents = await Promise.all(parts.map(path => readFile(resolve(root, path), 'utf8')));
const output = "(function () {\n      'use strict';\n\n" + contents.join('') + "\n    })();\n";
const dest = resolve(root, 'assets/app.js');
if (process.argv.includes('--check')) {
  if (await readFile(dest, 'utf8') !== output) {
    console.error('assets/app.js is out of date. Run node scripts/build.mjs');
    process.exitCode = 1;
  } else console.log('Game bundle is up to date.');
} else {
  await writeFile(dest, output);
  console.log('Built assets/app.js');
}
