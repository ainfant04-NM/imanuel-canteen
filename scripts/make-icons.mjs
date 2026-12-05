import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const iconSvg = (rounded) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="plate" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fdfaf3"/>
      <stop offset="1" stop-color="#ede4d0"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f6bb2e"/>
      <stop offset="1" stop-color="#e09a00"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" ${rounded ? 'rx="112"' : ""} fill="#17211c"/>
  <g fill="none" stroke="#f0a500" stroke-width="12" stroke-linecap="round" opacity="0.9">
    <path d="M192 96 C 174 74, 208 54, 192 30"/>
    <path d="M256 88 C 238 66, 272 46, 256 22"/>
    <path d="M320 96 C 302 74, 336 54, 320 30"/>
  </g>
  <circle cx="256" cy="288" r="168" fill="url(#plate)"/>
  <circle cx="256" cy="288" r="150" fill="none" stroke="#17211c" stroke-opacity="0.08" stroke-width="6"/>
  <circle cx="198" cy="256" r="46" fill="url(#gold)"/>
  <circle cx="314" cy="256" r="46" fill="#d6402f"/>
  <circle cx="256" cy="338" r="46" fill="#1e7a4f"/>
  <circle cx="182" cy="238" r="14" fill="#ffffff" opacity="0.35"/>
  <circle cx="298" cy="238" r="14" fill="#ffffff" opacity="0.28"/>
  <circle cx="240" cy="320" r="14" fill="#ffffff" opacity="0.22"/>
</svg>`;

const OUT = path.join(process.cwd(), "public", "icons");
await mkdir(OUT, { recursive: true });

const rounded = Buffer.from(iconSvg(true));
const square = Buffer.from(iconSvg(false));

await sharp(rounded).resize(192, 192).png().toFile(path.join(OUT, "icon-192.png"));
await sharp(rounded).resize(512, 512).png().toFile(path.join(OUT, "icon-512.png"));
await sharp(square).resize(512, 512).png().toFile(path.join(OUT, "maskable-512.png"));
await sharp(rounded).resize(180, 180).png().toFile(path.join(OUT, "apple-touch-icon.png"));
await sharp(rounded).resize(512, 512).png().toFile(path.join(process.cwd(), "app", "icon.png"));
await sharp(rounded).resize(180, 180).png().toFile(path.join(process.cwd(), "app", "apple-icon.png"));

console.log("wrote PWA icons");
