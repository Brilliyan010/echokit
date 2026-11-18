// Smoke test for the scaffolder: scaffold into a temp dir and check the files.
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffold } from './cli.mjs';

const dir = mkdtempSync(join(tmpdir(), 'echokit-scaffold-'));
const target = join(dir, 'my-app');
scaffold('my-app', target);
for (const f of ['package.json', 'index.html', 'src/App.tsx', 'src/main.tsx']) {
  if (!existsSync(join(target, f))) throw new Error(`missing ${f}`);
}
const pkg = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'));
if (pkg.name !== 'my-app') throw new Error('package name not renamed');
if (!readFileSync(join(target, 'src/App.tsx'), 'utf8').includes('useSoundEvent')) {
  throw new Error('template App does not use EchoKit hooks');
}
console.log('create-echokit-app smoke test: OK');
