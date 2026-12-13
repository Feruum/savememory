// Build the reference-game catalogue into one standalone HTML.
import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const { output } = await build({
  configFile: false,
  root,
  base: './',
  build: {
    write: false,
    target: 'es2022',
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rollupOptions: {
      input: resolve(root, 'reference.html'),
      output: { inlineDynamicImports: true },
    },
  },
})
const page = output.find(file => file.fileName === 'reference.html')
const bundle = output.find(file => file.type === 'chunk')
const styles = output.filter(file => file.type === 'asset' && file.fileName.endsWith('.css'))
if (!page || !bundle || !styles.length) throw new Error('Missing catalogue bundle or styles')
let bundledCode = bundle.code
for (const match of new Set(bundledCode.match(/\.\/art\/[a-z0-9-]+\.png/gi) || [])) {
  const picture = await readFile(resolve(root, 'public', match))
  bundledCode = bundledCode.replaceAll(match, 'data:image/png;base64,' + picture.toString('base64'))
}
const html = String(page.source)
  .replace(/<nav[^>]*>.*?<\/nav>/gs, '')
  .replace(/<header class="reference-nav">.*?<\/header>/gs, '')
  .replace(/<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/, () =>
    '<script type="module">' + bundledCode.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + styles.map(file => String(file.source)).join('\n') + '</style>')
if (/\b(?:src|href)="\.?\.?\/|url\(["']?\.?\.?\//i.test(html)) throw new Error('External relative asset in standalone catalogue')
await writeFile(process.argv[2] || resolve(root, '12month-mini-games.html'), html)
