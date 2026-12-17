import topology from '../data/states-10m.json';
import { createUsMapPath, extractStateFeatures, US_MAP_HEIGHT, US_MAP_WIDTH } from '../../utils/usMap.js';
import { atlasStateId, STATE_BY_ID } from './stateAtlasData.js';

const atlasFeatures = extractStateFeatures(topology).filter(({ id }) => STATE_BY_ID.has(atlasStateId(id)));
const { projection, path } = createUsMapPath(atlasFeatures);
export const SMALL = new Set(['CT', 'DE', 'DC', 'MD', 'MA', 'NH', 'NJ', 'RI', 'VT']);
const LABEL_COORDINATES = { FL: [-81.7, 28.4], MI: [-84.7, 44.1] };
export const PLACES = atlasFeatures.map((geo) => {
  const state = STATE_BY_ID.get(atlasStateId(geo.id));
  return { ...state, outline: path.digits(1)(geo), center: LABEL_COORDINATES[state.abbr] ? projection(LABEL_COORDINATES[state.abbr]) : path.centroid(geo) };
}).filter(({ outline }) => outline);

export { US_MAP_WIDTH, US_MAP_HEIGHT };
