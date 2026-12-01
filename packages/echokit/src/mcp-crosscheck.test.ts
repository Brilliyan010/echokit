/**
 * Cross-check: MCP `generate_fixture` bytes vs in-app fixture bytes
 * (spec: demo-mode, task 5 / Requirement 2.3).
 * The MCP server duplicates the fixture math (dependency-free Node), so
 * this test is the guard against drift between the two implementations.
 */
import { spawn } from 'node:child_process';
import { describe, afterAll, expect, it } from 'vitest';
import { makeFixture, type FixtureKind } from './fixtures';

const SR = 16000;
// import.meta.url = <repoRoot>/packages/echokit/src/mcp-crosscheck.test.ts
const here = import.meta.url.slice('file://'.length);
const suffix = 'packages/echokit/src/mcp-crosscheck.test.ts';
const serverPath = `${here.slice(0, -suffix.length)}tools/echokit-mcp/server.mjs`;

const server = spawn('node', [serverPath]);
let buf = '';
const pending = new Map<number, (msg: Record<string, unknown>) => void>();
let nextId = 1;

server.stdout.on('data', (chunk) => {
  buf += chunk.toString();
  let idx: number;
  while ((idx = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    const msg = JSON.parse(line) as Record<string, unknown>;
    const id = msg.id as number;
    pending.get(id)?.(msg);
    pending.delete(id);
  }
});
server.stderr.on('data', (c) => console.error(c.toString()));

function call(method: string, params: unknown): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, resolve);
    server.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    setTimeout(() => reject(new Error(`MCP call timed out: ${method}`)), 10000);
  });
}

afterAll(() => server.kill());

describe('MCP generate_fixture matches the in-app fixtures (Req 2.3)', () => {
  for (const kind of ['clap', 'shout', 'whisper', 'silence', 'hum'] as FixtureKind[]) {
    it(`kind "${kind}" is byte-identical to makeFixture`, async () => {
      const res = await call('tools/call', {
        name: 'generate_fixture',
        arguments: { kind, sampleRate: SR },
      });
      const json = JSON.parse((res.result as { content: { text: string }[] }).content[0].text) as {
        kind: string;
        samples: number;
        data: string;
      };
      const inApp = makeFixture(kind, SR);
      expect(json.kind).toBe(kind);
      expect(json.samples).toBe(inApp.length);

      const mcpBytes = Buffer.from(json.data, 'base64');
      const expected = Buffer.from(
        inApp.buffer as ArrayBuffer,
        inApp.byteOffset,
        inApp.byteLength,
      );
      expect(mcpBytes.length).toBe(expected.length);
      // Byte-for-byte comparison — the two implementations must not drift.
      expect(mcpBytes.equals(expected)).toBe(true);
    }, 20000);
  }
});
