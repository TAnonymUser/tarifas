// The web serves all cities at once and is in none (web.js). Whatever it reads of the game must not ask for a city before anybody has said which: then the site does not start at all.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const ROOT = new URL('../../', import.meta.url);
test('everything that the web reads of the game can be read without a city', () => {
  const found = new Set();
  for (const dir of ['lib', 'app']) for (const f of readdirSync(new URL(dir, ROOT), { recursive: true })) {
    const path = `${dir}/${String(f).replaceAll('\\', '/')}`;
    if (!/\.tsx?$/.test(path) || /\.test\./.test(path)) continue;
    const text = readFileSync(new URL(path, ROOT), 'utf8');
    if (!/^['"]use client/.test(text)) for (const [, to] of text.matchAll(/^import (?!type).*from '((?:\.\.\/|@\/)[^']*src\/[^']+\.js)'/gm)) found.add(to.replace(/^.*?src\//, 'src/'));
  }
  assert.ok(found.has('src/game/petrol.js') && found.size > 40, [...found].join());
  const all = [...found].map((f) => new URL(f, ROOT).href), run = spawnSync(process.execPath, ['-C', 'react-server', '--input-type=module', '-e', `for (const f of ${JSON.stringify(all)}) await import(f).catch((e) => { if (/in no city/.test(e.message)) console.log(f, e.stack.split('\\n').slice(0, 3).join(' ')); });`], { encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } });
  assert.deepEqual([run.status, run.stdout], [0, ''], run.stderr);
});
