import { getParkThumbnailPath } from '../../utils/parkImages';
import { PARK_NAMES } from '../../data/parkList';
import { downloadCanvas } from '../../utils/downloadCanvas';

// The complete passport has fixed dimensions, independent of viewport and filters.
export async function downloadParkAtlas(visited, preview) {
  const canvas = document.createElement('canvas');
  const columns = 8;
  const width = columns * 150 + 88;
  const height = 210 + Math.ceil(PARK_NAMES.length / columns) * 176;
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.fillStyle = '#f6f4eb';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#24382c';
  ctx.font = '600 13px ui-monospace, monospace';
  ctx.fillText('TONY YANG / FIELD INDEX / FOLIO 01', 52, 50);
  ctx.font = '72px Georgia, serif';
  ctx.fillText('National Parks.', 48, 134);
  ctx.textAlign = 'right';
  ctx.font = '46px Georgia, serif';
  ctx.fillText(`${visited.size} / ${PARK_NAMES.length}`, width - 52, 104);
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(preview ? 'Tony’s log' : 'My log', width - 52, 134);
  ctx.textAlign = 'left';
  ctx.font = '600 14px system-ui, sans-serif';

  // Decode one row at a time to bound peak mobile memory.
  for (let start = 0; start < PARK_NAMES.length; start += columns) {
    await Promise.all(PARK_NAMES.slice(start, start + columns).map(async (name, column) => {
      const image = new Image();
      image.src = getParkThumbnailPath(name);
      await image.decode();
      const x = 52 + column * 150;
      const y = 178 + (start / columns) * 176;
      const marked = visited.has(name);
      ctx.globalAlpha = marked ? 1 : .44;
      ctx.drawImage(image, x, y, 134, 134);
      ctx.globalAlpha = 1;
      ctx.fillStyle = marked ? '#123725' : '#52605b';
      ctx.fillText(`${marked ? '✓ ' : ''}${name}`, x, y + 154, 136);
    }));
  }
  await downloadCanvas(canvas, 'national-parks.png');
}
