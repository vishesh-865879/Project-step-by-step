// Usage: node scripts/prepare-assets.mjs "C:\path\to\folder-with-photos-and-LOGO.png"
// - Resizes photos to web size (max 1600px) and saves them as public/images/photo-1.jpg, photo-2.jpg ...
// - Removes hidden metadata such as GPS location (important for photos of children).
// - Builds public/images/logo.png and the app icons public/icons/icon-192.png and icon-512.png from the logo.
import sharp from 'sharp'
import { readdir, mkdir } from 'node:fs/promises'
import path from 'node:path'

const SRC = process.argv[2]
if (!SRC) { console.error('Missing folder path. Usage: node scripts/prepare-assets.mjs "<folder>"'); process.exit(1) }
const OUT = 'public/images', ICONS = 'public/icons'
await mkdir(OUT, { recursive: true })
await mkdir(ICONS, { recursive: true })

const files = (await readdir(SRC)).sort()
let n = 0
for (const f of files.filter((x) => /\.jpe?g$/i.test(x))) {
  n++
  await sharp(path.join(SRC, f)).rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(path.join(OUT, `photo-${n}.jpg`))
  console.log(`photo-${n}.jpg  <-  ${f}`)
}
const logo = files.find((x) => /^logo\.(png|webp|jpe?g)$/i.test(x))
if (!logo) console.log('No LOGO file found, skipped logo and icons.')
else {
  const L = path.join(SRC, logo)
  await sharp(L).resize({ height: 240, withoutEnlargement: true }).png().toFile(path.join(OUT, 'logo.png'))
  console.log(`logo.png  <-  ${logo}`)
  for (const s of [192, 512]) {
    const inner = await sharp(L).resize({ width: Math.round(s * 0.72), height: Math.round(s * 0.72), fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
    await sharp({ create: { width: s, height: s, channels: 4, background: '#faf6f0' } }).composite([{ input: inner, gravity: 'center' }]).png().toFile(path.join(ICONS, `icon-${s}.png`))
    console.log(`icon-${s}.png  <-  ${logo}`)
  }
}
console.log(`Done. ${n} photos processed.`)
