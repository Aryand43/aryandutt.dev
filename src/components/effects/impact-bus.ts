import type * as THREE from "three";

export type Impact = {
  point: THREE.Vector3;
  normal: THREE.Vector3;
  /** True for the strike that breaks the planet apart. */
  big: boolean;
};

/**
 * Hand-off between React events and the render loop.
 *
 * Impacts arrive from click handlers and effects, then get consumed inside
 * `useFrame`. Keeping the queue behind methods means no component ever assigns
 * to another component's props, and the mutation stays contained here.
 */
type Listener = (impact: Impact) => void;

export class ImpactBus {
  private queue: Impact[] = [];
  private resetRequested = false;
  private listeners = new Set<Listener>();

  push(impact: Impact) {
    // Bound the queue: a click storm should drop impacts, not accumulate them.
    if (this.queue.length > 16) this.queue.shift();
    this.queue.push(impact);

    // Listeners observe without consuming, so a second effect layer can react
    // to the same impact that `drain` will hand to the primary consumer.
    this.listeners.forEach((listener) => listener(impact));
  }

  /** Observe impacts without consuming them. Returns an unsubscribe function. */
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Hands every pending impact to `consume` and empties the queue. */
  drain(consume: (impact: Impact) => void) {
    while (this.queue.length > 0) {
      const impact = this.queue.shift();
      if (impact) consume(impact);
    }
  }

  requestReset() {
    this.resetRequested = true;
    this.queue.length = 0;
  }

  /** Returns true once per requested reset. */
  consumeReset(): boolean {
    if (!this.resetRequested) return false;
    this.resetRequested = false;
    return true;
  }
}
