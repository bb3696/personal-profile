import { check, circle, compass, CREAM, GOLD, line, printPoster, sans, serif, text } from '../poster.js';
import { coast, NAVY } from '../posterScenes.js';
import { PLACES, SMALL, US_MAP_HEIGHT } from './stateAtlasGeometry.js';
import { getStateProgress, STATE_ENTRIES } from './stateAtlasData.js';

const WATER = '#e0ebec';
const INK = '#214d6b';
const EMPTY = '#fffaf0';

// Leader elbows in the Albers plate coordinate system keep the smallest labels offshore.
const LEADERS = {
  VT: [894, 135, 875, 72, 806, 72],
  NH: [912, 143, 898, 35, 865, 35],
  MA: [920, 170, 965, 170, 1042, 114],
  RI: [925, 184, 977, 184, 1042, 161],
  CT: [906, 193, 963, 208, 1042, 208],
  NJ: [883, 229, 956, 247, 1042, 255],
  DE: [876, 257, 948, 283, 1042, 302],
  MD: [854, 255, 934, 314, 1042, 349],
  DC: [851, 264, 910, 336, 1042, 396],
};

function coastLabels(ctx, visited) {
  for (const { id, abbr } of PLACES) {
    if (!SMALL.has(abbr)) continue;
    const [x, y, elbowX, elbowY, endX, endY] = LEADERS[abbr];
    const side = endX < x ? -1 : 1;
    line(ctx, x, y, elbowX, elbowY, '#aa6b39', 1.2);
    line(ctx, elbowX, elbowY, endX, endY, '#aa6b39', 1.2);
    circle(ctx, x, y, 3.7, EMPTY);
    circle(ctx, x, y, 2.7, '#bd652c');
    const cx = endX + 20 * side;
    ctx.fillStyle = visited.has(id) ? INK : EMPTY;
    ctx.fillRect(cx - 20, endY - 13, 40, 26);
    ctx.strokeStyle = '#587891';
    ctx.strokeRect(cx - 20, endY - 13, 40, 26);
    text(ctx, abbr, cx, endY + 5.5, sans(15, 700), visited.has(id) ? EMPTY : INK, 'center', .6);
  }
}

function plate(ctx, visited) {
  ctx.fillStyle = WATER;
  ctx.fillRect(60, 349, 1320, 754);
  ctx.strokeStyle = '#7594a3';
  ctx.strokeRect(70, 359, 1300, 734);
  for (let x = 120; x < 1370; x += 50) line(ctx, x, 359, x, 1093, '#38628118');
  for (let y = 409; y < 1093; y += 50) line(ctx, 70, y, 1370, y, '#38628118');
  ctx.save();
  ctx.translate(88, 384);
  const scale = 690 / US_MAP_HEIGHT;
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  const hatch = new Path2D();
  for (let x = -US_MAP_HEIGHT; x < 1000; x += 6) {
    hatch.moveTo(x, US_MAP_HEIGHT);
    hatch.lineTo(x + US_MAP_HEIGHT, 0);
  }
  for (const place of PLACES) {
    const outline = new Path2D(place.outline);
    const marked = visited.has(place.id);
    ctx.fillStyle = marked ? INK : EMPTY;
    ctx.fill(outline);
    if (marked) {
      ctx.save();
      ctx.clip(outline);
      ctx.strokeStyle = '#d8e9ed21';
      ctx.lineWidth = .9;
      ctx.stroke(hatch);
      ctx.restore();
    }
    ctx.strokeStyle = marked ? '#9bb7c5' : '#627e8f';
    ctx.lineWidth = 1;
    ctx.stroke(outline);
  }
  for (const { id, abbr, center: [x, y] } of PLACES) {
    if (SMALL.has(abbr)) continue;
    const island = abbr === 'HI';
    text(ctx, abbr, island ? x - 22 : x, y + (island ? 25 : 5), sans(15, 700), visited.has(id) && !island ? EMPTY : NAVY, 'center', .3);
  }
  coastLabels(ctx, visited);
  ctx.restore();
  compass(ctx, 1291, 976, 49, INK, WATER);
  text(ctx, 'N', 1291, 918, sans(15, 700), INK, 'center');
  text(ctx, 'Pacific', 156, 774, serif(21, true), '#446a7e', 'center', .7);
  text(ctx, 'Ocean', 156, 797, serif(21, true), '#446a7e', 'center', .7);
  text(ctx, 'Atlantic Ocean', 1168, 874, serif(22, true), '#446a7e', 'center', .7);
  text(ctx, 'ALBERS USA     /     ALASKA & HAWAII SHOWN AT DIFFERENT SCALES', 1340, 1067, sans(13, 600), '#426279', 'right', 1);
}

function regions(ctx, totals) {
  totals.forEach(({ label, count, total }, i) => {
    const x = 60 + i * 340;
    text(ctx, label, x, 1178, serif(38), CREAM, 'left', -.7);
    text(ctx, count + ' / ' + total, x + 300, 1176, sans(21, 600), GOLD, 'right');
    const gap = 304 / total;
    for (let j = 0; j < total; j++) {
      ctx.fillStyle = j < count ? GOLD : '#ffffff35';
      ctx.fillRect(x + j * gap, 1200, gap - 4, 8);
    }
  });
}

function register(ctx, { selected, hasDistrict }) {
  text(ctx, 'STATE REGISTER', 60, 1288, sans(17, 700), GOLD, 'left', 2.5);
  line(ctx, 263, 1282, 1070, 1282, '#fff6df65');
  text(ctx, 'Washington, DC   /   ' + (hasDistrict ? 'Visited' : 'Not visited'), 1380, 1288, sans(18, 550), CREAM, 'right');
  const states = STATE_ENTRIES.filter(place => place.isState);
  states.forEach(({ id, name }, i) => {
    const x = 60 + Math.floor(i / 10) * 270;
    const y = 1345 + i % 10 * 37;
    const visited = selected.has(id);
    if (visited) {
      check(ctx, x + 10, y - 7, 10, GOLD, NAVY);
    } else {
      circle(ctx, x + 10, y - 7, 9, '#9db5c2');
      circle(ctx, x + 10, y - 7, 7, NAVY);
    }
    text(ctx, name, x + 34, y, sans(21, visited ? 550 : 400), visited ? CREAM : '#b5cbd5');
  });
}

export async function downloadStateAtlas(visited, preview) {
  const progress = getStateProgress([...visited]);
  await printPoster({
    title: 'Fifty States', number: '02', preview, ink: NAVY, landscape: coast,
    count: progress.count, total: 50, file: 'fifty-states.png',
  }, ctx => {
    plate(ctx, progress.selected);
    regions(ctx, progress.regions);
    register(ctx, progress);
    ctx.fillStyle = '#4f7a98';
    ctx.fillRect(60, 1751, 21, 18);
    text(ctx, 'Visited', 94, 1767, sans(18), CREAM);
    ctx.fillStyle = EMPTY;
    ctx.fillRect(200, 1751, 21, 18);
    text(ctx, 'Not visited', 233, 1767, sans(18), CREAM);
    text(ctx, 'Boundaries  /  U.S. Census Bureau', 720, 1767, sans(17), '#bacdda', 'center');
  });
}
