#!/usr/bin/env node
/**
 * Validates the /.kiro structure without Kiro installed:
 * - 9 specs, each with requirements.md + design.md + tasks.md (non-empty)
 * - 4 hooks: valid JSON with name/trigger/prompt
 * - 3 steering docs (non-empty)
 * - settings/mcp.json valid, lists Context7 + echokit-mcp
 * - agents/sound-tuner.md exists (non-empty)
 * - .kiro is NOT in .gitignore
 *
 * This checks structure only. The real Kiro pass (see BUILD-NOTES.md)
 * must still run before submission.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const kiro = join(root, '.kiro');
let failures = 0;
const check = (ok, msg) => {
  console.log(`${ok ? '  ok' : 'FAIL'}  ${msg}`);
  if (!ok) failures++;
};
const nonEmpty = (p) => existsSync(p) && readFileSync(p, 'utf8').trim().length > 50;

const SPECS = ['sound-engine-core', 'event-detector', 'calibration-wizard', 'event-bus-react', 'scream-house', 'hush', 'demo-mode', 'testing-pbt', 'deploy-docs'];
for (const spec of SPECS) {
  for (const f of ['requirements.md', 'design.md', 'tasks.md']) {
    check(nonEmpty(join(kiro, 'specs', spec, f)), `spec ${spec}/${f}`);
  }
}
const hooks = readdirSync(join(kiro, 'hooks')).filter((f) => f.endsWith('.json'));
check(hooks.length === 4, `4 hooks present (found ${hooks.length})`);
for (const h of hooks) {
  try {
    const j = JSON.parse(readFileSync(join(kiro, 'hooks', h), 'utf8'));
    check(typeof j.name === 'string' && j.name.length > 0 && typeof j.trigger === 'object' && typeof j.prompt === 'string' && j.prompt.length > 50, `hook ${h} has name/trigger/prompt`);
  } catch (e) {
    check(false, `hook ${h} parses as JSON (${e.message})`);
  }
}
for (const s of ['product-philosophy.md', 'architecture.md', 'audio-safety.md']) {
  check(nonEmpty(join(kiro, 'steering', s)), `steering ${s}`);
}
try {
  const mcp = JSON.parse(readFileSync(join(kiro, 'settings', 'mcp.json'), 'utf8'));
  const servers = Object.keys(mcp.mcpServers ?? {});
  check(servers.includes('context7'), 'mcp.json lists context7');
  check(servers.includes('echokit-mcp'), 'mcp.json lists echokit-mcp');
} catch (e) {
  check(false, `mcp.json parses (${e.message})`);
}
check(nonEmpty(join(kiro, 'agents', 'sound-tuner.md')), 'agent sound-tuner.md');
const gitignore = existsSync(join(root, '.gitignore')) ? readFileSync(join(root, '.gitignore'), 'utf8') : '';
check(!/^\s*\.kiro\/?\s*$/m.test(gitignore), '.kiro is NOT in .gitignore');

if (failures > 0) {
  console.error(`\nvalidate-kiro: ${failures} failure(s)`);
  process.exit(1);
}
console.log('\nvalidate-kiro: all checks passed');
