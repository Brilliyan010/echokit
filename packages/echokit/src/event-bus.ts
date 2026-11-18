/**
 * Typed event bus. Guarantees (PBT property 5):
 * every emitted event reaches every subscriber exactly once, in order.
 */
import type { SoundEvent, SoundEventHandler } from './types';

export class EchoEventBus {
  private subscribers = new Set<SoundEventHandler>();

  subscribe(handler: SoundEventHandler): () => void {
    this.subscribers.add(handler);
    return () => {
      this.subscribers.delete(handler);
    };
  }

  get subscriberCount(): number {
    return this.subscribers.size;
  }

  emit(event: SoundEvent): void {
    // Snapshot: a handler that subscribes/unsubscribes mid-emit must not
    // change what this emit delivers.
    for (const handler of [...this.subscribers]) {
      try {
        handler(event);
      } catch {
        // One broken subscriber must not drop the event for the rest.
      }
    }
  }
}
