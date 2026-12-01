/**
 * Browser microphone capture (Web Audio API). Thin adapter only: it turns
 * the mic stream into PCM frames and hands them to SoundDetector.
 * Audio is processed on-device; nothing is recorded, stored, or sent.
 * This module is browser-only — the pure engine never imports it.
 */
import type { DetectorOptions } from './types';

export interface MicEngine {
  start(): Promise<void>;
  stop(): void;
  readonly running: boolean;
}

export function createMicEngine(
  onFrame: (frame: Float32Array) => void,
  options: DetectorOptions & { fftSize?: number } = {},
): MicEngine {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone is not available in this environment.');
  }
  const fftSize = options.fftSize ?? 2048;
  let ctx: AudioContext | null = null;
  let stream: MediaStream | null = null;
  let analyser: AnalyserNode | null = null;
  let raf = 0;
  let running = false;

  const pump = () => {
    if (!running || !analyser) return;
    const buf = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(buf);
    onFrame(buf);
    raf = requestAnimationFrame(pump);
  };

  return {
    get running() {
      return running;
    },
    async start() {
      if (running) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: false },
        });
      } catch (err) {
        if (err && (err as DOMException).name === 'NotAllowedError') {
          // Never a bare browser error: the message itself offers the way in.
          throw new Error('Microphone permission denied.');
        }
        throw err instanceof Error ? err : new Error('Microphone is not available in this environment.');
      }
      ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      analyser = ctx.createAnalyser();
      analyser.fftSize = fftSize;
      source.connect(analyser);
      running = true;
      pump();
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      void ctx?.close();
      ctx = null;
      stream = null;
      analyser = null;
    },
  };
}
