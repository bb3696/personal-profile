import { geoAlbersUsa, geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { parkRows } from './parkModel.js';

export const WIDTH = 880;
export const HEIGHT = 558;
export const territories = [
  { id: '60', name: 'Am. Samoa', x: 537, y: 472, w: 127, h: 72, domain: [-171.25, -14.63, -169.38, -11.00] },
  { id: '78', name: 'U.S. Virgin Is.', x: 679, y: 472, w: 135, h: 72, domain: [-65.13, 17.55, -64.38, 18.55] },
];

// Keep dense clusters selectable without changing the geographic coordinates.
// Work in screen-facing SVG units so markers move back towards their locations on zoom.
export function layoutParkMarkers(markers, zoom) {
  const points = Array.from(markers, ([name, { x, y }]) => ({ name, x: x * zoom, y: y * zoom }));
  const spacing = 18;
  for (let pass = 0; pass < 12; pass++) {
    let settled = true;
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      for (let j = 0; j < i; j++) {
        const b = points[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance >= spacing - 0.01) continue;
        const angle = Math.atan2(a.y - b.y, a.x - b.x);
        const shift = (spacing - distance) / 2;
        a.x += Math.cos(angle) * shift;
        a.y += Math.sin(angle) * shift;
        b.x -= Math.cos(angle) * shift;
        b.y -= Math.sin(angle) * shift;
        settled = false;
      }
    }
    if (settled) break;
  }
  return new Map(points.map(point => {
    let radius = 18;
    for (const other of points) {
      if (other !== point) radius = Math.min(radius, Math.hypot(point.x - other.x, point.y - other.y) / 2);
    }
    return [point.name, { x: point.x / zoom, y: point.y / zoom, radius }];
  }));
}

export function makeParkGeometry(topology) {
  const features = feature(topology, topology.objects.states).features;
  const domestic = features.filter(({ id }) => Number(id) < 60);
  const projection = geoAlbersUsa().fitExtent([[29, 33], [829, 459]], { type: 'FeatureCollection', features: domestic });
  const drawDomestic = geoPath(projection).digits(2);
  const domesticPaths = domestic.map((state) => [state.id, drawDomestic(state)]);
  const insetEntries = territories.map((inset) => {
    const [west, south, east, north] = inset.domain;
    const bounds = { type: 'MultiPoint', coordinates: [[west, south], [east, north]] };
    const project = geoMercator().fitExtent([[inset.x + 5, inset.y + 5], [inset.x + inset.w - 5, inset.y + inset.h - 18]], bounds);
    return { ...inset, project, path: geoPath(project).digits(2)(features.find(({ id }) => String(id) === inset.id)) };
  });
  const resolvedMarkers = new Map(parkRows.flatMap((park) => {
    if (!park.coordinates) return [];
    const project = park.states?.includes('AS') ? insetEntries[0].project : park.states?.includes('VI') ? insetEntries[1].project : projection;
    const point = project(park.coordinates);
    return point ? [[park.name, { x: point[0], y: point[1] }]] : [];
  }));

  return { domesticPaths, insetEntries, resolvedMarkers };
}
