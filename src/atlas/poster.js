import { downloadCanvas } from '../utils/downloadCanvas.js';

// Both plates use the same 4:5 print grid, independent of the viewport and pixel ratio.
export const WIDTH = 1440;
const HEIGHT = 1800;
export const CREAM = '#fff6df';
export const GOLD = '#f6c570';
export const sans = (size, weight = 500) => `${weight} ${size}px Inter, Arial, sans-serif`;
export const serif = (size, italic = false) => `${italic ? 'italic ' : ''}450 ${size}px "Newsreader Atlas", Georgia, serif`;

export function text(ctx, value, x, y, font, color, align = 'left', spacing = 0) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.letterSpacing = spacing + 'px';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

export function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function check(ctx, x, y, radius, fill, ink) {
  circle(ctx, x, y, radius, fill);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius / 10, radius / 10);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.25;
  ctx.strokeStyle = ink;
  ctx.stroke(new Path2D('M-4.7 0 L-1.4 3.3 L4.8 -3.5'));
  ctx.restore();
}

export function compass(ctx, x, y, radius, ink, paper) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius / 50, radius / 50);
  circle(ctx, 0, 0, 38, ink);
  circle(ctx, 0, 0, 36, paper);
  for (let i = 0; i < 8; i++) {
    const end = i % 2 ? 26 : 50;
    ctx.fillStyle = ink;
    ctx.fill(new Path2D(`M-7 7 L0 -${end} L7 7Z`));
    ctx.fillStyle = paper;
    ctx.fill(new Path2D(`M0 0 L0 -${end - 10} L5 -5Z`));
    ctx.rotate(Math.PI / 4);
  }
  circle(ctx, 0, 0, 4, ink);
  ctx.restore();
}

function masthead(ctx, { title, count, total, preview, ink }) {
  compass(ctx, 81, 65, 25, GOLD, ink);
  text(ctx, 'FIELD ATLAS', 122, 71, sans(17, 700), GOLD, 'left', 3);
  line(ctx, 284, 54, 284, 76, '#fff6df70');
  text(ctx, preview ? 'TONY YANG’S TRAVEL LOG' : 'MY TRAVEL LOG', 309, 71, sans(16, 550), CREAM, 'left', 2);
  const [first, second] = title.split(' ');
  const draw = (word, x, italic, color) => {
    text(ctx, word, x, 194, serif(116, italic), color, 'left', -4.5);
    return x + ctx.measureText(word).width;
  };
  const next = draw(first, 55, false, CREAM);
  draw('.', draw(second, next + 20, true, CREAM) + 3, false, GOLD);
  text(ctx, String(count), 60, 276, serif(49), GOLD, 'left', -1.5);
  const end = 60 + ctx.measureText(String(count)).width;
  text(ctx, `of ${total} visited`, end + 13, 275, sans(23, 500), CREAM);
  const gap = 320 / total;
  for (let i = 0; i < total; i++) {
    ctx.fillStyle = i < count ? GOLD : '#fff6df42';
    ctx.fillRect(292 + i * gap, 253, gap - 2, 20);
  }
  text(ctx, Math.round(count * 100 / total) + '%', 630, 272, sans(22, 600), GOLD);
}

// Fonts and drawing code are loaded only on export. A blocked font can fall back to a system face.
export async function printPoster(options, draw) {
  const { ink, number, file } = options;
  await Promise.allSettled([serif(116), serif(116, true), sans(16)].map(font => document.fonts.load(font)));
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * 2;
  canvas.height = HEIGHT * 2;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas is unavailable');
  try {
    ctx.scale(2, 2);
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, 330);
    ctx.clip();
    options.landscape(ctx);
    ctx.restore();
    masthead(ctx, options);
    await draw(ctx);
    line(ctx, 60, 1718, WIDTH - 60, 1718, '#fff6df60');
    text(ctx, `UNITED STATES    /    FOLIO  ${number}`, WIDTH - 60, 1767, sans(15, 650), GOLD, 'right', 2);
    await downloadCanvas(canvas, file);
  } finally {
    // Release the large backing store between exports on memory-constrained devices.
    canvas.width = canvas.height = 0;
  }
}
