// Minimax path over a rectangular grid of integer posts.
//
// heights is a flat row-major array of post heights, size is [columns, rows].
// A step moves to one of the four orthogonally adjacent posts. The cost of a
// path is the height of the tallest post it steps on; minimaxGrid returns, for
// every post, the smallest such cost reachable from any post on the left edge.
function minimaxGrid(values, size) {
  const dx = Math.floor(size[0]),
        dy = Math.floor(size[1]);

  if (!(dx >= 0 && dy >= 0)) throw new Error("invalid size");

  const best = new Array(dx * dy).fill(Infinity);
  const heap = new MinHeap();

  // Every left-edge post is a valid start.
  for (let y = 0; y < dy; ++y) {
    const i = y * dx;
    best[i] = +values[i];
    heap.push(best[i], i);
  }

  let entry;
  while ((entry = heap.pop()) !== undefined) {
    const [m, i] = entry;
    if (m !== best[i]) continue; // stale entry superseded by a better value

    const x = i % dx,
          y = (i / dx) | 0;

    if (x > 0) relax(i - 1);
    if (x < dx - 1) relax(i + 1);
    if (y > 0) relax(i - dx);
    if (y < dy - 1) relax(i + dx);

    function relax(j) {
      const candidate = Math.max(m, +values[j]);
      if (candidate < best[j]) {
        best[j] = candidate;
        heap.push(candidate, j);
      }
    }
  }

  return best;
}

// Smallest possible height of the tallest step on any left-edge to right-edge
// walk, together with the per-post minimax values.
export default function minimaxPath(values, size) {
  const [dx, dy] = size;
  const best = minimaxGrid(values, size);
  let value = Infinity;
  for (let y = 0; y < dy; ++y) {
    const v = best[y * dx + dx - 1];
    if (v < value) value = v;
  }
  return {value, best};
}

// Binary heap of [value, index] entries, keyed by value.
class MinHeap {
  constructor() {
    this.data = [];
  }
  push(value, index) {
    const data = this.data;
    data.push([value, index]);
    let i = data.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (data[parent][0] <= data[i][0]) break;
      [data[parent], data[i]] = [data[i], data[parent]];
      i = parent;
    }
  }
  pop() {
    const data = this.data;
    if (data.length === 0) return undefined;
    const top = data[0];
    const last = data.pop();
    if (data.length > 0) {
      data[0] = last;
      let i = 0;
      for (;;) {
        const left = i * 2 + 1,
              right = left + 1;
        let smallest = i;
        if (left < data.length && data[left][0] < data[smallest][0]) smallest = left;
        if (right < data.length && data[right][0] < data[smallest][0]) smallest = right;
        if (smallest === i) break;
        [data[smallest], data[i]] = [data[i], data[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}
