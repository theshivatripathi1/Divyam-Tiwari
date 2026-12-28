import { readFile, writeFile } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import App from '../src/App'

const output = process.argv[2] === 'docs' ? 'docs/index.html' : 'dist/index.html'
const html = await readFile(output, 'utf8')
const content = renderToString(<App />)
await writeFile(
  output,
  html.replace('<div id="root"></div>', () => '<div id="root">' + content + '</div>'),
)
