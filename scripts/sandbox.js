// Renders the four-column, three-row sandbox as an SVG.
//
// Grid coordinates follow the brief: x = 0..3 left to right, y = 0 near,
// y = 1 middle, y = 2 far. The viewer stands at the left edge looking right,
// so the far row is drawn on top and the near row at the bottom.
//
// The old marching-squares rings stay exactly as the post heights describe
// them; the twelve heights are only reused to locate the sign post.
import {writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import contours from "../src/contours.js";
import minimaxPath from "../src/minimaxPath.js";

// Row-major heights: near (y = 0), middle (y = 1), far (y = 2).
const heights = [
  2, 8, 3, 2,
  1, 6, 5, 1,
  2, 9, 4, 2
];
const columns = 4,
      rows = 3;

const sign = [1, 1];        // the post carrying the short horizontal sign
const peaks = [[1, 0], [1, 2]]; // the two double-ring summits

// Geometry.
const step = 150,
      radius = 26,
      peakRadius = 35,
      marginLeft = 155,
      marginTop = 155,
      width = marginLeft * 2 + step * (columns - 1),
      height = marginTop * 2 + step * (rows - 1);

const sx = x => marginLeft + x * step;
const sy = y => marginTop + (rows - 1 - y) * step; // far row on top
const index = (x, y) => y * columns + x;

// Old contour rings kept from the previous drawing: faint, unfilled, behind
// the posts and never redrawn by hand. Grid coordinates are projected to
// screen space up front so no scaled group (or renderer-specific stroke
// handling) is involved.
const round = v => Math.round(v * 100) / 100;

function ringPath(polygon) {
  return polygon.map(ring => {
    const [first, ...rest] = ring;
    let d = `M${round(sx(first[0]))},${round(sy(first[1]))}`;
    for (const [x, y] of rest) {
      d += `L${round(sx(x))},${round(sy(y))}`;
    }
    return d + "Z";
  }).join("");
}

const ringThresholds = [5.5, 6.5, 7.5];
const contour = contours().size([columns, rows]);
const rings = ringThresholds
    .map(value => contour.contour(heights, value))
    .flatMap(feature => feature.coordinates.map(ringPath))
    .map(d => `    <path d="${d}" fill="none" stroke="#bdbdbd" stroke-width="1.2"></path>`)
    .join("\n");

// Independent check that the sign post really is the bottleneck.
const {value, best} = minimaxPath(heights, [columns, rows]);
if (value !== heights[index(...sign)]) {
  throw new Error(`sign post mismatch: bottleneck is ${value}`);
}

const ink = "#1a1a1a";

function post(x, y) {
  const cx = sx(x),
        cy = sy(y),
        h = heights[index(x, y)],
        isPeak = peaks.some(([px, py]) => px === x && py === y),
        isSign = sign[0] === x && sign[1] === y;
  const labelY = cy - (isPeak ? peakRadius + 12 : radius + 12);

  const out = [];
  if (isPeak) {
    // Double concentric ring marks the summit.
    out.push(`    <circle class="peak-ring" cx="${cx}" cy="${cy}" r="${peakRadius}" fill="#ffffff" stroke="${ink}" stroke-width="2"></circle>`);
  }
  out.push(`    <circle class="post" cx="${cx}" cy="${cy}" r="${radius}" fill="#ffffff" stroke="${ink}" stroke-width="2"></circle>`);
  if (isSign) {
    // Short horizontal sign, centered between the two summit double rings,
    // shifted toward the left edge and stopping well before the right edge.
    out.push(`    <line class="sign" x1="${cx - 22}" y1="${cy}" x2="${cx + 8}" y2="${cy}" stroke="${ink}" stroke-width="5" stroke-linecap="round"></line>`);
  }
  out.push(`    <text class="height" x="${cx}" y="${labelY}" font-family="sans-serif" font-size="22" fill="${ink}" text-anchor="middle">${h}</text>`);
  return out.join("\n");
}

const posts = Array.from({length: rows}, (_, y) =>
  Array.from({length: columns}, (_, x) => post(x, y))
).flat().join("\n");

const svg = `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <!-- Old marching-squares rings from the twelve post heights, left untouched. -->
  <g class="rings">
${rings}
  </g>
  <g class="posts">
${posts}
  </g>
</svg>
`;

const target = new URL("../test/output/sandbox.svg", import.meta.url);
await writeFile(fileURLToPath(target), svg, "utf8");
console.log(`wrote ${fileURLToPath(target)} (bottleneck ${value}; right-edge arrival ${[best[3], best[7], best[11]].join(", ")})`);
