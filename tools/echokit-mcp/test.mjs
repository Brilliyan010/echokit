// Smoke test: spawn the MCP server, run initialize + tools/list + each tool.
import { spawn } from 'node:child_process';

const server = spawn('node', ['server.mjs'], { cwd: new URL('.', import.meta.url).pathname });
let buf = '';
const pending = new Map();
let nextId = 1;
const replies = [];

server.stdout.on('data', (chunk) => {
  buf += chunk.toString();
  let idx;
  while ((idx = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    replies.push(msg);
    pending.get(msg.id)?.(msg);
    pending.delete(msg.id);
  }
});

function call(method, params) {
  return new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, resolve);
    server.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}

const init = await call('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
if (init.result?.serverInfo?.name !== 'echokit-mcp') throw new Error('bad initialize');
const list = await call('tools/list', {});
const names = list.result.tools.map((t) => t.name);
for (const n of ['list_events', 'validate_event_config', 'generate_fixture']) {
  if (!names.includes(n)) throw new Error(`missing tool ${n}`);
}
const events = await call('tools/call', { name: 'list_events', arguments: {} });
const evJson = JSON.parse(events.result.content[0].text);
if (!evJson.events.some((e) => e.type === 'clap')) throw new Error('list_events missing clap');
const good = await call('tools/call', {
  name: 'validate_event_config',
  arguments: { config: { noiseFloor: 0.01, clap: 0.09, shout: 0.19, whisperLow: 0.016, whisperHigh: 0.032, silence: 0.014, humMin: 0.02 } },
});
if (JSON.parse(good.result.content[0].text).valid !== true) throw new Error('valid config rejected');
const bad = await call('tools/call', {
  name: 'validate_event_config',
  arguments: { config: { noiseFloor: 0.01, clap: 0.01, shout: 0.19, whisperLow: 0.016, whisperHigh: 0.032, silence: 0.014, humMin: 0.02 } },
});
if (JSON.parse(bad.result.content[0].text).valid !== false) throw new Error('invalid config accepted');
const fix = await call('tools/call', { name: 'generate_fixture', arguments: { kind: 'clap' } });
const fixJson = JSON.parse(fix.result.content[0].text);
if (fixJson.samples !== 4800 || !fixJson.data) throw new Error('bad clap fixture');
server.kill();
console.log('echokit-mcp smoke test: OK');
