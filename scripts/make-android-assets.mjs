import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const RES = path.join(process.cwd(), "android", "app", "src", "main", "res");

const plateMark = (size, withBackground = false) => {
  const s = size;
  const c = s / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
    <defs>
      <linearGradient id="plate" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fdfaf3"/>
        <stop offset="1" stop-color="#ece2cd"/>
      </linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f6bb2e"/>
        <stop offset="1" stop-color="#e09a00"/>
      </linearGradient>
    </defs>
    ${withBackground ? `<rect width="${s}" height="${s}" rx="${s * 0.22}" fill="#17211c"/>` : ""}
    <circle cx="${c}" cy="${c}" r="${s * 0.3}" fill="url(#plate)"/>
    <circle cx="${c}" cy="${c}" r="${s * 0.268}" fill="none" stroke="#17211c" stroke-opacity="0.08" stroke-width="${s * 0.012}"/>
    <circle cx="${c - s * 0.105}" cy="${c - s * 0.06}" r="${s * 0.083}" fill="url(#gold)"/>
    <circle cx="${c + s * 0.105}" cy="${c - s * 0.06}" r="${s * 0.083}" fill="#d6402f"/>
    <circle cx="${c}" cy="${c + s * 0.12}" r="${s * 0.083}" fill="#1e7a4f"/>
    <circle cx="${c - s * 0.135}" cy="${c - s * 0.095}" r="${s * 0.025}" fill="#ffffff" opacity="0.35"/>
    <circle cx="${c + s * 0.075}" cy="${c - s * 0.095}" r="${s * 0.025}" fill="#ffffff" opacity="0.28"/>
    <circle cx="${c - s * 0.03}" cy="${c + s * 0.09}" r="${s * 0.025}" fill="#ffffff" opacity="0.22"/>
  </svg>`;
};

const legacyIcon = (size) => plateMark(size, true);
const foreground = (size) => plateMark(size, false);

const DENSITIES = {
  mdpi: 1,
  hdpi: 1.5,
  xhdpi: 2,
  xxhdpi: 3,
  xxxhdpi: 4,
};

for (const [density, scale] of Object.entries(DENSITIES)) {
  const dir = path.join(RES, `mipmap-${density}`);
  const legacy = Math.round(48 * scale);
  const adaptive = Math.round(108 * scale);
  await sharp(Buffer.from(legacyIcon(1024))).resize(legacy, legacy).png().toFile(path.join(dir, "ic_launcher.png"));
  await sharp(Buffer.from(legacyIcon(1024))).resize(legacy, legacy).png().toFile(path.join(dir, "ic_launcher_round.png"));
  await sharp(Buffer.from(foreground(1024))).resize(adaptive, adaptive).png().toFile(path.join(dir, "ic_launcher_foreground.png"));
}

const splashFiles = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name === "splash.png") splashFiles.push(full);
  }
}
await walk(RES);

for (const file of splashFiles) {
  const meta = await sharp(file).metadata();
  const width = meta.width ?? 480;
  const height = meta.height ?? 320;
  const markSize = Math.round(Math.min(width, height) * 0.3);
  const markSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${markSize}" height="${markSize}" viewBox="0 0 ${markSize} ${markSize}">${plateMark(markSize, false).replace(/<svg[^>]*>|<\/svg>/g, "")}</svg>`,
  );
  const baseSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <defs>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stop-color="#f0a500" stop-opacity="0.18"/>
          <stop offset="1" stop-color="#f0a500" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="#17211c"/>
      <rect width="${width}" height="${height}" fill="url(#glow)"/>
    </svg>`,
  );
  await sharp(baseSvg)
    .composite([
      {
        input: await sharp(markSvg).png().toBuffer(),
        left: Math.round((width - markSize) / 2),
        top: Math.round((height - markSize) / 2),
      },
    ])
    .png()
    .toFile(file);
}

console.log(`wrote Android launcher icons and ${splashFiles.length} splash images`);
