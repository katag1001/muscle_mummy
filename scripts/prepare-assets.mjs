// Converts the original avatar JPEGs in assets/source-images into
// transparent PNGs (black-line and white-line versions), plus the app icon,
// Android adaptive icon and splash image generated from the logo.
//
// Run with: npm run assets
import sharp from 'sharp';
import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'assets', 'source-images');
const outBlack = path.join(root, 'assets', 'avatars', 'black');
const outWhite = path.join(root, 'assets', 'avatars', 'white');
const assetsDir = path.join(root, 'assets');

const MAX_SIDE = 600;
// Brightness at or above WHITE_CUTOFF becomes fully transparent (removes JPEG haze);
// at or below INK_CUTOFF becomes fully opaque; linear in between (keeps smooth edges).
const WHITE_CUTOFF = 232;
const INK_CUTOFF = 70;

function alphaFor(lum) {
  if (lum >= WHITE_CUTOFF) return 0;
  if (lum <= INK_CUTOFF) return 255;
  return Math.round(((WHITE_CUTOFF - lum) / (WHITE_CUTOFF - INK_CUTOFF)) * 255);
}

/** Returns a sharp instance holding a transparent PNG of the line art in the given colour. */
async function lineArt(file, rgb, maxSide) {
  const trimmed = await sharp(file)
    .flatten({ background: '#ffffff' })
    .greyscale()
    .trim({ background: '#ffffff', threshold: 40 })
    .resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data, info } = trimmed;
  const px = info.width * info.height;
  const out = Buffer.alloc(px * 4);
  for (let i = 0; i < px; i++) {
    const lum = data[i * info.channels];
    out[i * 4] = rgb[0];
    out[i * 4 + 1] = rgb[1];
    out[i * 4 + 2] = rgb[2];
    out[i * 4 + 3] = alphaFor(lum);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png();
}

/** Places the logo centred on a square canvas, scaled to `fraction` of the canvas. */
async function squareLogo(file, size, fraction, background) {
  const inner = Math.round(size * fraction);
  const logo = await (await lineArt(file, [17, 17, 17], 2000))
    .resize({ width: inner, height: inner, fit: 'inside' })
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: logo, gravity: 'center' }])
    .png();
}

async function main() {
  await mkdir(outBlack, { recursive: true });
  await mkdir(outWhite, { recursive: true });

  const files = (await readdir(srcDir)).filter((f) => /\.(jpe?g|png)$/i.test(f));
  for (const f of files) {
    const name = path.parse(f).name;
    const src = path.join(srcDir, f);
    await (await lineArt(src, [17, 17, 17], MAX_SIDE)).toFile(path.join(outBlack, `${name}.png`));
    await (await lineArt(src, [255, 255, 255], MAX_SIDE)).toFile(path.join(outWhite, `${name}.png`));
    console.log(`avatar  ${name}`);
  }

  const logo = path.join(srcDir, 'logo.jpeg');
  const transparent = { r: 0, g: 0, b: 0, alpha: 0 };
  const white = { r: 255, g: 255, b: 255, alpha: 1 };
  await (await squareLogo(logo, 1024, 0.72, white)).toFile(path.join(assetsDir, 'icon.png'));
  await (await squareLogo(logo, 1024, 0.55, transparent)).toFile(
    path.join(assetsDir, 'adaptive-icon.png')
  );
  await (await squareLogo(logo, 1024, 0.9, transparent)).toFile(path.join(assetsDir, 'splash.png'));
  console.log('icon, adaptive-icon, splash');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
