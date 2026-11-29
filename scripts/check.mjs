import { readFile } from 'node:fs/promises';
import { Script } from 'node:vm';
import { spawnSync } from 'node:child_process';
const check = spawnSync(process.execPath, ['scripts/build.mjs', '--check'], { stdio: 'inherit' });
if (check.status !== 0) process.exit(check.status || 1);
for (const path of ['assets/app.js', 'service-worker.js']) {
  new Script(await readFile(path, 'utf8'), { filename: path });
  console.log('Syntax OK:', path);
}
const html = await readFile('index.html', 'utf8');
for (const asset of ['./assets/styles.css', './assets/app.js']) {
  if (!html.includes(asset)) throw new Error('Missing asset in index.html: ' + asset);
}
console.log('Asset references OK.');
