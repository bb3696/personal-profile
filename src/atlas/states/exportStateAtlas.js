import { PLACES, SMALL, US_MAP_WIDTH, US_MAP_HEIGHT } from './stateAtlasGeometry.js';
import { getStateProgress, STATE_ENTRIES } from './stateAtlasData.js';

const WIDTH = 1200;

export async function downloadStateAtlas(visited) {
  const entries = STATE_ENTRIES.filter(({ id }) => visited.has(id));
  const { count, hasDistrict } = getStateProgress([...visited]);
  const height = 865 + Math.max(1, Math.ceil(entries.length / 4)) * 25;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable');
  ctx.scale(2, 2);
  ctx.fillStyle = '#f8f5ed';
  ctx.fillRect(0, 0, WIDTH, height);

  ctx.fillStyle = '#244c70';
  ctx.font = '600 13px ui-monospace,monospace';
  ctx.fillText('TONY YANG / FIELD INDEX / FOLIO 02', 52, 54);
  ctx.font = '78px Georgia,serif';
  ctx.fillText('Fifty States.', 47, 146);
  ctx.textAlign = 'right';
  ctx.font = '50px Georgia,serif';
  ctx.fillText(`${count} / 50`, WIDTH - 52, 119);
  ctx.font = '600 15px system-ui,sans-serif';
  ctx.fillText(hasDistrict ? 'States visited + Washington, DC' : 'States visited', WIDTH - 52, 147);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#e5edf1';
  ctx.fillRect(52, 179, WIDTH - 104, 560);
  function rule(y) {
    ctx.strokeStyle = '#8296a6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(52, y);
    ctx.lineTo(WIDTH - 52, y);
    ctx.stroke();
  }
  rule(179);
  rule(739);

  const scale = 532 / US_MAP_HEIGHT;
  ctx.save();
  ctx.translate((WIDTH - US_MAP_WIDTH * scale) / 2, 190);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  for (const place of PLACES) {
    const outline = new Path2D(place.outline);
    ctx.fillStyle = visited.has(place.id) ? '#294968' : '#d0dbe3';
    ctx.strokeStyle = visited.has(place.id) ? '#a9bfcd' : '#48647b';
    ctx.lineWidth = .9;
    ctx.fill(outline);
    ctx.stroke(outline);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 13px ui-monospace,monospace';
  for (const place of PLACES) {
    if (SMALL.has(place.abbr)) continue;
    ctx.fillStyle = visited.has(place.id) ? '#fffefa' : '#233b52';
    ctx.fillText(place.abbr, ...place.center);
  }
  ctx.restore();

  ctx.fillStyle = '#244c70';
  ctx.font = '600 13px ui-monospace,monospace';
  ctx.fillText('DARK: VISITED   LIGHT: NOT VISITED   /   U.S. CENSUS BUREAU · ALBERS COMPOSITE', 52, 763);
  ctx.font = '37px Georgia,serif';
  ctx.fillText('Travel log', 52, 825);
  ctx.font = '14px system-ui,sans-serif';
  if (!entries.length) ctx.fillText('No visits are recorded in this log.', 52, 854);
  entries.forEach(({ name, abbr }, i) => {
    ctx.fillText(`${abbr}  ${name}`, 52 + (i % 4) * 275, 854 + Math.floor(i / 4) * 25);
  });
  const blob = await new Promise((resolve, reject) => canvas.toBlob((data) => {
    if (data) resolve(data);
    else reject(new Error('PNG encoding failed'));
  }, 'image/png'));
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'u-s-states-export-landscape.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
