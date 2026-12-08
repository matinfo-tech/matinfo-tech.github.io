// Generates the favicon and app icons from the organization logo.
// Run once, and again when the logo changes: npm run icons
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const LOGO = new URL('../src/assets/logo.png', import.meta.url).pathname;
const OUT = new URL('../public/', import.meta.url).pathname;
const NAVY = '#06131b';

/** The logo on a navy square, with a margin around it. */
async function renderIcon(size, { rounded }) {
  const logoSize = Math.round(size * 0.84);
  const logo = await sharp(LOGO).resize(logoSize, logoSize, { fit: 'contain' }).toBuffer();
  const radius = rounded ? Math.round(size * 0.18) : 0;
  const background = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${NAVY}"/></svg>`,
  );
  return sharp(background).composite([{ input: logo, gravity: 'centre' }]).png().toBuffer();
}

/** Wraps one PNG in an ICO container. */
function toIco(png, size) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18); // offset of the image data
  return Buffer.concat([header, png]);
}

await writeFile(`${OUT}favicon.ico`, toIco(await renderIcon(32, { rounded: true }), 32));
await writeFile(`${OUT}icon-192.png`, await renderIcon(192, { rounded: true }));
await writeFile(`${OUT}icon-512.png`, await renderIcon(512, { rounded: true }));
await writeFile(`${OUT}apple-touch-icon.png`, await renderIcon(180, { rounded: false }));
console.log('Icons written to public/');
