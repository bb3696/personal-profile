import { PARK_NAMES, DEFAULT_VISITED } from '../../data/parkList.js';
import { STATE_ABBR } from '../../data/stateList.js';
import { PARK_LOCATIONS } from '../data/parkLocations.js';

export const TONY_PARK_COUNT = DEFAULT_VISITED.length;
export const PARK_REGIONS = [
  ['Northeast', 'CT ME MA NH RI VT NJ NY PA'],
  ['Midwest', 'IL IN MI OH WI IA KS MN MO NE ND SD'],
  ['South', 'DE DC FL GA MD NC SC VA WV AL KY MS TN AR LA OK TX'],
  ['West', 'AZ CO ID MT NV NM UT WY AK CA HI OR WA'],
  ['U.S. territories', 'AS VI'],
];

const namesByCode = Object.fromEntries(Object.entries(STATE_ABBR).map(([name, code]) => [code, name]));
Object.assign(namesByCode, { AS: 'American Samoa', VI: 'U.S. Virgin Islands' });

export const stateName = (code) => namesByCode[code] ?? code;

export const normalizeSearch = value => value.normalize('NFKD')
  .replace(/\p{Mark}/gu, '').toLowerCase().replace(/['’‘ʻ.]/g, '').replace(/[-–—]/g, ' ').trim();

export const parkRows = PARK_NAMES.map((name, index) => {
  const location = PARK_LOCATIONS[name];
  const regions = PARK_REGIONS.filter(([, codes]) => location?.states.some((code) => codes.split(' ').includes(code))).map(([label]) => label);
  const aliases = (location?.states ?? []).flatMap(code => [code, stateName(code)]);
  const searchText = normalizeSearch([name, 'national park', ...aliases, ...regions].join(' '));
  return { name, index: index + 1, ...location, regions, searchText };
});

export const parkStates = [...new Set(parkRows.flatMap((park) => park.states ?? []))]
  .sort((a, b) => stateName(a).localeCompare(stateName(b)));

export function filterParkRows(rows, visited, { search, region, state, status, sort }) {
  const needle = normalizeSearch(search);
  const code = needle.toUpperCase();
  const byState = parkStates.includes(code);
  const terms = needle.split(/\s+/);
  const result = rows.filter((park) => {
    const matches = byState ? park.states.includes(code) : terms.every(term => park.searchText.includes(term));
    return matches &&
      (!region || park.regions.includes(region)) &&
      (!state || park.states?.includes(state)) &&
      (!status || visited.has(park.name) === (status === 'visited'));
  });

  if (sort === 'za') return result.reverse();
  if (sort === 'visited') return result.sort((a, b) => Number(visited.has(b.name)) - Number(visited.has(a.name)));
  if (sort === 'region') return result.sort((a, b) => (a.regions[0] ?? '').localeCompare(b.regions[0] ?? '') || a.name.localeCompare(b.name));

  return result;
}

export function formatCoordinates(coordinates) {
  if (!coordinates) return '';
  const [lon, lat] = coordinates;
  return `${Math.abs(lat).toFixed(2)}° ${lat < 0 ? 'S' : 'N'} · ${Math.abs(lon).toFixed(2)}° ${lon < 0 ? 'W' : 'E'}`;
}
