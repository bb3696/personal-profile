import { geoAlbersUsa, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

export const US_MAP_WIDTH = 975;
export const US_MAP_HEIGHT = 610;

export function extractStateFeatures(topology) {
  if (!topology?.objects?.states) {
    return [];
  }

  return feature(topology, topology.objects.states).features;
}

export function createUsMapPath(features) {
  const projection = geoAlbersUsa();

  if (features?.length > 0) {
    projection.fitSize(
      [US_MAP_WIDTH, US_MAP_HEIGHT],
      { type: 'FeatureCollection', features },
    );
  }

  return {
    projection,
    path: geoPath(projection),
  };
}
