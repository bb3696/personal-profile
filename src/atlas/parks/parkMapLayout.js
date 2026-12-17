import { geoAlbersUsa, geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { parkRows } from './parkModel.js';

export const WIDTH = 880;
export const HEIGHT = 558;
export const territories = [
  { id: '60', name: 'Am. Samoa', x: 537, y: 472, w: 127, h: 72, domain: [-171.25, -14.63, -169.38, -11.00] },
  { id: '78', name: 'U.S. Virgin Is.', x: 679, y: 472, w: 135, h: 72, domain: [-65.13, 17.55, -64.38, 18.55] },
];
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
