import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoAlbersUsa, geoPath } from 'd3-geo';
import { TONY_STATE_IDS, STATE_BY_ID } from '../src/atlas/states/stateAtlasData.js';
const topo = JSON.parse(readFileSync(new URL('../src/atlas/data/states-10m.json', import.meta.url)));
// Simplify each shared arc once at thumbnail scale, so neighboring state borders still coincide.
function simplify(points, tolerance = 19) {
  if (points.length < 3) return points;
  const [x1, y1] = points[0],
    [x2, y2] = points.at(-1);
  const dx = x2 - x1,
    dy = y2 - y1;
  let max = tolerance * tolerance,
    index = -1;
  points.slice(1, -1).forEach(([x, y], i) => {
    const k = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
    const dist = (x - x1 - k * dx) ** 2 + (y - y1 - k * dy) ** 2;
    if (dist > max) {
      max = dist;
      index = i + 1;
    }
  });
  return index < 0
    ? [points[0], points.at(-1)]
    : [
        ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
        ...simplify(points.slice(index), tolerance),
      ];
}
topo.arcs = topo.arcs.map((arc) => {
  let x = 0,
    y = 0;
  const points = arc.map(([dx, dy]) => [(x += dx), (y += dy)]);
  const slim = simplify(points);
  if (
    slim.length < 4 &&
    points.length > 3 &&
    points[0][0] === points.at(-1)[0] &&
    points[0][1] === points.at(-1)[1]
  )
    return arc;
  return slim.map((p, i) => (i ? [p[0] - slim[i - 1][0], p[1] - slim[i - 1][1]] : p));
});
const states = feature(topo, topo.objects.states).features.filter((f) => STATE_BY_ID.has(f.id));
const projection = geoAlbersUsa().fitExtent(
  [
    [34, 12],
    [580, 266],
  ],
  { type: 'FeatureCollection', features: states },
);
const path = geoPath(projection).digits(1);
const paths = states
  .map(
    (f) =>
      '<path fill="' +
      (TONY_STATE_IDS.includes(f.id) ? '#245368' : '#b9c4b7') +
      '" d="' +
      path(f) +
      '"/>',
  )
  .join('');
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 295" role="img"><title>The United States: states in Tony’s travel log in blue</title><defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#aeb7a8" stroke-width=".6"/></pattern></defs><path fill="#e5e4d5" d="M0 0h620v295H0z"/><path fill="url(#grid)" d="M0 0h620v295H0z"/><g stroke="#f7f4e6" stroke-width=".8" stroke-linejoin="round">' +
  paths +
  '</g><g fill="#344854" font-family="monospace" font-size="8" letter-spacing="2"><text x="17" y="279">FIG. 02 / TERRITORY INDEX</text></g><g fill="none" stroke="#435b66" transform="translate(589 37)"><path d="M0-14l5 15-5-3-5 3zM0-13v21"/></g></svg>';
writeFileSync(new URL('../public/atlas/state-plate.svg', import.meta.url), svg);
