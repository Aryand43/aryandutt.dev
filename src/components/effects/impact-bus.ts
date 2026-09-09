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
export class ImpactBus {
  private queue: Impact[] = [];
  private resetRequested = false;

  push(impact: Impact) {
    // Bound the queue: a click storm should drop impacts, not accumulate them.
    if (this.queue.length > 16) this.queue.shift();
    this.queue.push(impact);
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
