import assert from 'node:assert/strict';
import test from 'node:test';
import {
  atlasStateId, changeLegacyStateIds, getStateProgress, pickStateEntries, STATE_ENTRIES, TONY_STATE_IDS,
} from '../src/atlas/states/stateAtlasData.js';

test('published log is 37 states plus DC, while regions cover exactly 50 states', () => {
  const p = getStateProgress(TONY_STATE_IDS);
  assert.equal(TONY_STATE_IDS.length, 38);
  assert.equal(p.count, 37);
  assert.equal(p.hasDistrict, true);
  assert.deepEqual(p.regions.map(({ total }) => total), [9, 12, 16, 13]);
  assert.equal(p.regions.reduce((known, region) => known + region.count, 0), p.count);
  assert.equal(getStateProgress(['11']).count, 0);
});

test('normalizes legacy FIPS values without changing unrelated saved entries', () => {
  assert.equal(atlasStateId(6), '06');
  assert.equal(atlasStateId('6'), '06');
  assert.equal(atlasStateId('06'), '06');
  const values = [6, '6', '06', '11', 'legacy-other', '72'];
  const p = getStateProgress(values);
  assert.equal(p.count, 1);
  assert.equal(p.hasDistrict, true);
  assert.deepEqual(changeLegacyStateIds(values, '06', false), ['11', 'legacy-other', '72']);
  assert.strictEqual(changeLegacyStateIds(values, '06', true), values);
  assert.deepEqual(changeLegacyStateIds(values, '10', true), [...values, '10']);
});

test('combines search, Census regions and visited filters', () => {
  const selected = getStateProgress(TONY_STATE_IDS).selected;
  const find = (filters) => pickStateEntries(STATE_ENTRIES, { selected, ...filters });
  assert.deepEqual(find({ query: 'Washington, DC', region: 'south', visitedOnly: true }).map(({ abbr }) => abbr), ['DC']);
  assert.deepEqual(find({ query: 'D.C.' }).map(({ abbr }) => abbr), ['DC']);
  assert.deepEqual(find({ query: 'VT', region: 'northeast', visitedOnly: true }), []);
  assert.deepEqual(find({ query: 'VT', region: 'northeast' }).map(({ abbr }) => abbr), ['VT']);
  assert.deepEqual(find({ query: 'AK', region: 'west' }).map(({ abbr }) => abbr), ['AK']);
  assert.equal(find({ region: 'west' }).length, 13);
});

test('postal abbreviations take priority over ambiguous partial matches', () => {
  for (const entry of STATE_ENTRIES) {
    const result = pickStateEntries(STATE_ENTRIES, { query: entry.abbr.toLowerCase() });
    assert.deepEqual(result.map(item => item.abbr), [entry.abbr]);
  }
});
