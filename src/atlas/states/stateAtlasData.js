import { DEFAULT_VISITED_STATES, STATE_ABBR } from '../../data/stateList.js';

const REGION_DATA = [
  ['northeast', 'Northeast', '09 CT 23 ME 25 MA 33 NH 44 RI 50 VT 34 NJ 36 NY 42 PA'],
  ['midwest', 'Midwest', '17 IL 18 IN 26 MI 39 OH 55 WI 19 IA 20 KS 27 MN 29 MO 31 NE 38 ND 46 SD'],
  ['south', 'South', '10 DE 11 DC 12 FL 13 GA 24 MD 37 NC 45 SC 51 VA 54 WV 01 AL 21 KY 28 MS 47 TN 05 AR 22 LA 40 OK 48 TX'],
  ['west', 'West', '04 AZ 08 CO 16 ID 30 MT 32 NV 35 NM 49 UT 56 WY 02 AK 06 CA 15 HI 41 OR 53 WA'],
];

export const STATE_REGIONS = REGION_DATA.map(([id, label], i) => ({ id, label, index: '0' + (i + 1) }));
const REGION_BY_ABBR = new Map(REGION_DATA.flatMap(([region, , pairs]) => [...pairs.matchAll(/(\d{2}) ([A-Z]{2})/g)].map(([, id, abbr]) => [abbr, { id, region }])));

export const STATE_ENTRIES = Object.entries(STATE_ABBR).map(([name, abbr]) => ({
  name, abbr, ...REGION_BY_ABBR.get(abbr), isState: abbr !== 'DC',
}));
export const STATE_BY_ID = new Map(STATE_ENTRIES.map((state) => [state.id, state]));
export const TONY_STATE_IDS = STATE_ENTRIES.filter(({ abbr }) => DEFAULT_VISITED_STATES.includes(abbr)).map(({ id }) => id);
export const VISITED_STATES_KEY = 'visitedStates';

export function atlasStateId(value) {
  const str = String(value);
  return /^\d{1,2}$/.test(str) ? str.padStart(2, '0') : str;
}

export function getStateProgress(ids) {
  const selected = new Set(ids.map(atlasStateId));
  const states = STATE_ENTRIES.filter((entry) => entry.isState && selected.has(entry.id));
  const regions = STATE_REGIONS.map((region) => ({
    ...region,
    total: STATE_ENTRIES.filter((entry) => entry.isState && entry.region === region.id).length,
    count: states.filter((entry) => entry.region === region.id).length,
  }));
  return { selected, count: states.length, hasDistrict: selected.has('11'), regions };
}

export function pickStateEntries(entries, { query = '', region = 'all', visitedOnly = false, selected }) {
  const needle = query.trim().toLowerCase().replace(/[.,]/g, '').replace(/\s+/g, ' ');
  const exact = entries.find(entry => entry.abbr.toLowerCase() === needle);
  const searchableTokens = {
    '11': ['washington dc', 'dc'],
    '44': ['rhode island'],
  };
  return entries.filter((entry) => {
    const matchesQuery = exact ? entry === exact : !needle || entry.name.toLowerCase().includes(needle)
      || searchableTokens[entry.id]?.some((term) => term.includes(needle));
    return matchesQuery && (region === 'all' || entry.region === region) && (!visitedOnly || selected.has(entry.id));
  });
}

export function changeLegacyStateIds(ids, id, enabled) {
  if (enabled) return ids.some((value) => atlasStateId(value) === id) ? ids : [...ids, id];
  return ids.filter((value) => atlasStateId(value) !== id);
}
