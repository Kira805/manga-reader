import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function insidePolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function pixel(x, y, size) {
  const u = (x / size) * 512;
  const v = (y / size) * 512;
  let color = [15, 23, 42, 255];

  const inRoundedSquare =
    u >= 56 && u <= 456 && v >= 56 && v <= 456 &&
    !((u < 148 && v < 148 && Math.hypot(u - 148, v - 148) > 92) ||
      (u > 364 && v < 148 && Math.hypot(u - 364, v - 148) > 92) ||
      (u < 148 && v > 364 && Math.hypot(u - 148, v - 364) > 92) ||
      (u > 364 && v > 364 && Math.hypot(u - 364, v - 364) > 92));
  if (inRoundedSquare) color = [79, 70, 229, 255];

  const leftPage = [[256,150],[150,105],[105,120],[105,390],[150,375],[256,415]];
  const rightPage = [[256,150],[362,105],[407,120],[407,390],[362,375],[256,415]];
  if (insidePolygon(u, v, leftPage)) color = [255, 255, 255, 255];
  if (insidePolygon(u, v, rightPage)) color = [224, 231, 255, 255];
  if (Math.abs(u - 256) < 5 && v >= 150 && v <= 415) color = [79, 70, 229, 255];

  for (const lineY of [190, 245, 300]) {
    if (distanceToSegment(u, v, 140, lineY, 225, lineY + 18) < 6) color = [99, 102, 241, 255];
    if (distanceToSegment(u, v, 372, lineY, 287, lineY + 18) < 6) color = [99, 102, 241, 255];
  }
  return color;
}

function createPng(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  let offset = 0;
  for (let y = 0; y < size; y++) {
    raw[offset++] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y, size);
      raw[offset++] = r;
      raw[offset++] = g;
      raw[offset++] = b;
      raw[offset++] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const publicDir = path.join(process.cwd(), 'public');
mkdirSync(publicDir, { recursive: true });
for (const size of [192, 512]) {
  writeFileSync(path.join(publicDir, `icon-${size}.png`), createPng(size));
}
