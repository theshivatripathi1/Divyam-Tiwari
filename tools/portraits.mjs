// Use only local files, in the original chat order, never inside the public folder.
import { readdir, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

const dir = process.argv[2]
if (!dir) throw new Error('Supply a folder containing files 01–08 in chat order.')
const files = await readdir(dir)
const sources = [1, 2, 3, 7, 5, 6, 4, 8].map((n) => {
  const id = String(n).padStart(2, '0')
  const matches = files.filter((f) =>
    f.match(new RegExp('^' + id + '\\.(png|jpe?g|webp|avif|tiff?)$', 'i')),
  )
  if (matches.length !== 1) throw new Error('Expected one local image for ' + id)
  return join(dir, matches[0])
})
const manifest = []
await mkdir('public/images', { recursive: true })
for (const [index, source] of sources.entries()) {
  const photo = sharp(source, { limitInputPixels: 80_000_000 }).rotate()
  const meta = await photo.metadata()
  const width = Math.min(1800, meta.autoOrient.width)
  const sizes = [...new Set([112, 480, 800, width].filter((w) => w <= width))]
  const variants = []
  for (const w of sizes) {
    const name = './images/portrait-' + (index + 1) + '-' + w + '.webp'
    // Sharp auto-orients and strips EXIF, XMP, location data and ICC by default.
    const output = await photo
      .clone()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: w <= 112 ? 77 : 90 })
      .toFile(join('public', name))
    variants.push({ src: name, width: output.width, height: output.height })
  }
  manifest.push({
    ...variants.at(-1),
    thumb: variants[0].src,
    srcSet: variants.map((v) => v.src + ' ' + v.width + 'w').join(', '),
  })
}
await writeFile('src/portraits.json', JSON.stringify(manifest, null, 2) + '\n')
console.log('Eight images ready. Run npm run build to regenerate the private site.')
