// Produce a self-contained game for local file:// use without a dev server.
import {build} from 'vite'
import {readFile, writeFile} from 'node:fs/promises'

const {output}=await build({
  configFile:false, base:'./',
  build:{
    write:false,assetsInlineLimit:100000,
    rollupOptions:{output:{inlineDynamicImports:true}}
  }
})
let html=output.find(f=>f.fileName==='index.html').source
let css=output.find(f=>f.fileName.endsWith('.css')).source
let js=output.find(f=>f.type==='chunk').code
html=html.replace(/<link rel="preload".*?>/g,'')
for(const name of ['cover','stop','pair','hug']){
  const path='art/'+name+'.png'
  const data='data:image/png;base64,'+(await readFile('public/'+path)).toString('base64')
  const pattern=new RegExp('url\\(["\']?(?:\\.\\./|\\./|/)'+path+'["\']?\\)','g')
  if(css.match(pattern)){
    css=css.replace(pattern,'var(--'+name+'-img)')
    css=':root{--'+name+'-img:url('+data+')}'+css
  }
  js=js.replaceAll('./'+path,data)
}
html=html.replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>')
  .replace(/<script type="module"[^>]+><\/script>/,()=>'<script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
if(/\.\/art\/|\.\/assets\/|url\(\.\./.test(html))throw Error('External asset in portable build')
await writeFile('memory-game.html',html)
