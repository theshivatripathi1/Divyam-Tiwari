// Bundle a portable HTML copy. The regular site retains responsive image sets.
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
const text = (path) => readFileSync(path, 'utf8')
const uri = (path, type) => 'data:' + type + ';base64,' + readFileSync(join('dist', path)).toString('base64')
const manifest = JSON.parse(text('src/portraits.json'))
const doc = text('dist/index.html')
const stylesheet = doc.match(/<link rel="stylesheet"[^>]+href="([^"]+)">/)[1]
const bundle = doc.match(/<script type="module"[^>]+src="([^"]+)"><\/script>/)[1]
const css = text(join('dist', stylesheet)).replace(/(?:\.\/)?[\w.-]+\.woff2/g, (path) =>
  uri(join(dirname(stylesheet),path), 'font/woff2'),
)
const logo = uri('./dt.svg', 'image/svg+xml')
const head = doc
  .slice(0, doc.indexOf('</head>'))
  .replace(/<script type="module".*?<\/script>/, '')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
  .replaceAll('./dt.svg', logo)
let js = text(join('dist', bundle)).replaceAll('./dt.svg', logo)
// Provide a static fallback even in a local viewer that doesn't run scripts.
let fallback = doc
  .slice(doc.indexOf('<body>') + 6, doc.lastIndexOf('</body>'))
  .replace(/<\/?noscript>|<link [^>]+>| (srcset|sizes)="[^"]*"/gi, '')
  .replace('id="root"', 'id="static"')
  .replaceAll('./dt.svg', logo)
for (const image of manifest) {
  const small = image.srcSet.split(', ').map((s) => s.split(' ')[0])
  js = js
    .replaceAll(image.srcSet, '')
    .replaceAll(image.src, uri(image.src, 'image/webp'))
    .replaceAll(image.thumb, uri(image.thumb, 'image/webp'))
  fallback = fallback
    .replaceAll(image.src, uri(small[1] ?? image.src, 'image/webp'))
    .replaceAll(image.thumb, uri(image.thumb, 'image/webp'))
}
if (js.includes('/images/portrait-')) throw new Error('Missing inline asset')
const licenses = [
  'react',
  'react-dom',
  'scheduler',
  '@fontsource-variable/manrope',
  '@fontsource-variable/cormorant-garamond',
]
  .map((name) => name + '\n' + text('node_modules/' + name + '/LICENSE'))
  .join('\n\n')
writeFileSync(
  'Divyam-Tiwari.html',
  head +
    '</head><body><div id="root"></div><noscript>' +
    fallback +
    '</noscript><script type="module">' +
    js.replaceAll('</script', '<\\/script') +
    '\n</script><!--\n' +
    licenses.replaceAll('--', ' — ') +
    '\n--></body></html>',
)
