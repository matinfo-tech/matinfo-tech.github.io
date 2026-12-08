// Draws the masthead contour lines as true vector curves (src/assets/contours.svg).
// Each ring is a circle whose radius varies with the direction: a few slow waves give
// the egg shape of the centre, faster ones give the ripples of the outer rings.
// The curves are written as Béziers, so they stay sharp at any size.
// Run again to change the shape: npm run contours
import { writeFile } from 'node:fs/promises';

const OUT = new URL('../src/assets/contours.svg', import.meta.url).pathname;
const SIZE = 600;
const CENTER = { x: 345, y: 300 };
const FIRST_RADIUS = 18;
const RING_GAP = 24;
const RING_COUNT = 12; // the largest ring must stay inside the left edge, or it shows a straight cut
const STROKE = '#00e59c';

// One wave per line: lobes around the ring, height as a share of the radius,
// phase (radians), and twist (how far the lobes turn from one ring to the next).
// The heights are small enough for the rings never to cross.
const WAVES = [
  { lobes: 2, height: 0.07, phase: 0.4, twist: 0.0012 },
  { lobes: 3, height: 0.075, phase: 2.6, twist: -0.001 },
  { lobes: 5, height: 0.032, phase: 1.1, twist: 0.0016 },
  { lobes: 8, height: 0.024, phase: 4.3, twist: -0.0012 },
  { lobes: 11, height: 0.011, phase: 0.2, twist: 0.0009 },
];

/** The fast waves fade in with the radius, so the centre stays a smooth egg. */
function fadeIn(lobes, radius) {
  if (lobes <= 3) return 1;
  return Math.min(1, radius / (lobes * 14));
}

function ringPoint(radius, angle) {
  let distance = radius;
  for (const { lobes, height, phase, twist } of WAVES) {
    distance += radius * height * fadeIn(lobes, radius) * Math.cos(lobes * angle + phase + twist * radius * lobes);
  }
  return { x: CENTER.x + distance * Math.cos(angle), y: CENTER.y + distance * Math.sin(angle) };
}

const round = (value) => Math.round(value * 10) / 10;

/** A closed smooth path through the points (Catmull-Rom spline written as cubic Béziers). */
function closedPath(points) {
  const count = points.length;
  const at = (index) => points[(index + count) % count];
  let path = `M${round(points[0].x)} ${round(points[0].y)}`;
  for (let index = 0; index < count; index++) {
    const [before, from, to, after] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
    const c1 = { x: from.x + (to.x - before.x) / 6, y: from.y + (to.y - before.y) / 6 };
    const c2 = { x: to.x - (after.x - from.x) / 6, y: to.y - (after.y - from.y) / 6 };
    path += `C${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(to.x)} ${round(to.y)}`;
  }
  return `${path}Z`;
}

const paths = Array.from({ length: RING_COUNT }, (_, ring) => {
  const radius = FIRST_RADIUS + ring * RING_GAP;
  const count = Math.max(44, Math.round(radius / 3));
  const points = Array.from({ length: count }, (_, index) => ringPoint(radius, (2 * Math.PI * index) / count));
  return `<path d="${closedPath(points)}"/>`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" fill="none" stroke="${STROKE}" stroke-width="1">${paths.join('')}</svg>\n`;
await writeFile(OUT, svg);
console.log(`Contours written to src/assets/contours.svg (${svg.length} bytes)`);
