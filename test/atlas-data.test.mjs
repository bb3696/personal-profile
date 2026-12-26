import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { geoAlbersUsa } from 'd3-geo';
import { feature } from 'topojson-client';
import { PARK_MEDIA } from '../src/atlas/data/atlasMedia.js';
import { PARK_LOCATIONS } from '../src/atlas/data/parkLocations.js';
import { DEFAULT_VISITED, PARK_NAMES } from '../src/data/parkList.js';
import { getParkThumbnailFilename } from '../src/utils/parkImages.js';
import sharp from 'sharp';
import { DEFAULT_VISITED_STATES, STATE_ABBR } from '../src/data/stateList.js';

const repoFile = (name) => new URL(`../${name}`, import.meta.url);
const stateTopologyFile = readFileSync(repoFile('src/atlas/data/states-10m.json'));
const topology = JSON.parse(stateTopologyFile);
const stateShapes = feature(topology, topology.objects.states).features;

test('preserves the 32 recorded preset parks and appends the 64th park to the catalog only', () => {
  assert.equal(PARK_NAMES.length, 64);
  assert.deepEqual(DEFAULT_VISITED, [
    'Acadia', 'Arches', 'Badlands', 'Black Canyon', 'Bryce Canyon', 'Canyonlands', 'Capitol Reef', 'Congaree',
    'Crater Lake', 'Death Valley', 'Everglades', 'Gateway Arch', 'Grand Canyon', 'Grand Teton',
    'Great Sand Dunes', 'Great Smoky Mountains', 'Indiana Dunes', 'Joshua Tree', 'Kings Canyon', 'Mammoth Cave',
    'Mesa Verde', 'Mount Rainier', 'North Cascades', 'Olympic', 'Pinnacles', 'Rocky Mountain', 'Saguaro',
    'Sequoia', 'Wind Cave', 'Yellowstone', 'Yosemite', 'Zion',
  ]);
  assert.equal(new Set(PARK_NAMES).size, PARK_NAMES.length);
  assert.deepEqual(new Set(Object.keys(PARK_LOCATIONS)), new Set(PARK_NAMES));
  assert.equal(PARK_LOCATIONS.Chiricahua.code, 'chir');
});

test('uses geographically valid park reference points and keeps Alaska, Hawaiʻi and territories', () => {
  const albers = geoAlbersUsa();
  const allowed = new Set([...Object.values(STATE_ABBR), 'AS', 'VI']);
  for (const [name, { coordinates: [lon, lat], states, source }] of Object.entries(PARK_LOCATIONS)) {
    assert.ok(Number.isFinite(lon) && lon >= -180 && lon <= 180, name);
    assert.ok(Number.isFinite(lat) && lat >= -90 && lat <= 90, name);
    assert.ok(states.length && states.every((s) => allowed.has(s)), name);
    assert.equal(new URL(source).hostname, 'www.nps.gov', name);
    if (!states.some((s) => s === 'AS' || s === 'VI')) assert.ok(albers([lon, lat]), name);
  }
  assert.deepEqual(PARK_LOCATIONS.Denali.states, ['AK']);
  assert.deepEqual(PARK_LOCATIONS['Haleakalā'].states, ['HI']);
  assert.deepEqual(PARK_LOCATIONS['American Samoa'].states, ['AS']);
  assert.deepEqual(PARK_LOCATIONS['Virgin Islands'].states, ['VI']);
  assert.notDeepEqual(PARK_LOCATIONS.Sequoia.coordinates, PARK_LOCATIONS['Kings Canyon'].coordinates);
});

test('vendors the pinned Census state geography with names, insets and distributed license', () => {
  assert.equal(createHash('sha256').update(stateTopologyFile).digest('hex'), 'd76b391ccfa8bff601d51e3e3da5d43a89fa46cd5caca72ce731b383be5596d0');
  const byName = new Map(stateShapes.map((shape) => [shape.properties.name, shape]));
  for (const name of Object.keys(STATE_ABBR)) assert.ok(byName.has(name), name);
  assert.equal(byName.get('Alaska').id, '02');
  assert.equal(byName.get('Hawaii').id, '15');
  assert.equal(byName.get('District of Columbia').id, '11');
  assert.equal(DEFAULT_VISITED_STATES.length, 38);
  assert.ok(DEFAULT_VISITED_STATES.includes('DC'));
  assert.match(readFileSync(repoFile('public/atlas/us-atlas-LICENSE.txt'), 'utf8'), /Michael Bostock/);
});

test('every park has a unique credited photograph, responsive sizes and a local fallback', async () => {
  assert.deepEqual(Object.keys(PARK_MEDIA).sort(), [...PARK_NAMES].sort());
  assert.equal(new Set(Object.values(PARK_MEDIA).map(photo => photo.original)).size, PARK_NAMES.length);
  for (const [park, photo] of Object.entries(PARK_MEDIA)) {
    assert.ok(photo.alt.trim(), park);
    const fallback = readFileSync(repoFile(`public/thumbnails/${getParkThumbnailFilename(park)}`));
    assert.equal((await sharp(fallback).metadata()).format, 'jpeg', park);
    for (const [file, width, height] of [
      [photo.small, photo.smallWidth, photo.smallHeight],
      [photo.webp, photo.width, photo.height],
      ...(photo.medium ? [[photo.medium, photo.mediumWidth]] : []),
    ]) {
      assert.match(file, /^atlas\/photos\/[a-z0-9-]+\.webp$/);
      const bytes = readFileSync(repoFile(`public/${file}`));
      const meta = await sharp(bytes).metadata();
      assert.equal(meta.format, 'webp', file);
      assert.equal(meta.width, width, file);
      if (height) assert.equal(meta.height, height, file);
    }
    assert.ok(photo.smallWidth < photo.width && photo.smallHeight < photo.height, park);
    assert.match(photo.credit, /^NPS\b/);
    assert.match(photo.license, /^Public domain/);
    assert.equal(new URL(photo.source).hostname, 'www.nps.gov');
  }
  assert.ok(readFileSync(repoFile('public/atlas/photos/yosemite.webp')).length < 155_000);
});
