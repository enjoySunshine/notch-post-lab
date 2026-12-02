import assert from "node:assert";
import {it} from "vitest";
import {minimaxPath} from "d3-contour";

// The four-by-three sandbox, row by row: near (y = 0), middle (y = 1), far (y = 2).
const heights = [
  2, 8, 3, 2,
  1, 6, 5, 1,
  2, 9, 4, 2
];

it("minimaxPath(values, size) keeps the tallest step as low as possible", () => {
  const {value, best} = minimaxPath(heights, [4, 3]);

  // Neither the 8 peak nor the 9 peak is needed; the middle corridor caps at 6.
  assert.strictEqual(value, 6);

  // Per-post minimax arrival heights from the left edge.
  assert.deepStrictEqual(best, [
    2, 8, 6, 6,
    1, 6, 6, 6,
    2, 9, 6, 6
  ]);

  // Every right-edge post is reached with a tallest step of exactly 6.
  assert.deepStrictEqual([best[3], best[7], best[11]], [6, 6, 6]);
});

it("minimaxPath pins the sign on (1, 1), not on the shorter (2, 1)", () => {
  const {best} = minimaxPath(heights, [4, 3]);
  const index = (x, y) => y * 4 + x;

  // The post at (2, 1) is only height 5, but reaching it still costs 6
  // because (1, 1) of height 6 stands between it and the left edge.
  assert.strictEqual(heights[index(2, 1)], 5);
  assert.strictEqual(best[index(2, 1)], 6);
  assert.strictEqual(best[index(1, 1)], 6);
  assert.strictEqual(heights[index(1, 1)], 6);
});

it("minimaxPath(values, size) handles a flat grid and validates the size", () => {
  assert.deepStrictEqual(minimaxPath([3, 3, 3, 3], [2, 2]), {
    value: 3,
    best: [3, 3, 3, 3]
  });
  assert.throws(() => minimaxPath([1], [0, -1]), /invalid size/);
});
