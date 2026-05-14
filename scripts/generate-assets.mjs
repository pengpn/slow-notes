import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const width = 1600;
const height = 1000;
const output = fileURLToPath(new URL("../assets/field-notes.png", import.meta.url));
const data = Buffer.alloc(width * height * 4);

function clamp(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function setPixel(x, y, color) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const index = (y * width + x) * 4;
  data[index] = clamp(color[0]);
  data[index + 1] = clamp(color[1]);
  data[index + 2] = clamp(color[2]);
  data[index + 3] = clamp(color[3] ?? 255);
}

function rect(x, y, w, h, color) {
  for (let yy = Math.max(0, y); yy < Math.min(height, y + h); yy += 1) {
    for (let xx = Math.max(0, x); xx < Math.min(width, x + w); xx += 1) {
      setPixel(xx, yy, color);
    }
  }
}

function line(x1, y1, x2, y2, color, thickness = 2) {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(mix(x1, x2, t));
    const y = Math.round(mix(y1, y2, t));
    rect(x - Math.floor(thickness / 2), y - Math.floor(thickness / 2), thickness, thickness, color);
  }
}

function ellipse(cx, cy, rx, ry, color) {
  for (let y = cy - ry; y <= cy + ry; y += 1) {
    for (let x = cx - rx; x <= cx + rx; x += 1) {
      const d = ((x - cx) ** 2) / (rx ** 2) + ((y - cy) ** 2) / (ry ** 2);
      if (d <= 1) setPixel(x, y, color);
    }
  }
}

function noise(x, y) {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const gx = x / width;
    const gy = y / height;
    const grain = (noise(x, y) - 0.5) * 18;
    const vignette = Math.hypot(gx - 0.52, gy - 0.46) * 35;
    setPixel(x, y, [236 + grain - vignette, 222 + grain * 0.8 - vignette, 194 + grain * 0.55 - vignette]);
  }
}

rect(0, 700, width, 300, [79, 104, 80, 255]);
for (let y = 700; y < height; y += 8) {
  line(0, y, width, y - 70, [68, 89, 69, 180], 1);
}

rect(250, 190, 720, 520, [255, 250, 237, 255]);
rect(278, 220, 664, 462, [246, 239, 221, 255]);
for (let y = 260; y < 650; y += 42) {
  line(315, y, 900, y - 8, [189, 171, 139, 255], 3);
}
for (let x = 332; x < 870; x += 72) {
  line(x, 240, x + 34, 660, [217, 206, 178, 255], 2);
}
rect(250, 190, 720, 18, [47, 47, 43, 255]);
rect(250, 190, 18, 520, [47, 47, 43, 255]);

rect(910, 250, 370, 230, [39, 43, 39, 255]);
rect(934, 278, 322, 174, [33, 38, 35, 255]);
for (let y = 306; y < 430; y += 24) {
  line(965, y, 1210, y, [118, 171, 144, 255], 5);
}
line(968, 398, 1120, 398, [215, 163, 53, 255], 5);
line(968, 422, 1195, 422, [177, 84, 62, 255], 5);

rect(1020, 505, 430, 280, [248, 242, 225, 255]);
for (let y = 545; y < 742; y += 38) {
  line(1062, y, 1400, y + 6, [95, 122, 132, 255], 4);
}
rect(1040, 525, 110, 34, [177, 84, 62, 255]);
rect(1170, 525, 86, 34, [215, 163, 53, 255]);

ellipse(420, 790, 120, 44, [36, 35, 31, 95]);
ellipse(420, 740, 95, 95, [221, 203, 174, 255]);
ellipse(420, 730, 70, 62, [79, 104, 80, 255]);
ellipse(420, 724, 48, 39, [42, 49, 38, 255]);
ellipse(505, 730, 42, 26, [221, 203, 174, 255]);

line(680, 770, 1110, 650, [38, 43, 43, 255], 16);
line(705, 762, 1135, 642, [215, 163, 53, 255], 6);
ellipse(1148, 638, 26, 18, [177, 84, 62, 255]);

for (let i = 0; i < 42; i += 1) {
  const x = 120 + Math.floor(noise(i, i * 3) * 1360);
  const y = 120 + Math.floor(noise(i * 7, i) * 760);
  rect(x, y, 4 + (i % 3), 4 + (i % 4), [42, 39, 31, 80]);
}

function chunk(type, bytes) {
  const payload = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(payload.length);
  const name = Buffer.from(type);
  const crcBuffer = Buffer.concat([name, payload]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuffer));
  return Buffer.concat([length, name, payload, crc]);
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let k = 0; k < 8; k += 1) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const raw = Buffer.alloc((width * 4 + 1) * height);
for (let y = 0; y < height; y += 1) {
  const source = y * width * 4;
  const target = y * (width * 4 + 1);
  raw[target] = 0;
  data.copy(raw, target + 1, source, source + width * 4);
}

const header = Buffer.alloc(13);
header.writeUInt32BE(width, 0);
header.writeUInt32BE(height, 4);
header[8] = 8;
header[9] = 6;
header[10] = 0;
header[11] = 0;
header[12] = 0;

mkdirSync(dirname(output), { recursive: true });
writeFileSync(
  output,
  Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]),
);

console.log(`Generated ${output}`);
