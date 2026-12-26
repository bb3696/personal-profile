import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { makeParkGeometry, territories } from '../src/atlas/parks/parkMapLayout.js';
import { DEFAULT_VISITED, PARK_NAMES } from '../src/data/parkList.js';
import { filterParkRows, formatCoordinates, parkRows, parkStates } from '../src/atlas/parks/parkModel.js';

const noFilters = { search: '', region: '', state: '', status: '', sort: 'az' };

test('every existing national park and the new catalog designation has a mapped identity', () => {
  assert.equal(new Set(PARK_NAMES).size, PARK_NAMES.length);
  assert.equal(PARK_NAMES.length, 64);
  assert.deepEqual(parkRows.map(({ name }) => name), PARK_NAMES);
  assert.equal(DEFAULT_VISITED.length, 32);
  assert.ok(DEFAULT_VISITED.every((name) => PARK_NAMES.includes(name)));
  assert.ok(!DEFAULT_VISITED.includes('Chiricahua'));
  for (const park of parkRows) {
    const [longitude, latitude] = park.coordinates;
    assert.ok(park.states.length && park.regions.length && park.code);
    assert.ok(Number.isFinite(longitude) && longitude >= -180 && longitude <= 180);
    assert.ok(Number.isFinite(latitude) && latitude >= -90 && latitude <= 90);
  }
});

test('search accepts aliases, partial terms and diacritics without mutating the baseline', () => {
  const locate = (search) => filterParkRows(parkRows, new Set(), { ...noFilters, search }).map((park) => park.name);
  assert.deepEqual(locate('HALEAKALA'), ['Haleakalā']);
  assert.deepEqual(locate('hawaii volcanoes'), ["Hawai'i Volcanoes"]);
  assert.deepEqual(locate('American Samoa'), ['American Samoa']);
  assert.deepEqual(locate('Wrangell-St Elias'), ['Wrangell–St. Elias']);
  assert.deepEqual(locate('Hawaiʻi Volcanoes'), ["Hawai'i Volcanoes"]);
  assert.deepEqual(locate('ca'), parkRows.filter(park => park.states.includes('CA')).map(park => park.name));
  assert.deepEqual(locate('zzz'), []);
  assert.deepEqual(parkRows.map(({ name }) => name), PARK_NAMES);
});

test('state, region and visit filters intersect, including territories and multi-state parks', () => {
  const visited = new Set(['Yellowstone', 'Yosemite', 'American Samoa']);
  const locate = (filters) => filterParkRows(parkRows, visited, { ...noFilters, ...filters }).map((park) => park.name);
  assert.ok(parkStates.includes('AS') && parkStates.includes('VI'));
  assert.deepEqual(locate({ region: 'U.S. territories', status: 'unvisited' }), ['Virgin Islands']);
  assert.deepEqual(locate({ region: 'West', state: 'MT', status: 'visited' }), ['Yellowstone']);
  assert.deepEqual(locate({ region: 'West', state: 'CA', status: 'visited' }), ['Yosemite']);
  assert.deepEqual(locate({ state: 'AS', sort: 'za' }), ['American Samoa']);
});

test('reference coordinates use the correct hemispheres', () => {
  assert.equal(formatCoordinates([-169.85, -14.23]), '14.23° S · 169.85° W');
  assert.equal(formatCoordinates([70.234, 50]), '50.00° N · 70.23° E');
  assert.equal(formatCoordinates(), '');
});


test('territory insets never enclose mainland, Alaska or Hawaiʻi park markers', () => {
  const topology = JSON.parse(readFileSync(new URL('../src/atlas/data/states-10m.json', import.meta.url)));
  const geometry = makeParkGeometry(topology);
  assert.equal(geometry.resolvedMarkers.size, PARK_NAMES.length);
  const inFrame = ({ x, y }, frame) =>
    x >= frame.x && x <= frame.x + frame.w && y >= frame.y && y <= frame.y + frame.h;
  for (const park of parkRows) {
    const mark = geometry.resolvedMarkers.get(park.name);
    const expected = park.states.includes('AS') ? [territories[0]] : park.states.includes('VI') ? [territories[1]] : [];
    assert.deepEqual(territories.filter((inset) => inFrame(mark, inset)), expected, park.name);
  }
});
