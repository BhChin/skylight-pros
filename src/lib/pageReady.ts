'use client';
// Route-transition handshake. While the ink panel covers the screen the incoming page mounts
// underneath; entrance reveals wait for `whenPageReady` so they play as the panel leaves,
// not invisibly behind it. On a normal load nothing is pending and callbacks run at once.
let pending = false;
const queue = new Set<() => void>();

export const isTransitioning = () => pending;

export function setTransitioning(v: boolean) {
  pending = v;
  if (!v) {
    const fns = Array.from(queue);
    queue.clear();
    fns.forEach((f) => f());
  }
}

/** run `cb` now, or when the page transition uncovers; returns a cancel function */
export function whenPageReady(cb: () => void): () => void {
  if (!pending) {
    cb();
    return () => {};
  }
  queue.add(cb);
  return () => void queue.delete(cb);
}
