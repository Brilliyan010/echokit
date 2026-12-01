/**
 * Minimal ambient shims for the Node builtins used by the MCP cross-check
 * test. The package otherwise compiles against lib "DOM" only; these give
 * the cross-check test the two Node APIs it needs without pulling in
 * @types/node.
 */
declare module 'node:child_process' {
  export interface ChildProcessLike {
    stdin: { write(data: string): void };
    stdout: { on(event: string, cb: (chunk: { toString(): string }) => void): void };
    stderr: { on(event: string, cb: (chunk: { toString(): string }) => void): void };
    kill(): void;
  }
  export function spawn(command: string, args: string[], options?: unknown): ChildProcessLike;
}

declare var Buffer: {
  from(input: string | ArrayBufferView, encoding?: string): {
    length: number;
    equals(other: unknown): boolean;
    toString(encoding?: string): string;
  };
  from(buffer: ArrayBuffer, byteOffset?: number, byteLength?: number): {
    length: number;
    equals(other: unknown): boolean;
    toString(encoding?: string): string;
  };
};
