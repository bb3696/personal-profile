import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { routeMeta } from '../src/data/routeMetadata.js';
import { DEFAULT_VISITED, PARK_NAMES } from '../src/data/parkList.js';
import { DEFAULT_VISITED_STATES } from '../src/data/stateList.js';
import {
  TONY_STATE_IDS,
  STATE_ENTRIES,
  getStateProgress,
  pickStateEntries,
  changeLegacyStateIds,
} from '../src/atlas/states/stateAtlasData.js';
import { filterParkRows, parkRows } from '../src/atlas/parks/parkModel.js';

test('the 50-state completion denominator never counts the federal district', () => {
  const p = getStateProgress(TONY_STATE_IDS);
  assert.equal(DEFAULT_VISITED_STATES.length, 38);
  assert.equal(p.count, 37);
  assert.equal(p.hasDistrict, true);
  assert.equal(Math.round((p.count / 50) * 100), 74);
  assert.equal(
    p.regions.reduce((n, r) => n + r.count, 0),
    37,
  );
  assert.deepEqual(getStateProgress(['11', '06', 6, '??']).count, 1);
  assert.equal(getStateProgress(['11']).count, 0);
});
test('partial legacy state lists retain every untouched representation including unknown IDs', () => {
  const seed = [6, '11', '99', 'legacy'];
  assert.deepEqual(changeLegacyStateIds(seed, '06', true), seed);
  assert.deepEqual(changeLegacyStateIds(seed, '11', false), [6, '99', 'legacy']);
  assert.equal(seed.length, 4);
});
test('search, status, and location filters intersect; editorial images never imply a visit', () => {
  const visited = new Set(DEFAULT_VISITED);
  const opts = { search: '', region: '', state: '', status: '', sort: 'az' };
  assert.equal(filterParkRows(parkRows, visited, { ...opts, status: 'visited' }).length, 32);
  assert.equal(filterParkRows(parkRows, visited, opts).length, 64);
  assert.equal(
    filterParkRows(parkRows, visited, { ...opts, search: 'Chiricahua', status: 'visited' }).length,
    0,
  );
  assert.ok(filterParkRows(parkRows, visited, { ...opts, search: 'Haleakala', state: 'HI' }).length);
  assert.ok(PARK_NAMES.includes('Wrangell–St. Elias'));
  const p = getStateProgress(TONY_STATE_IDS);
  assert.deepEqual(
    pickStateEntries(STATE_ENTRIES, { query: 'D.C.', selected: p.selected }).map((s) => s.abbr),
    ['DC'],
  );
});
test('every direct route has independent and slash-stable metadata', () => {
  assert.match(routeMeta('/parks/').title, /National Parks/);
  assert.match(routeMeta('/usmap').title, /Fifty States/);
  assert.equal(new Set(['/', '/projects', '/parks', '/usmap'].map((p) => routeMeta(p).title)).size, 4);
});
test('the generated thumbnail has 50 states plus the district and remains compact', () => {
  const svg = readFileSync(new URL('../public/atlas/state-plate.svg', import.meta.url), 'utf8');
  assert.equal((svg.match(/<path fill="#(?:245368|b9c4b7)" d=/g) || []).length, 51);
  assert.ok(svg.length < 70000, svg.length + ' bytes');
});
