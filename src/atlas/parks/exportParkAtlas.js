import { getParkThumbnailPath } from '../../utils/parkImages.js';
import { PARK_MEDIA } from '../data/atlasMedia.js';
import { check, circle, CREAM, GOLD, printPoster, sans, text } from '../poster.js';
import { FOREST, mountains } from '../posterScenes.js';
import { parkRows } from './parkModel.js';

const COLUMNS = 8;
const STAMP = 152;
const PHOTO_HEIGHT = 97;
const PHOTO_WIDTH = STAMP - 18;

async function loadPhoto(name) {
  const photo = PARK_MEDIA[name];
  const photograph = photo?.small && import.meta.env.BASE_URL + photo.small;
  for (const src of [photograph, getParkThumbnailPath(name)]) {
    if (!src) continue;
    const image = new Image();
    image.src = src;
    try {
      await image.decode();
      return { image, isPhoto: src === photograph };
    } catch {
      // One unavailable park must not prevent the rest of the passport from printing.
    }
  }
  return { image: null, isPhoto: false };
}

function drawPhoto(ctx, image, visited, code) {
  ctx.save();
  ctx.translate(9, 9);
  if (image) {
    const scale = Math.max(PHOTO_WIDTH / image.width, PHOTO_HEIGHT / image.height);
    const w = PHOTO_WIDTH / scale;
    const h = PHOTO_HEIGHT / scale;
    ctx.drawImage(image, (image.width - w) / 2, (image.height - h) / 2, w, h, 0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
    if (!visited) {
      ctx.globalCompositeOperation = 'color';
      ctx.fillStyle = '#91a499';
      ctx.fillRect(0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#a6b8a978';
      ctx.fillRect(0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
    }
  } else {
    ctx.fillStyle = visited ? '#34665a' : '#859989';
    ctx.fillRect(0, 0, PHOTO_WIDTH, PHOTO_HEIGHT);
    text(ctx, code.toUpperCase(), PHOTO_WIDTH / 2, 57, sans(24, 650), CREAM, 'center', 2);
  }
  const shade = ctx.createLinearGradient(0, 56, 0, PHOTO_HEIGHT);
  shade.addColorStop(0, '#0d201e00');
  shade.addColorStop(1, '#0d201eac');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 56, PHOTO_WIDTH, PHOTO_HEIGHT - 56);
  ctx.restore();
}

function caption(ctx, name, color) {
  const font = sans(15, 650);
  ctx.font = font;
  ctx.letterSpacing = '0px';
  if (ctx.measureText(name).width <= PHOTO_WIDTH) {
    text(ctx, name, STAMP / 2, 134, font, color, 'center');
    return;
  }
  const words = name.split(' ');
  let split = 1;
  let best = Infinity;
  for (let i = 1; i < words.length; i++) {
    const width = Math.max(ctx.measureText(words.slice(0, i).join(' ')).width, ctx.measureText(words.slice(i).join(' ')).width);
    if (width < best) {
      split = i;
      best = width;
    }
  }
  text(ctx, words.slice(0, split).join(' '), STAMP / 2, 124, font, color, 'center');
  text(ctx, words.slice(split).join(' '), STAMP / 2, 141, font, color, 'center');
}

function stamp(ctx, park, image, visited) {
  ctx.fillStyle = visited ? CREAM : '#bbcabd';
  ctx.fillRect(0, 0, STAMP, STAMP);
  for (let i = 0; i < 16; i++) {
    const position = (i + .5) * STAMP / 16;
    circle(ctx, position, 0, 2.65, FOREST);
    circle(ctx, position, STAMP, 2.65, FOREST);
    circle(ctx, 0, position, 2.65, FOREST);
    circle(ctx, STAMP, position, 2.65, FOREST);
  }
  drawPhoto(ctx, image, visited, park.code);
  text(ctx, park.states.join(' · '), 16, 99, sans(12, 700), '#ffffff', 'left', 1);
  if (visited) {
    circle(ctx, 126, 26, 14, FOREST);
    check(ctx, 126, 26, 12, GOLD, FOREST);
  }
  caption(ctx, park.name, visited ? '#132c26' : '#344d43');
}

export async function downloadParkAtlas(visited, preview) {
  await printPoster({
    title: 'National Parks', number: '01', preview, ink: FOREST, landscape: mountains,
    count: parkRows.filter(park => visited.has(park.name)).length, total: parkRows.length,
    file: 'national-parks.png',
  }, async ctx => {
    ctx.imageSmoothingQuality = 'high';
    let hasPhotos = false;
    // Only decode one strip at a time to limit peak memory on phones.
    for (let i = 0; i < parkRows.length; i += COLUMNS) {
      await Promise.all(parkRows.slice(i, i + COLUMNS).map(async (park, col) => {
        const { image, isPhoto } = await loadPhoto(park.name);
        if (isPhoto) hasPhotos = true;
        ctx.save();
        ctx.translate(60 + col * 167, 349 + i / COLUMNS * 170);
        stamp(ctx, park, image, visited.has(park.name));
        ctx.restore();
      }));
    }
    check(ctx, 71, 1761, 11, GOLD, FOREST);
    text(ctx, 'Visited', 93, 1767, sans(18), CREAM);
    ctx.fillStyle = '#aabcb1';
    ctx.fillRect(200, 1752, 18, 18);
    text(ctx, 'Not visited', 231, 1767, sans(18), CREAM);
    const credit = hasPhotos ? 'Photography  /  National Park Service' : 'National park register';
    text(ctx, credit, 720, 1767, sans(17), '#cad8cc', 'center');
  });
}
