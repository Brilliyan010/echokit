#!/usr/bin/env node
/**
 * echokit-mcp — a small MCP server (JSON-RPC over stdio) for EchoKit.
 *
 * Tools:
 * - list_events: introspect the typed event schema.
 * - validate_event_config: check a detector threshold config against the
 *   spec (rejects configs that would break the PBT guarantees, e.g.
 *   clap <= silence, or thresholds that make silence a clap).
 * - generate_fixture: produce a synthetic audio buffer (clap / shout /
 *   whisper / silence / hum) as base64 float32 samples — the same fuel
 *   Demo Mode and the PBT suite use.
 *
 * Protocol: MCP 2024-11-05 over stdio (initialize, tools/list, tools/call,
 * ping). No dependencies — plain Node.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
// The event schema lives in the core package; read it from source so the
// MCP server can never drift from the code it describes.
const typesPath = join(root, '..', '..', 'packages', 'echokit', 'src', 'types.ts');
let EVENT_TYPES = ['clap', 'shout', 'whisper', 'silence', 'hum'];
try {
  const src = readFileSync(typesPath, 'utf8');
  const m = src.match(/SoundEventType = ((?:'[^']+'\s*\|\s*)+)/);
  if (m) EVENT_TYPES = [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
} catch {
  // Fall back to the hard-coded list above.
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function validateEventConfig(config) {
  const errors = [];
  const t = config?.thresholds ?? config ?? {};
  const num = (v) => typeof v === 'number' && Number.isFinite(v);
  for (const k of ['noiseFloor', 'clap', 'shout', 'whisperLow', 'whisperHigh', 'silence', 'humMin']) {
    if (!num(t[k])) errors.push(`threshold ${k} must be a finite number`);
  }
  if (errors.length > 0) return { valid: false, errors };
  if (!(t.noiseFloor > 0)) errors.push('noiseFloor must be > 0');
  if (!(t.silence > t.noiseFloor)) errors.push('silence must be above noiseFloor');
  if (!(t.whisperLow > t.silence)) errors.push('whisperLow must be above silence');
  if (!(t.whisperHigh > t.whisperLow)) errors.push('whisperHigh must be above whisperLow');
  if (!(t.clap > t.whisperHigh)) errors.push('clap must be above whisperHigh (else whispers become claps)');
  if (!(t.shout > t.clap)) errors.push('shout must be above clap');
  if (!(t.humMin > t.noiseFloor)) errors.push('humMin must be above noiseFloor');
  // PBT property 1 guard: silence-level audio must never reach the clap line.
  if (!(t.clap > t.silence * 2)) errors.push('clap must be > 2x silence or quiet rooms will false-trigger claps');
  return { valid: errors.length === 0, errors };
}

export function generateFixture(kind, sampleRate = 16000, frequency = 440) {
  const rand = mulberry32(kind === 'clap' ? 42 : kind === 'shout' ? 7 : 99);
  let buf;
  if (kind === 'silence') {
    buf = new Float32Array(sampleRate);
  } else if (kind === 'clap') {
    buf = new Float32Array(Math.floor(sampleRate * 0.3));
    const burst = Math.floor(sampleRate * 0.008);
    for (let i = 0; i < buf.length; i++) {
      const decay = i < burst ? 1 : Math.exp(-(i - burst) / (sampleRate * 0.004));
      buf[i] = (rand() * 2 - 1) * 0.9 * decay;
    }
  } else if (kind === 'shout') {
    buf = new Float32Array(Math.floor(sampleRate * 0.8));
    for (let i = 0; i < buf.length; i++) {
      const t = i / sampleRate;
      const env = 0.55 + 0.25 * Math.sin(2 * Math.PI * 3 * t);
      buf[i] = (rand() * 2 - 1) * 0.35 * env + Math.sin(2 * Math.PI * 180 * t) * 0.25 * env;
    }
  } else if (kind === 'whisper') {
    buf = new Float32Array(Math.floor(sampleRate * 0.8));
    for (let i = 0; i < buf.length; i++) buf[i] = (rand() * 2 - 1) * 0.04;
  } else if (kind === 'hum') {
    buf = new Float32Array(sampleRate);
    for (let i = 0; i < buf.length; i++) buf[i] = Math.sin(2 * Math.PI * frequency * (i / sampleRate)) * 0.2;
  } else {
    throw new Error(`unknown fixture kind: ${kind}`);
  }
  return {
    kind,
    sampleRate,
    samples: buf.length,
    format: 'float32-le-base64',
    data: Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength).toString('base64'),
  };
}

const TOOLS = [
  {
    name: 'list_events',
    description: 'List the EchoKit typed sound events and what triggers each.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'validate_event_config',
    description: 'Validate a detector threshold config against the EchoKit spec. Rejects configs that would break the property-based test guarantees.',
    inputSchema: {
      type: 'object',
      properties: { config: { type: 'object', description: 'DetectorThresholds object (or {thresholds})' } },
      required: ['config'],
    },
  },
  {
    name: 'generate_fixture',
    description: 'Generate a synthetic audio fixture (clap/shout/whisper/silence/hum) as base64 float32 samples — the same audio Demo Mode and the PBT suite use.',
    inputSchema: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: ['clap', 'shout', 'whisper', 'silence', 'hum'] },
        sampleRate: { type: 'number', default: 16000 },
        frequency: { type: 'number', default: 440, description: 'Hum frequency in Hz' },
      },
      required: ['kind'],
    },
  },
];

function textResult(obj) {
  return { content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] };
}

function callTool(name, args = {}) {
  switch (name) {
    case 'list_events':
      return textResult({
        events: EVENT_TYPES.map((type) => ({
          type,
          trigger:
            type === 'clap' ? 'sharp transient spike that collapses within one frame'
            : type === 'shout' ? 'sustained loud energy above the shout threshold'
            : type === 'whisper' ? 'low sustained energy inside the whisper band (300 ms)'
            : type === 'silence' ? `below the silence line for 2000 ms`
            : 'stable pitch (autocorrelation) sustained 300 ms',
        })),
      });
    case 'validate_event_config':
      return textResult(validateEventConfig(args.config));
    case 'generate_fixture':
      return textResult(generateFixture(args.kind, args.sampleRate ?? 16000, args.frequency ?? 440));
    default:
      throw new Error(`unknown tool: ${name}`);
  }
}

function handleMessage(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') return null;
  const { id, method, params } = msg;
  const respond = (result) => ({ jsonrpc: '2.0', id, result });
  const fail = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
  try {
    switch (method) {
      case 'initialize':
        return respond({
          protocolVersion: params?.protocolVersion ?? '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'echokit-mcp', version: '0.1.0' },
        });
      case 'notifications/initialized':
      case 'notifications/cancelled':
        return null;
      case 'ping':
        return respond({});
      case 'tools/list':
        return respond({ tools: TOOLS });
      case 'tools/call': {
        const result = callTool(params?.name, params?.arguments ?? {});
        return respond(result);
      }
      default:
        return fail(-32601, `method not found: ${method}`);
    }
  } catch (err) {
    return fail(-32603, err.message);
  }
}

// stdio transport: newline-delimited JSON.
if (import.meta.url === `file://${process.argv[1]}`) {
  let buffer = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    let idx;
    while ((idx = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        continue;
      }
      const res = handleMessage(msg);
      if (res) process.stdout.write(JSON.stringify(res) + '\n');
    }
  });
}
